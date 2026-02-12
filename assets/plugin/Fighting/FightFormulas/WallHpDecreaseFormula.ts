import { GAttrLib } from "../../GAS/GASGen/GAttrLib";
import { GEffectLib } from "../../GAS/GASGen/GEffectLib";
import { CalculateResult, FormulaCalculateArg } from "../../GAS/Runtime/Effects/Modifier/GameplayEffectModifier";
import { BaseFormula } from "./BaseFormula";

// 防线自动扣血公式
export class WallHpDecreaseFormula extends BaseFormula {
  calculate(arg: FormulaCalculateArg): CalculateResult {
    let value = 0;
    if (arg.area[1]) {
      const immunityNum = this.owner.GetAttributeCurrentValue(GAttrLib.WallImmunityTimes);
      if (immunityNum > 0) {
        this.owner.ApplyGameplayEffectToSelf(GEffectLib.WallImmunityTimes.SharedInstance);
      } else {
        const maxHp = this.owner.GetAttributeMaxValue(arg.area[1][0]);
        const rate = arg.extra[1][0] / 10000;
        value = maxHp * rate;
      }
    }

    return { value }
  }
}