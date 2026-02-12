// ValueDropdownHelper.ts

import ReflectionHelper from "./ReflectionHelper";

export class ValueDropdownItem {
    constructor(public text: string, public value: any) {}
}

export class ValueDropdownHelper {
    /**
     * 显示一个下列列表, 包含所有的属性集名称.
     * 使用示例：
     * ```typescript
     * [ValueDropdown("@ValueDropdownHelper.attributeSetChoices", IsUniqueList = true)]
     * public attributeSet: string;
     * ```
     */
    public static get attributeSetChoices(): string[] {
        return Array.from(ReflectionHelper.attributeSetNames);
    }

    /**
     * 显示一个下拉列表，包含所有的属性名称.
     * 使用示例：
     * ```typescript
     * [ValueDropdown("@ValueDropdownHelper.attributeChoices", IsUniqueList = true)]
     * public attribute: string;
     * ```
     */
    public static get attributeChoices(): string[] {
        return Array.from(ReflectionHelper.attributeNames);
    }

    private static _gameplayTagChoices: ValueDropdownItem[] | null = null;

    /**
     * 显示一个下拉列表，包含所有的GameplayTag.
     * 使用示例：
     * ```typescript
     * [ValueDropdown("@ValueDropdownHelper.gameplayTagChoices", IsUniqueList = true, HideChildProperties = true)]
     * public tags: GameplayTag[];
     * ```
     */
    public static get gameplayTagChoices(): ValueDropdownItem[] {
        if (!this._gameplayTagChoices) {
            this._gameplayTagChoices = Array.from(ReflectionHelper.gameplayTags).map(gameplayTag => 
                new ValueDropdownItem(gameplayTag.name, gameplayTag)
            );
        }
        return this._gameplayTagChoices;
    }
}

export default ValueDropdownHelper;