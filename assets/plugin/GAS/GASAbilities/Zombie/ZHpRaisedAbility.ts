import { GAttrLib } from "../../GASGen/GAttrLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

// 增加生命值
export class ZHpRaisedAbility extends AbstractAbility {
  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new ZHpRaisedAbilitySpec(this, owner);
  }
}

class ZHpRaisedAbilitySpec extends AbilitySpec {
  private timer: number = 0;
  private period: number = 0;
  private rate: number = 0;

  protected AbilityTick(dt: number): void {
    this.timer += dt;
    if (this.timer >= this.period) {
      this.timer = 0;
      const maxHp = this.Owner.GetAttributeMaxValue(GAttrLib.HP);
      const delta = maxHp * this.rate;
      const curHp = this.Owner.GetAttributeCurrentValue(GAttrLib.HP);
      this.Owner.AttributeAggregators.get(GAttrLib.HP).ProcessedAttribute.SetMaxValue(maxHp + delta)
      this.Owner.AttributeAggregators.get(GAttrLib.HP).ProcessedAttribute.SetBaseValue(curHp + delta)
    }
  }

  public OnEnableAbility(): void {
    const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]]
    this.period = triggerGeData.unitParams[0] / 1000;
    this.rate = triggerGeData.unitParams[1] / 10000;
  }

  public ActivateAbility(): void {
  }

  public CancelAbility(): void {
  }

  public EndAbility(): void {
  }
}
