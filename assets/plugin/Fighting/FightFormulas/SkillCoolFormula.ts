import { FormulaCalculateArg, CalculateResult } from "../../GAS/Runtime/Effects/Modifier/GameplayEffectModifier";
import { BaseFormula } from "./BaseFormula";

// 技能冷却计算公式
export class SkillCoolFormula extends BaseFormula {
    attrSum(attrs: number[]) {
        let value: number = 0;
        for (let [i, attr] of attrs.entries()) {
            if (!attr) continue;
            if (i == 0) continue;
            value += this.owner.GetAttributeCurrentValue(attr);
        }
        return value;
    }
    calculate(arg: FormulaCalculateArg): CalculateResult {
        // 技能基础冷却
        let cd = this.owner.GetAttributeCurrentValue(arg.area[1][0]);

        cd *= Math.max(0.3, 1 - this.attrSum(arg.area[1]))

        return { value: cd }
    }

}