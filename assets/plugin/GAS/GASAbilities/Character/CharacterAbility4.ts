import UnitBase from "../../../Fighting/UnitBase";
import UnitFactory from "../../../Fighting/UnitFactory";
import UnitBullet from "../../../Fighting/Units/UnitBullet";
import { ColliderMgr } from "../../../FightMgr/ColliderMgr/ColliderMgr";
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { FightPlayerMgr } from "../../../FightMgr/FightPlayerMgr/FightPlayerMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { getAngle, getSpeed, UnitParams, UnitType } from "../../../FightUtils";
import { UnitLists } from "../../GASGen/GAbilityUnitLib";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

// 扫荡激光
export class CharacterAbility4 extends AbstractAbility {

  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new CharacterAbility4Spec(this, owner);
  }
}

class CharacterAbility4Spec extends AbilitySpec {
  private singleTime: number = 0;
  private repeatTimer: number = 0;
  private repeatTimes: number = 0;
  private repeatCount: number = 0;

  protected AbilityTick(dt: number): void {
    const num = this.Owner.GetAttributeCurrentValue(GAttrLib.SDJG_NUM);
    if (num > 0) {
      this.shoot(dt);
    }
  }

  // 扫荡能力
  private addSwipe(bullet: UnitBase): void {
    const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
    const minAngle = -triggerGeData.unitParams[0] / 2;
    const maxAngle = triggerGeData.unitParams[0] / 2;
    const angleSpeed = triggerGeData.unitParams[1]; // 角速度
    let changedelate = 0; // 当前延迟时间
    const maxDelay = triggerGeData.unitParams[2] / 1000; // 最大边界延迟时间
    bullet.angularVelocity = angleSpeed;
    bullet.moveComponent.addMoveCallBack((dt: number) => {
      if (changedelate > 0) {
        changedelate -= dt;
        return;
      }
      bullet.rotation += bullet.angularVelocity * dt;
      if (bullet.rotation >= maxAngle) {
        bullet.rotation = maxAngle;
        bullet.angularVelocity = -angleSpeed;
        changedelate = maxDelay;
      } else if (bullet.rotation <= minAngle) {
        bullet.rotation = minAngle;
        bullet.angularVelocity = angleSpeed;
        changedelate = maxDelay;
      }
    });
  }

  shoot(dt: number) {
    const unitId = this.Ability.CumsomParams[0][0];
    const monsters = MonsterMgr.Instance.getAttackMonsters({ unitId, num: 1, asc: this.Owner, type: this.repeatTimes == 0 ? 0 : 1, oldTargets: [] });
    if (monsters.length === 0) return;
    const monster = monsters[0];
    const monsterPos = monster ? { x: monster.position.x, y: monster.position.y } : { x: 0, y: 100 };
    const core = FightPlayerMgr.Instance.getCoreByPlayerId(this.Owner.unit.id);
    const position = core.position;
    const angle = getAngle(position, monsterPos);
    const scale = 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.GNSX_WidthRange) + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams));
    const unitInfo = UnitLists[unitId];
    const velocity = getSpeed(angle);
    const speed = unitInfo.moveParams[0];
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
    const period = this.Owner.GetAttributeCurrentValue(GAttrLib.GNSX_DamageInterval) / 1000;
    let duration = this.Owner.GetAttributeCurrentValue(GAttrLib.GNSX_OngoingCD) / 1000;
    const bullet = UnitFactory.createBullet(this.Owner, params, { duration, period, delate: 0 });
    this.addSwipe(bullet);
    this.Owner.ApplyGameplayEffectToSelf(GEffectLib.CharacterSettlement8.SharedInstance);
  }

  public OnEnableAbility(): void {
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
        if (triggerGeData.data.find(one => GEffectLib.GameplayEffectMap[one.geId].GetDisplayName() == msgdata.geName)) return;
        const self: UnitType = msgdata.self;
        const target: UnitType = msgdata.target;
        if (!triggerGeData.forceOptions[index].test(msgdata, this)) return;
        triggerGeData.data.forEach(arg => {
          if (arg.trigger === '') {
            // if (!this.isShoot) {
            //   this.isShoot = true;
            // }
          }
        });
      }, this);
    });

    // 后续监听
    const unitId = this.Ability.CumsomParams[0][0];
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
        if (ColliderMgr.Instance.isColliding(self.colliderComponent.collider, monster.colliderComponent.collider)) {
          self.colliderComponent.onTriggerEnter(monster);
        }
      });
    }, this);
  }

  public ActivateAbility(): void {

  }
  public CancelAbility(): void {

  }
  public EndAbility(): void {

  }
}