// AttributeBasedModCalculation.ts

import GameplayEffectSpec from "../GameplayEffectSpec";
import ModifierMagnitudeCalculation from "./ModifierMagnitudeCalculation";

export enum AttributeFrom {
    Source = "来源(Source)",
    Target = "目标(Target)"
}

export enum GEAttributeCaptureType {
    SnapShot = "快照(SnapShot)",
    Track = "实时(Track)"
}

export abstract class AttributeBasedModCalculation extends ModifierMagnitudeCalculation {
    public CaptureType: GEAttributeCaptureType;
    public AttributeFromType: AttributeFrom;
    public AttributeName: string;
    public AttributeSetName: string; // ReadOnly
    public AttributeShortName: string; // ReadOnly
    public K: number = 1; // Coefficient
    public B: number = 0; // Constant

    constructor() {
        super();
        this.CaptureType = GEAttributeCaptureType.SnapShot; // Default value
        this.AttributeFromType = AttributeFrom.Source; // Default value
        this.AttributeName = '';
    }

    public CalculateMagnitude(spec: GameplayEffectSpec, modifierMagnitude: number): number {
        let attributeValue: number;

        if (this.AttributeFromType === AttributeFrom.Source) {
            if (this.CaptureType === GEAttributeCaptureType.SnapShot) {
                const snapShot = spec.SnapshotSourceAttributes;
                if (!snapShot || !snapShot.has(this.AttributeName)) {
                    console.error(`Source snapshot Attribute '${this.AttributeName}' not found in source snapshot for spec: '${spec.GameplayEffect?.GameplayEffectName}'.`);
                    attributeValue = 1;
                } else {
                    attributeValue = snapShot.get(this.AttributeName) || 0;
                }
            } else {
                const attributeCurrentValue = spec.Source?.GetAttributeCurrentValue(this.AttributeSetName, this.AttributeShortName);
                if (!attributeCurrentValue) {
                    console.error(`Source Attribute '${this.AttributeName}' not found in source for spec: '${spec.GameplayEffect?.GameplayEffectName}'.`);
                    attributeValue = 1;
                } else {
                    attributeValue = attributeCurrentValue;
                }
            }
        } else {
            if (this.CaptureType === GEAttributeCaptureType.SnapShot) {
                const snapShot = spec.SnapshotTargetAttributes;
                if (!snapShot || !snapShot.has(this.AttributeName)) {
                    console.error(`Target snapshot Attribute '${this.AttributeName}' not found in target snapshot for spec: '${spec.GameplayEffect?.GameplayEffectName}'.`);
                    attributeValue = 1;
                } else {
                    attributeValue = snapShot.get(this.AttributeName) || 0;
                }
            } else {
                const attributeCurrentValue = spec.Owner?.GetAttributeCurrentValue(this.AttributeSetName, this.AttributeShortName);
                if (!attributeCurrentValue) {
                    console.error(`Target Attribute '${this.AttributeName}' not found in target for spec: '${spec.GameplayEffect?.GameplayEffectName}'.`);
                    attributeValue = 1;
                } else {
                    attributeValue = attributeCurrentValue;
                }
            }
        }

        return attributeValue * this.K + this.B;
    }

    private OnAttributeNameChanged(): void {
        if (this.AttributeName.trim()) {
            const split = this.AttributeName.split('.');
            this.AttributeSetName = split[0];
            this.AttributeShortName = split[1];
        } else {
            this.AttributeSetName = "";
            this.AttributeShortName = "";
        }
    }
}

export default AttributeBasedModCalculation;