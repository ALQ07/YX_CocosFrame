// AbilityAsset.ts
import GameplayEffectAsset from "../Effects/GameplayEffectAsset";
import GameplayTag from "../Tags/GameplayTag";
import { ScriptableObject } from "../Utils";

export enum EAbilityType {

}

export abstract class AbilityAsset extends ScriptableObject {
    protected static readonly WIDTH_LABEL = 70;

    public abstract AbilityType(): new (...args: any[]) => any;
    public UniqueName: string;
    public Description: string;
    public AbilityPath: String;
    public Cost: number;
    public Cooldown: number;
    public CooldownTime: number;
    public AssetTags: GameplayTag[];
    public CancelAbilityTags: GameplayTag[];
    public BlockAbilityTags: GameplayTag[];
    public ActivationOwnedTags: GameplayTag[];
    public ActivationRequiredTags: GameplayTag[];
    public ActivationBlockedTags: GameplayTag[];
    public CumsomParams: number[][];

    constructor(arg?: any) {
        super();
        this.UniqueName = "";
        this.Description = "";
        this.AbilityPath = "";
        this.Cost = null;
        this.Cooldown = null;
        this.CooldownTime = 0;
        this.AssetTags = [];
        this.CancelAbilityTags = [];
        this.BlockAbilityTags = [];
        this.ActivationOwnedTags = [];
        this.ActivationRequiredTags = [];
        this.ActivationBlockedTags = [];
        this.CumsomParams = [];
    }

    // public get instanceAbilityClassFullName(): string | null {
    //     return this.AbilityType() ? this.AbilityType().name : null;
    // }
}

export abstract class AbilityAssetT<T extends new (...args: any[]) => any> extends AbilityAsset {
    private abilityConstructor: T;

    constructor(abilityConstructor: T, arg?: any) {
        super(arg);
        this.abilityConstructor = abilityConstructor;
    }

    public abilityType(): T {
        return this.abilityConstructor;
    }
}

export default AbilityAsset;