import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { FightPlayerMgr } from "../../../FightMgr/FightPlayerMgr/FightPlayerMgr";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class ResetMaxHpAbility extends AbstractAbility {
  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new ResetMaxHpAbilitySpec(this, owner);
  }
}

class ResetMaxHpAbilitySpec extends AbilitySpec {
  private attackedTimes: number = 0;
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
        if (!triggerGeData.forceOptions[index].test(msgdata, this)) return;
        triggerGeData.data.forEach(arg => {
          if (arg.trigger === '') {
            this.attackedTimes++;
            if (this.attackedTimes == triggerGeData.unitParams[0]) {
              this.attackedTimes = 0;
              const attr = this.Owner.AttributeAggregators.get(GAttrLib.WallHP).base;
              attr.SetMaxValue(attr.CurrentValue);
              FightPlayerMgr.Instance.updateHp();
            }
          }
        });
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