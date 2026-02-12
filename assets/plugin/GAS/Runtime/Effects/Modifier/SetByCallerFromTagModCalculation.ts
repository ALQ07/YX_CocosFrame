// SetByCallerFromTagModCalculation.ts

import GameplayTag from "../../Tags/GameplayTag";
import GameplayEffectSpec from "../GameplayEffectSpec";
import ModifierMagnitudeCalculation from "./ModifierMagnitudeCalculation";

export class SetByCallerFromTagModCalculation extends ModifierMagnitudeCalculation {
    private tag: GameplayTag; // The tag to retrieve the value from

    constructor(tag: GameplayTag) {
        super();
        this.tag = tag; // Initialize the tag
    }

    public override calculateMagnitude(spec: GameplayEffectSpec, input: number): number {
        const value = spec.GetMapValue(this.tag);
// #if UNITY_EDITOR
//         if (value == null) {
//             console.logWarning(`[EX] SetByCallerModCalculation: GE's '${this.tag.name}' value(tag map) is not set`);
//         }
// #endif
        return value ?? 0; // Return the value or 0 if null
    }
}

export default SetByCallerFromTagModCalculation;