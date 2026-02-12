import FightConfig from "../../../Fighting/FightConfig";
import Fighting from "../../../Fighting/Fighting";
import { Trigfill } from "../../../Fighting/Math";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { getAngle, ShowType, UnitType } from "../../../FightUtils";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { GTagLib } from "../../GASGen/GTagLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class BackAbility extends AbstractAbility {
  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new BackAbilitySpec(this, owner);
  }
}

class BackAbilitySpec extends AbilitySpec {
  protected AbilityTick(dt: number): void {
  }

  public ActivateAbility(): void {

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
        const self: UnitType = msgdata.self;
        const target: UnitType = msgdata.target;
        if (!triggerGeData.forceOptions[index].test(msgdata, this)) return;
        // 免疫击退
        if (target.asc.HasTag(GTagLib.AttrImmunitytag_JiTuiImmunity)) return;
        // 护甲免疫击退
        const immunityTimes = target.asc.GetAttributeCurrentValue(GAttrLib.ImmunityTimes);
        if (immunityTimes > 0) {
          target.asc.AttributeAggregators.get(GAttrLib.ImmunityTimes).base.SetBaseValue(Math.max(0, immunityTimes - 1));
          Fighting.Instance.addText(`格挡`, ShowType.TIP_MONSTER, target.position);
          return;
        }
        // 无敌免疫击退
        if (target.asc.HasTag(GTagLib.AttrImmunitytag_TrajectoryDeviation)) {
          Fighting.Instance.addText(`无敌`, ShowType.TIP_WALL, target.position);
          return;
        }

        const base = (triggerGeData.unitParams[0] ? -1 : 1) * this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[2]);
        const baseAdd = this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[3]);
        let specialAdd = 0;
        if (triggerGeData.unitParams[4] && target.asc.HasTag(GTagLib.TagMapById[triggerGeData.unitParams[4]])) {
          specialAdd = self.asc.GetAttributeCurrentValue(triggerGeData.unitParams[5]);
        }
        const baseOdd = target.asc.GetAttributeCurrentValue(GAttrLib.jituiResist);
        const baseResist = target.asc.GetAttributeCurrentValue(GAttrLib.jituiResist_base);

        let backLength = base * (1 + baseAdd + specialAdd);
        if (triggerGeData.unitParams[0]) {
          // 牵引效果，baseResist应该增加牵引距离
          backLength = backLength + baseResist * (1 + baseOdd);
          backLength = Math.min(0, Math.max(-150, backLength));
        } else {
          // 击退效果，baseResist应该减少击退距离
          backLength = backLength - baseResist * (1 + baseOdd);
          backLength = Math.max(0, Math.min(150, backLength));
        }
        // base * (1 + baseAdd + specialAdd - baseOdd);

        // 击退/牵引
        if (!triggerGeData.unitParams[1] || (triggerGeData.unitParams[1] && !self.colliderComponent.backList.includes(target))) {
          self.colliderComponent.backList.push(target);
          const angel = getAngle(self.position, target.position);
          target.backLength = backLength;
          let speed = 0;
          if (target.backLength > 0) {
            speed = Math.max(FightConfig.backVelocity, backLength / FightConfig.maxBackTime);
          }
          if (target.backLength < 0) {
            speed = Math.min(-FightConfig.backVelocity, -backLength / FightConfig.maxBackTime);
          }

          target.backVelocity = {
            x: -speed * Trigfill.sin(angel * Math.PI / 180),
            y: speed * Trigfill.cos(angel * Math.PI / 180)
          }
        }
      }, this);
    });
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
