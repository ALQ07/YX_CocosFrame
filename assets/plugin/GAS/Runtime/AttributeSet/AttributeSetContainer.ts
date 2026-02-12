// AttributeSetContainer.ts

import AttributeAggregator from "../Attribute/AttributeAggregator";
import AttributeValue, { CalculateMode } from "../Attribute/Value/AttributeValue";
import AbilitySystemComponent from "../Component/AbilitySystemComponent";
import AttributeSet from "./AttributeSet";
import AttributeSetUtil from "./AttributeSetUtil";

export class AttributeSetContainer {
    private readonly _owner: AbilitySystemComponent;
    private readonly _attributeSets: Map<string, AttributeSet> = new Map();
    private readonly _attributeAggregators: Map<string, AttributeAggregator> = new Map();

    constructor(owner: AbilitySystemComponent) {
        this._owner = owner;
    }

    public get Sets(): Map<string, AttributeSet> {
        return this._attributeSets;
    }

    public AddAttributeSet<T extends AttributeSet>(attrSetType: { new(): T }): void;
    public AddAttributeSet(attrSetType: Function): void;
    public AddAttributeSet(arg: any): void {
        if (typeof arg === 'function') {
            this.AddAttributeSetByType(arg);
        } else {
            throw new Error("Invalid argument type");
        }
    }

    private AddAttributeSetByType<T extends AttributeSet>(attrSetType: { new(): T }): void {
        const setName = AttributeSetUtil.AttributeSetName(attrSetType);
        if (this.TryGetAttributeSet(attrSetType)) return;

        const newAttrSet = new attrSetType(); // Create an instance of the attribute set
        this._attributeSets.set(setName, newAttrSet);

        for (const attr of newAttrSet.AttributeNames) {
            if (!this._attributeAggregators.has(attrSetType[attr])) {
                const attrAggt = new AttributeAggregator(attrSetType[attr], this._owner);
                if (this._owner.enable) attrAggt.OnEnable();
                this._attributeAggregators.set(attrSetType[attr], attrAggt);
            }
        }

        newAttrSet.SetOwner(this._owner);
    }

    public RemoveAttributeSet<T extends AttributeSet>(attrSetType: { new(): T }): void {
        const setName = AttributeSetUtil.AttributeSetName(attrSetType);
        const attrSet = this._attributeSets.get(setName);
        if (attrSet) {
            for (const attr of attrSet.AttributeNames) {
                this._attributeAggregators.delete(attrSet[attr]);
            }
            this._attributeSets.delete(setName);
        }
    }

    public TryGetAttributeSet<T extends AttributeSet>(attrSetType: { new(): T }, out?: T): boolean {
        if (!out) {
            return this._attributeSets.has(AttributeSetUtil.AttributeSetName(attrSetType));
        }
        const setName = AttributeSetUtil.AttributeSetName(attrSetType);
        if (this._attributeSets.has(setName)) {
            out = this._attributeSets.get(setName) as T;
            return true;
        }
        out = undefined;
        return false;
    }

    public GetAttributeAttributeValue(attrSetName: string, attrShortName: string): AttributeValue | null {
        const set = this._attributeSets.get(attrSetName);
        return set ? set[attrShortName].Value : null;
    }

    public GetAttributeCalculateMode(attrSetName: string, attrShortName: string): CalculateMode | null {
        const set = this._attributeSets.get(attrSetName);
        return set ? set[attrShortName].CalculateMode : null;
    }

    public GetAttributeBaseValue(attrSetName: string, attrShortName: string): number | null {
        const set = this._attributeSets.get(attrSetName);
        return set ? set[attrShortName].BaseValue : null;
    }

    public GetAttributeCurrentValue(attrSetName: string | null, attrShortName: string | null): number | null {
        if (attrSetName == null || attrShortName == null) return null;
        const set = this._attributeSets.get(attrSetName);
        return set ? set[attrShortName].CurrentValue : null;
    }

    public Snapshot(): Map<string, number> {
        const snapshot: Map<string, number> = new Map();
        for (const [setName, attributeSet] of this._attributeSets) {
            for (const name of attributeSet.AttributeNames) {
                const attr = attributeSet[name];
                snapshot[attr.Name] = attr.CurrentValue;
            }
        }
        return snapshot;
    }

    public OnDisable(): void {
        for (const aggregator of Array.from(this._attributeAggregators.values())) {
            aggregator.OnDisable();
        }
    }

    public OnEnable(): void {
        for (const aggregator of Array.from(this._attributeAggregators.values())) {
            aggregator.OnEnable();
        }
    }

    public OnDestroy(): void {
        for (const aggregator of Array.from(this._attributeAggregators.values())) {
            aggregator.OnDestroy();
        }
        this._attributeAggregators.clear();
    }
}

export default AttributeSetContainer;