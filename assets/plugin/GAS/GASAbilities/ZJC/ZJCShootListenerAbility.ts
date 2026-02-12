import UnitFactory from "../../../Fighting/UnitFactory";
import UnitBullet from "../../../Fighting/Units/UnitBullet";
import UnitMonster from "../../../Fighting/Units/UnitMonster";
import { ColliderMgr } from "../../../FightMgr/ColliderMgr/ColliderMgr";
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { FightPlayerMgr } from "../../../FightMgr/FightPlayerMgr/FightPlayerMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { getSpeed, UnitParams, UnitType } from "../../../FightUtils";
import { UnitLists } from "../../GASGen/GAbilityUnitLib";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class ZJCShootListenerAbility extends AbstractAbility {
  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new ZJCShootListenerAbilitySpec(this, owner);
  }
}

class ZJCShootListenerAbilitySpec extends AbilitySpec {
  protected AbilityTick(dt: number): void {
  }
  public ActivateAbility(): void {
  }

  move(car: UnitBullet) {
    car.moveComponent.addMoveCallBack((dt: number) => {
      MonsterMgr.Instance.monsterList.forEach(monster => {
        const state = ColliderMgr.Instance.stepColliding(car.colliderComponent.collider, monster.colliderComponent.collider);
        const previousCollision = state[0];
        const currentCollision = state[1] || state.slice(2).some(state => state);
        if (previousCollision && !currentCollision) {
          car.colliderComponent.onTriggerExit(monster);
        }
      });
    })
  }

  public OnEnableAbility(): void {
    // 前置监听
    const unitId = this.Ability.CumsomParams[0][0];
    const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
    triggerGeData.forceTrigger.forEach((trigger, index) => {
      const triggerList = [];
      if (triggerGeData.forceTarget.length > 0) {
        triggerGeData.forceTarget.forEach(target => {
          triggerList.push(`${trigger}-${target}`);
        });
      } else {
        triggerList.push(trigger);
      }
      FightEventMgr.Instance.Listen(triggerList, (key, msgdata: any) => {
        const target: UnitMonster = msgdata.target;
        if (target && !(target instanceof UnitMonster)) return;
        if (!triggerGeData.forceOptions[index].test(msgdata, this)) return;
        const num = this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[0]);
        const monsters = MonsterMgr.Instance.getAttackMonsters({ unitId, num: 1, asc: this.Owner, type: 0, oldTargets: [] });
        for (let i = 0; i < num; i++) {
          const monster = monsters[i] || monsters[0];
          const monsterPos = { x: monster.position.x, y: monster.position.y };
          const angle = 0;
          let position = { x: monsterPos.x, y: FightPlayerMgr.Instance.getCoreByPlayerId(this.Owner.unit.id).position.y };
          const scale = 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams));
          const unitInfo = UnitLists[unitId];
          const velocity = getSpeed(angle);
          const speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.SpeedAdd) + this.Owner.GetAttributeCurrentValue(GAttrLib.ZJC_FlySpeed_addp));
          const size = { width: unitInfo.colliderParams[0], height: unitInfo.colliderParams[1] };
          const params: UnitParams = {
            id: unitId,
            name: unitInfo.desc,
            position,
            velocity,
            speed,
            size,
            scale,
            rotation: angle,
            penetrateCount: Number.MAX_SAFE_INTEGER,
            reboundCount: Number.MAX_SAFE_INTEGER,
          }
          const car = UnitFactory.createBullet(this.Owner, params, { duration: Number.MAX_SAFE_INTEGER, period: 0.1, delate: 0 }, false);
          this.move(car);
        }
      }, this);
    });

    //后续监听
    triggerGeData.data.forEach(arg => {
      FightEventMgr.Instance.Listen([`${arg.trigger}-${unitId}`], (key, msgdata: any) => {
        const self: UnitType = msgdata.self;
        const target: UnitType = msgdata.target;
        if (!arg.options.test(msgdata, this)) return;
        this.Owner.ApplyGameplayEffectTo(arg.params[0] ? target.asc : this.Owner, GEffectLib.GameplayEffectMap[arg.geId].SharedInstance, undefined, { unit: self });
      }, this);
    });


    FightEventMgr.Instance.Listen([`${FightEventList.TRIGGER_PERIOD}-${unitId}`], (key, msgdata: any) => {
      const self: UnitBullet = msgdata.self;
      const target: UnitType = msgdata.target;
      if (self.asc !== this.Owner) return;
      let count = 0;
      MonsterMgr.Instance.monsterList.forEach(monster => {
        if (ColliderMgr.Instance.isColliding(self.colliderComponent.collider, monster.colliderComponent.collider)) {
          self.colliderComponent.onTriggerEnter(monster);
          count += 1;
        }
      });
      if (count === 0) {
        self.speedScale = 1;
      }
      if (count === 1) {
        self.speedScale = 0.9;
      }
      if (count === 2) {
        self.speedScale = 0.8;
      }
      if (count >= 3) {
        self.speedScale = 0.7;
      }
    }, this);
  }

  public CancelAbility(): void {
    this.onDisable();
  }

  public EndAbility(): void {
    this.onDisable();
  }

  onDisable() {
  }
}