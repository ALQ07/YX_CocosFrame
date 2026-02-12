import UnitFactory from "../../../Fighting/UnitFactory"
import UnitBullet from "../../../Fighting/Units/UnitBullet"
import { ColliderMgr } from "../../../FightMgr/ColliderMgr/ColliderMgr"
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList"
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr"
import { FightPlayerMgr } from "../../../FightMgr/FightPlayerMgr/FightPlayerMgr"
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr"
import { getAngle, getDistance, getSpeed, UnitParams, UnitType } from "../../../FightUtils"
import { UnitLists } from "../../GASGen/GAbilityUnitLib"
import { GAttrLib } from "../../GASGen/GAttrLib"
import { GEffectLib } from "../../GASGen/GEffectLib"
import { TriggerGeList } from "../../GASGen/GTriggerGeLib"
import AbilitySpec from "../../Runtime/Ability/AbilitySpec"
import AbstractAbility from "../../Runtime/Ability/AbstractAbility"
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent"

export class ZDJGOtherAbility extends AbstractAbility {
  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new ZDJGOtherAbilitySpec(this, owner);
  }
}

class ZDJGOtherAbilitySpec extends AbilitySpec {

  protected AbilityTick(dt: number): void {
  }

  // 制导能力
  private addFocuse(bullet: UnitBullet): void {
    bullet.moveComponent.addMoveCallBack((dt: number) => {
      const unitId = this.Ability.CumsomParams[0][0];
      if (!bullet.target || (bullet.target && !bullet.target.active)) {
        const monsters = MonsterMgr.Instance.getAttackMonsters({ unitId, num: 1, asc: this.Owner, self: bullet, target: bullet.target, targetPos: bullet.targetPos, type: 2, oldTargets: [] });
        if (monsters.length > 0) {
          bullet.target = monsters[0];
        } else {
          bullet.target = null;
        }
      }
      if (bullet.target) {
        const changeSpeed = this.Owner.GetAttributeCurrentValue(GAttrLib.ZDJG_FoundSpeed);
        const velocity = getSpeed(getAngle(bullet.targetPos, bullet.target.position));
        const temp = {
          x: bullet.targetPos.x + velocity.x * changeSpeed * dt,
          y: bullet.targetPos.y + velocity.y * changeSpeed * dt,
        }
        bullet.targetPos = temp;
        const angel = getAngle(bullet.position, temp);
        const height = getDistance(bullet.position, temp);
        bullet.rotation = angel;
        bullet.size = {
          width: bullet.size.width,
          height: height,
        };
      } else {
        bullet.destory();
      }
    });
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
        const self: UnitType = msgdata.self;
        const target: UnitType = msgdata.target;
        if (!triggerGeData.forceOptions[index].test(msgdata, this)) return;
        const ballisticCount = 1;  // 主激光条数
        const unitId = this.Ability.CumsomParams[0][0];
        const monsters = MonsterMgr.Instance.getAttackMonsters({ unitId, num: 1, asc: this.Owner, type: 2, oldTargets: [] });
        if (monsters.length === 0) return;
        const monster = monsters[ballisticCount] ?? monsters[monsters.length - 1];
        const monsterPos = { x: monster.position.x, y: monster.position.y };
        const core = FightPlayerMgr.Instance.getCoreByPlayerId(this.Owner.unit.id);
        const position = core.position;
        const angle = getAngle(position, monsterPos);
        const scale = 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams));
        const unitInfo = UnitLists[unitId];
        const velocity = getSpeed(angle);
        const speed = unitInfo.moveParams[0];
        const height = getDistance(position, monsterPos) + 10;
        const size = { width: unitInfo.colliderParams[0], height: unitInfo.colliderParams[1] * height };
        const params: UnitParams = {
          id: unitId,
          name: unitInfo.desc,
          position,
          velocity,
          speed,
          size,
          scale,
          rotation: angle,
          target: monster,
          targetPos: monsterPos,
          penetrateCount: Number.MAX_SAFE_INTEGER,
          reboundCount: Number.MAX_SAFE_INTEGER,
        }
        const period = this.Owner.GetAttributeCurrentValue(GAttrLib.ZDJG_DamageInterval) / 1000;
        const duration = this.Owner.GetAttributeCurrentValue(GAttrLib.ZDJG_OngoingCD) / 1000;
        const bullet = UnitFactory.createBullet(this.Owner, params, { duration, period, delate: 0 });
        this.addFocuse(bullet);
      });
      this.TryCancelAbility();
    });
    // 后续监听
    triggerGeData.data.forEach(arg => {
      FightEventMgr.Instance.Listen([`${arg.trigger}-${unitId}`], (key, msgdata: any) => {
        const self: UnitType = msgdata.self;
        const target: UnitType = msgdata.target;
        if (arg.options && !arg.options.test(msgdata, this)) return;
        this.Owner.ApplyGameplayEffectTo(arg.params[0] ? target.asc : this.Owner, GEffectLib.GameplayEffectMap[arg.geId].SharedInstance, undefined, { unit: self });
      }, this);
    });

    FightEventMgr.Instance.Listen([`${FightEventList.TRIGGER_PERIOD}-${unitId}`], (key, msgdata: any) => {
      const self: UnitBullet = msgdata.self;
      const target: UnitType = msgdata.target;
      if (self.asc !== this.Owner) return;
      MonsterMgr.Instance.monsterList.forEach(monster => {
        if (monster === self.target) {
          if (ColliderMgr.Instance.isColliding(self.colliderComponent.collider, monster.colliderComponent.collider)) {
            // FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_MAIM}-${self.id}`, {
            //     self: self,
            //     target: monster,
            // });
            self.hitTarget(FightEventList.TRIGGER_MAIM, monster);
          }
        }
        if (getDistance(self.targetPos, monster.position) <= triggerGeData.unitParams[0]) {
          // FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_SPUTTERING}-${self.id}`, {
          //     self: self,
          //     target: monster,
          // });
          self.hitTarget(FightEventList.TRIGGER_SPUTTERING, monster);
        } else {
          if (ColliderMgr.Instance.isColliding(self.colliderComponent.collider, monster.colliderComponent.collider)) {
            self.colliderComponent.onTriggerEnter(monster);
          }
        }
      }, this);
    });
  }
  public ActivateAbility(): void {
  }
  public CancelAbility(): void {

  }
  public EndAbility(): void {
  }
}