// ReflectionHelper.ts

import { TypeUtil } from "../../General/Util/TypeUtil";
import AttributeBase from "../Attribute/AttributeBase";
import AttributeSet from "../AttributeSet/AttributeSet";
import GameplayTag from "../Tags/GameplayTag";

class ReflectionHelper {
    // AttributeSetNames
    private static _attributeSetNames: string[] | null = null;

    public static get attributeSetNames(): string[] {
        if (!this._attributeSetNames) {
            this._attributeSetNames = this.loadAttributeSetNames();
        }
        return this._attributeSetNames;
    }

    private static loadAttributeSetNames(): string[] {
        // const libType = TypeUtil.findTypeInAllAssemblies("GAS.Runtime.GAttrSetLib");
        // if (!libType) {
        //     console.error("[EX] Type 'GAttrSetLib' not found. Please generate the GAttrSetLib CODE first!");
        //     return [];
        // }

        // const fieldName = "AttrSetTypeDict";
        // const field = libType.getField(fieldName, "public", "static");
        // if (!field) {
        //     console.error(`[EX] Field "${fieldName}" not found in GAttrSetLib!`);
        //     return [];
        // }

        // const value = field.getValue(null);
        // if (!(value instanceof Map)) {
        //     console.error(`[EX] Field "${fieldName}" is not a Map<string, Type> in GAttrSetLib!`);
        //     return [];
        // }

        // return Array.from(value.keys());
        return [];
    }

    // AttributeNames
    private static _attributeNames: string[] | null = null;

    public static get attributeNames(): string[] {
        if (!this._attributeNames) {
            this._attributeNames = this.loadAttributeNames();
        }
        return this._attributeNames;
    }

    private static loadAttributeNames(): string[] {
        // const libType = TypeUtil.findTypeInAllAssemblies("GAS.Runtime.GAttrSetLib");
        // if (!libType) {
        //     console.error("[EX] Type 'GAttrSetLib' not found. Please generate the GAttrSetLib CODE first!");
        //     return [];
        // }

        // const fieldName = "AttributeFullNames";
        // const field = libType.getField(fieldName, "public", "static");
        // if (!field) {
        //     console.error(`[EX] Field "${fieldName}" not found in GAttrSetLib!`);
        //     return [];
        // }

        // const value = field.getValue(null);
        // if (!Array.isArray(value)) {
        //     console.error(`[EX] Field "${fieldName}" is not an Array<string> in GAttrSetLib!`);
        //     return [];
        // }

        // return value;
        return [];
    }

    // Attributes
    private static _attributeSetDict: Map<string, AttributeSet> | null = null;
    private static _attributeDict: Map<string, AttributeBase> | null = null;
    private static _attributes: AttributeBase[] | null = null;

    public static get attributes(): AttributeBase[] {
        if (!this._attributes) {
            this.loadAttributes();
        }
        return this._attributes!;
    }

    private static loadAttributes(): void {
        this._attributes = this.attributeNames
            .map(name => {
                const [setName, attrName] = name.split(".");
                return this.loadAttribute(setName, attrName);
            })
            .filter(attr => attr !== null) as AttributeBase[];
    }

    public static getAttribute(attrSetName: string, attrName?: string): AttributeBase | undefined {
        if (arguments.length == 1) {
            if (!this._attributes) {
                this.loadAttributes();
            }
            return this._attributeDict?.get(attrSetName);
        }
        return this.getAttribute(`${attrSetName}.${attrName}`);
    }

    private static loadAttribute(attrSetName: string, attrName: string): AttributeBase | null {
        if (!this._attributeSetDict) {
            this._attributeSetDict = new Map();
        }
        if (!this._attributeDict) {
            this._attributeDict = new Map();
        }

        let attrSet: AttributeSet = this._attributeSetDict.get(attrSetName);
        if (!attrSet) {
            const fullName = `GAS.Runtime.${attrSetName}`;
            const type = TypeUtil.FindTypeInAllAssemblies(fullName);
            if (!type) {
                console.error(`[EX] Attribute set Type '${fullName}' not found. Please generate the GAttrSetLib CODE first!`);
                return null;
            }
            this._attributeSetDict.set(attrSetName, attrSet);
        }

        if (!attrSet) {
            console.error(`[EX] Attribute set '${attrSetName}' is null. Please generate the GAttrSetLib CODE first!`);
            return null;
        }

        const attr = attrSet[attrName];
        if (!attr) {
            console.error(`[EX] Attribute '${attrSetName}.${attrName}' is null. Please generate the GAttrSetLib CODE first!`);
            return null;
        }

        this._attributeDict.set(attr.name, attr);
        return attr;
    }

    // GameplayTags
    private static _gameplayTags: GameplayTag[] | null = null;

    public static get gameplayTags(): GameplayTag[] {
        if (!this._gameplayTags) {
            this._gameplayTags = this.loadTags();
        }
        return this._gameplayTags!;
    }

    private static loadTags(): GameplayTag[] {
        const tagLibType = TypeUtil.FindTypeInAllAssemblies("GAS.Runtime.GTagLib");
        if (!tagLibType) {
            console.error("[EX] Type 'GTagLib' not found. Please generate the TAGS CODE first!");
            return [];
        }

        const fieldName = "TagMap";
        // const field = tagLibType?.getField(fieldName, "public", "static");
        const field = Reflect.get(tagLibType, fieldName)
        if (!field) {
            console.error(`[EX] Field "${fieldName}" not found in GTagLib!`);
            return [];
        }

        const value = field.getValue(null);
        if (!(value instanceof Map)) {
            console.error(`[EX] Field "${fieldName}" is not a Map<string, GameplayTag> in GTagLib!`);
            return [];
        }

        return Array.from(value.values());
    }
}


export default ReflectionHelper;