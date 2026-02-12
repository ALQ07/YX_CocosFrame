import { GAttrLib } from "../../GASGen/GAttrLib";
import AttributeBase from "../Attribute/AttributeBase";
import GameplayTag from "../Tags/GameplayTag";
import AbilitySystemComponent from "./AbilitySystemComponent";
import AbilitySystemComponentPreset from "./AbilitySystemComponentPreset";

export class AbilitySystemComponentExtension {
    Preset: AbilitySystemComponentPreset | null = null;


    // 这里假设的类型，您需要根据实际情况调整
    SetPreset(preset: AbilitySystemComponentPreset) {
        this.Preset = preset;
    }

    Init(baseTags: string[], attrSetTypes: string[], baseAbilities: any[], level: number) {
        // 初始化逻辑
        console.log('Initializing with:', baseTags, attrSetTypes, baseAbilities, level);



    }

    PresetAttributeSetTypes(asc: AbilitySystemComponent): AttributeBase[] | null {
        if (!asc.Preset) return null;
        return asc.Preset.attributeIDList.map(id => {
            const attrInfo = GAttrLib.getAttributeById(id);
            return new AttributeBase(attrInfo.id, attrInfo.name, attrInfo.valueType, attrInfo.defaultValue)
        });
    }

    PresetBaseTags(asc: AbilitySystemComponent): GameplayTag[] | null {
        if (!asc.Preset) return null;
        return asc.Preset.TagList;
    }

    InitWithPreset(asc: AbilitySystemComponent, level: number, preset?: AbilitySystemComponentPreset, userData?: any): void {
        if (preset) asc.SetPreset(preset);
        if (!asc.Preset) return;

        // // 检查 BaseAbilities 中是否有 null 值（在 Unity 编辑器中）
        // if (asc.Preset.BaseAbilities && asc.Preset.BaseAbilities.some(x => x === null)) {
        //     console.warn(`BaseAbilities contains null in preset: ${asc.Preset.name}`);
        // }
        const baseTags = this.PresetBaseTags(asc);
        const attrSetTypes = this.PresetAttributeSetTypes(asc);
        asc.Init(baseTags, attrSetTypes, asc.Preset.AbilityList, level, userData);
    }
}


