// CustomAttrSet.ts

import AttributeBase from "../Attribute/AttributeBase";
import AbilitySystemComponent from "../Component/AbilitySystemComponent";
import AttributeSet from "./AttributeSet";

export class CustomAttrSet extends AttributeSet {
    private attributes: Map<string, AttributeBase> = new Map();

    public AddAttribute(attribute: AttributeBase): void {
        if (this.attributes.has(attribute.Name)) return;
        this.attributes.set(attribute.Name, attribute);
    }

    public RemoveAttribute(attribute: AttributeBase): void {
        this.attributes.delete(attribute.Name);
    }

    public GetAttribute(key: string): AttributeBase | null {
        return this.attributes.get(key) || null;
    }

    public get AttributeNames(): string[] {
        return Array.from(this.attributes.keys());
    }

    public SetOwner(owner: AbilitySystemComponent): void {
        this.owner = owner;
        for (const attribute of Array.from(this.attributes.values())) {
            attribute.SetOwner(owner);
        }
    }
}

export default CustomAttrSet;