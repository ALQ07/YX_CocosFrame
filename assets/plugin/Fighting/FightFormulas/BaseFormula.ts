import AbilitySystemComponent from "../../GAS/Runtime/Component/AbilitySystemComponent";
import GameplayEffectSpec from "../../GAS/Runtime/Effects/GameplayEffectSpec";
import { CalculateResult, FormulaCalculateArg } from "../../GAS/Runtime/Effects/Modifier/GameplayEffectModifier";

export abstract class BaseFormula {
    protected spec: GameplayEffectSpec;
    protected owner: AbilitySystemComponent;
    protected target: AbilitySystemComponent;
    public initialize(spec: GameplayEffectSpec): void {
        this.spec = spec;
        this.owner = spec.Source;
        this.target = spec.Owner;
    }
    abstract calculate(arg: FormulaCalculateArg): CalculateResult;

    protected attrSum(attrs: number | number[], target = 0) {
        const attrArray = Array.isArray(attrs) ? attrs : [attrs];
        let value: number = 0;
        for (let attr of attrArray) {
            if (!attr) continue;
            value += target == 0 ? this.owner.GetAttributeCurrentValue(attr) : this.target.GetAttributeCurrentValue(attr);
        }
        return value;
    }
}
