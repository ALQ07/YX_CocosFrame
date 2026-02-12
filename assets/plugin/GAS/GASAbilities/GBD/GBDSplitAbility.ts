import FightConfig from "../../../Fighting/FightConfig";
import UnitFactory from "../../../Fighting/UnitFactory";
import UnitBullet from "../../../Fighting/Units/UnitBullet";
import UnitMonster from "../../../Fighting/Units/UnitMonster";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { getAngle, getSpeed, UnitParams, UnitType } from "../../../FightUtils";
import { UnitLists } from "../../GASGen/GAbilityUnitLib";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class GBDSplitAbility extends AbstractAbility {
  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new GBDSplitAbilitySpec(this, owner);
  }
}

class GBDSplitAbilitySpec extends AbilitySpec {
  protected AbilityTick(dt: number): void {
  }
  public ActivateAbility(): void {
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
        const self: UnitBullet = msgdata.self;
        const target: UnitMonster = msgdata.target;
        if (!triggerGeData.forceOptions[index].test(msgdata, this)) return;
        // 生成XBD
        let num = this.Owner.GetAttributeCurrentValue(GAttrLib.XBD_BG_SplitCount);
        if (this.Ability.Name === 'GBD_EndHitSplitAbility') {
          num = this.Owner.GetAttributeCurrentValue(GAttrLib.XBD_END_SplitCount);
        }
        const unitInfo = UnitLists[unitId];
        const size = { width: unitInfo.colliderParams[0], height: unitInfo.colliderParams[1] };
        if (num < 3) {
          const monsters = MonsterMgr.Instance.getAttackMonsters({ unitId, num: num, asc: this.Owner, target, self, type: 0, oldTargets: [] });
          for (let i = 0; i < 2; i++) {
            const monsterPos = monsters[i] ? monsters[i].position : { x: 0, y: FightConfig.Bottom };
            const angle = getAngle(self.position, monsterPos);
            let position = monsterPos;
            // position = rotatePointAround(self.position, position, angle * (Math.PI / 180));
            const scale = 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams));
            const velocity = getSpeed(angle);
            const speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.SpeedAdd));
            const params: UnitParams = {
              id: unitId,
              name: unitInfo.desc,
              position,
              velocity,
              speed,
              size,
              scale,
              rotation: angle,
              forceTarget: monsters[i],
            }
            const splitBullet = UnitFactory.createBullet(this.Owner, params);
          }
        }
        if (num >= 3) {
          const monsters = MonsterMgr.Instance.getAttackMonsters({ unitId, num: num, asc: this.Owner, target, self, type: 0, oldTargets: [] });
          for (let i = 0; i < num; i++) {
            const monster = monsters[0];
            const monsterPos = monsters[i] ? monsters[i].position : { x: 0, y: FightConfig.Bottom };
            let offset = (i % 2 === 0 ? -1 : 1) * Math.ceil(i / 2) * 90 / num;
            let angle = getAngle(self.position, monsterPos);
            let position = { x: self.position.x, y: self.position.y + 90 };
            // position = rotatePointAround(self.position, position, angle * (Math.PI / 180));
            const scale = 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams));
            const velocity = getSpeed(angle);
            let speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.SpeedAdd));
            if (unitInfo.type) {
              speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.FlySpeedAdd));
            }
            const params: UnitParams = {
              id: unitId,
              name: unitInfo.desc,
              position,
              velocity,
              speed,
              size,
              scale,
              rotation: angle,
              penetrateCount: this.Owner.GetAttributeCurrentValue(GAttrLib.Penetration) + (unitId == 7006 ? this.Owner.GetAttributeCurrentValue(GAttrLib.XBD_Penetration) : 0),
              parentTarget: target,
            }
            const splitBullet = UnitFactory.createBullet(this.Owner, params);
          }
        }
      }, this);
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
  }

  public CancelAbility(): void {

  }

  public EndAbility(): void {

  }

}