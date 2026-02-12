// ModifierMagnitudeCalculation.ts

import AbilitySystemComponent from "../../Component/AbilitySystemComponent";
import { ScriptableObject } from "../../Utils";
import GameplayEffectSpec from "../GameplayEffectSpec";
import GameplayEffectModifier, { GEOperation } from "./GameplayEffectModifier";

export abstract class ModifierMagnitudeCalculation extends ScriptableObject {
    protected static readonly WIDTH_LABEL: number = 70;

    public Description: string; // Description of the modifier
    public DargetAttrId: number;
    public ModOperation: GEOperation;
    public ModCalculationType: number;
    public ModCalculationFormula

    private Source: AbilitySystemComponent;
    private Target: AbilitySystemComponent;
    constructor(description: string,
        dargetAttrId: number,
        modOperation: GEOperation,
        modCalculationType: number,
        modCalculationFormula: string) {
        super();
        this.Description = description; // Initialize description
        this.DargetAttrId = dargetAttrId;
        this.ModOperation = modOperation;
        this.ModCalculationType = modCalculationType;
        this.ModCalculationFormula = modCalculationFormula;
    }

    // #if UNITY_EDITOR
    //     public get typeName(): string {
    //         return this.constructor.name; // Type name
    //     }

    //     public get typeFullName(): string {
    //         return this.constructor.toString(); // Type full name
    //     }

    //     public get inheritanceChain(): string[] {
    //         return this.getInheritanceChain().reverse(); // Inheritance chain
    //     }

    //     // Placeholder for the method to get inheritance chain
    //     private getInheritanceChain(): string[] {
    //         // Implement logic to retrieve inheritance chain
    //         return [];
    //     }
    // #endif

    private executeFormula(formula: string, context: any): number {
        const func = new Function(
            "Target",
            "Source",
            `return ${formula};`
        );
        return func(context.Target, context.Source);
    }

    public calculateMagnitude(spec: GameplayEffectSpec | null, modifier: GameplayEffectModifier): number {
        this.Source = spec?.Owner;
        this.Target = spec?.Source;
        return this.executeFormula(modifier.Mmc.arg, this)
    }


}

export default ModifierMagnitudeCalculation;