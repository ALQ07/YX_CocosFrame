// AttributeSet.ts

import { AttributeBase } from "../Attribute/AttributeBase";
import AbilitySystemComponent from "../Component/AbilitySystemComponent";

export abstract class AttributeSet {
    protected owner: AbilitySystemComponent | null = null;

    public abstract GetAttribute(key: string): AttributeBase | null; // Equivalent to indexer
    public abstract get AttributeNames(): string[]; // Equivalent to property

    public abstract SetOwner(owner: AbilitySystemComponent): void;

    public ChangeAttributeBase(attributeShortName: string, value: number): void {
        const attribute = this.GetAttribute(attributeShortName);
        if (attribute) {
            attribute.SetBaseValue(value);
        }
    }
}

export default AttributeSet;