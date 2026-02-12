// SetByCallerFromNameModCalculation.ts

import GameplayEffectSpec from "../GameplayEffectSpec";
import ModifierMagnitudeCalculation from "./ModifierMagnitudeCalculation";


export class SetByCallerFromNameModCalculation extends ModifierMagnitudeCalculation {
    private valueName: string; // The name of the value to retrieve

    constructor(valueName: string) {
        super();
        this.valueName = valueName; // Initialize valueName
    }

    public override calculateMagnitude(spec: GameplayEffectSpec, input: number): number {
        const value = spec.GetMapValue(this.valueName);
// #if UNITY_EDITOR
//         if (value == null) {
//             console.warnculation: GE's '${this.valueName}' value(name map) is not set`);
//         }
// #endif
        return value ?? 0; // Return the value or 0 if null
    }
}

export default SetByCallerFromNameModCalculation;