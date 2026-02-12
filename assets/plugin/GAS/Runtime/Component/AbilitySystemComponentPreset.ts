// AbilitySystemComponentPreset.ts

import AbilityAsset from "../Ability/AbilityAsset";
import AttributeBase from "../Attribute/AttributeBase";
import GameplayTag from "../Tags/GameplayTag";
import { ScriptableObject } from "../Utils";


export class AbilitySystemComponentPreset extends ScriptableObject {
    private static readonly WIDTH_LABEL = 70;

    public id: number;

    public name: string;

    public description: string;

    public attributeIDList: number[];

    public TagList: GameplayTag[];

    // public AbilityList: AbilityAsset[];
    public AbilityList: number[];

    constructor() {
        super();
        this.description = '';
        this.attributeIDList = [];
        this.TagList = [];
        this.AbilityList = [];
    }

    // private sortAttributeSets(): void {
    //     this.attributeSets.sort();
    // }

    // private sortBaseAbilities(): void {
    //     this.baseAbilities.sort((a, b) => a.name.localeCompare(b.name));
    // }

    // private validateInputBaseAbilities(): boolean {
    //     return this.baseAbilities != null && this.baseAbilities.every(ability => ability != null);
    // }
}

export default AbilitySystemComponentPreset;