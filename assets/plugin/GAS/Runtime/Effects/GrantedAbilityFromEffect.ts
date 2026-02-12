// GrantedAbilityFromEffect.ts

import { GAbilityLib } from "../../GASGen/GAbilityLib";
import { ObjectPool } from "../../General/Util/Pool/ObjectPool";
import AbilitySpec from "../Ability/AbilitySpec";
import AbstractAbility from "../Ability/AbstractAbility";
import AbilitySystemComponent from "../Component/AbilitySystemComponent";
import { IdGenerator, IEntity } from "../Core/EntityRef";
import GameplayEffectSpec from "./GameplayEffectSpec";

export enum GrantedAbilityActivationPolicy {
    None = "None", // 不激活, 等待用户调用ASC激活
    WhenAdded = "WhenAdded", // 能力添加时激活
    SyncWithEffect = "SyncWithEffect" // 同步GE激活时激活
}

export enum GrantedAbilityDeactivationPolicy {
    None = "None", // 无相关取消激活逻辑
    SyncWithEffect = "SyncWithEffect" // 同步GE，GE失活时取消激活
}

export enum GrantedAbilityRemovePolicy {
    None = "None", // 不移除
    SyncWithEffect = "SyncWithEffect", // 同步GE，GE移除时移除
    WhenEnd = "WhenEnd", // 能力结束时自己移除
    WhenCancel = "WhenCancel", // 能力取消时自己移除
    WhenCancelOrEnd = "WhenCancelOrEnd" // 能力结束或取消时自己移除
}

export interface GrantedAbilityConfig {
    AbilityAsset: number;
    AbilityLevel: number;
    ActivationPolicy: GrantedAbilityActivationPolicy;
    DeactivationPolicy: GrantedAbilityDeactivationPolicy;
    RemovePolicy: GrantedAbilityRemovePolicy;
}

export class GrantedAbilityFromEffect {
    public Ability: AbstractAbility;
    public AbilityLevel: number;
    public ActivationPolicy: GrantedAbilityActivationPolicy;
    public DeactivationPolicy: GrantedAbilityDeactivationPolicy;
    public RemovePolicy: GrantedAbilityRemovePolicy;

    constructor(config: GrantedAbilityConfig) {
        // const ability = new (info.AbilityType())(info) as AbstractAbility;
        const info = GAbilityLib.AbilityMapById[config.AbilityAsset].Asset
        this.Ability = new (info.AbilityType())(info) as AbstractAbility;
        this.AbilityLevel = config.AbilityLevel;
        this.ActivationPolicy = config.ActivationPolicy;
        this.DeactivationPolicy = config.DeactivationPolicy;
        this.RemovePolicy = config.RemovePolicy;
    }

    public CreateSpec(sourceEffectSpec: GameplayEffectSpec): GrantedAbilitySpecFromEffect {
        const grantedAbilitySpecFromEffect = ObjectPool.Instance.Fetch(GrantedAbilitySpecFromEffect, false)
        // const grantedAbilitySpecFromEffect = new GrantedAbilitySpecFromEffect();
        grantedAbilitySpecFromEffect.Awake(this, sourceEffectSpec);
        return grantedAbilitySpecFromEffect;
    }
}

export class GrantedAbilitySpecFromEffect implements IEntity {
    public InstanceId: number;
    public GrantedAbility: GrantedAbilityFromEffect | null;
    public SourceEffectSpec: GameplayEffectSpec | null;
    public Owner: AbilitySystemComponent | null;
    public AbilityName: string;

    constructor() {
        this.InstanceId = 0;
        this.GrantedAbility = null;
        this.Owner = null;
        this.AbilityName = '';
        this.SourceEffectSpec = null;
    }

    public get AbilityLevel(): number {
        return this.GrantedAbility?.AbilityLevel ?? 0;
    }

    public get ActivationPolicy(): GrantedAbilityActivationPolicy {
        return this.GrantedAbility?.ActivationPolicy ?? GrantedAbilityActivationPolicy.None;
    }

    public get DeactivationPolicy(): GrantedAbilityDeactivationPolicy {
        return this.GrantedAbility?.DeactivationPolicy ?? GrantedAbilityDeactivationPolicy.None;
    }

    public get RemovePolicy(): GrantedAbilityRemovePolicy {
        return this.GrantedAbility?.RemovePolicy ?? GrantedAbilityRemovePolicy.None;
    }

    public get AbilitySpec(): AbilitySpec {
        return this.Owner?.AbilityContainer.AbilitySpecs()[this.AbilityName];
    }

    public Awake(grantedAbility: GrantedAbilityFromEffect, sourceEffectSpec: GameplayEffectSpec): void {
        this.InstanceId = IdGenerator.Next;
        this.GrantedAbility = grantedAbility;
        this.SourceEffectSpec = sourceEffectSpec;
        this.AbilityName = grantedAbility.Ability.Name;
        this.Owner = sourceEffectSpec.Owner;

        if (this.Owner?.AbilityContainer.HasAbility(this.AbilityName)) {
            console.error(`GrantedAbilitySpecFromEffect: already has ability ${this.AbilityName}`);
        }

        this.Owner?.GrantAbility(grantedAbility.Ability); //将ability存入map内，但还未激活
        this.Owner?.AbilityContainer.AbilitySpecs().get(this.AbilityName).SetLevel(grantedAbility.AbilityLevel);

        // 是否添加时激活
        if (grantedAbility.ActivationPolicy === GrantedAbilityActivationPolicy.WhenAdded) {
            this.Owner?.TryActivateAbility(this.AbilityName, sourceEffectSpec);
        }

        switch (grantedAbility.RemovePolicy) {
            case GrantedAbilityRemovePolicy.WhenEnd:
                this.Owner?.AbilityContainer.AbilitySpecs()[this.AbilityName].RegisterEndAbility(this.RemoveSelf.bind(this));
                break;
            case GrantedAbilityRemovePolicy.WhenCancel:
                this.Owner?.AbilityContainer.AbilitySpecs()[this.AbilityName].RegisterCancelAbility(this.RemoveSelf.bind(this));
                break;
            case GrantedAbilityRemovePolicy.WhenCancelOrEnd:
                this.Owner?.AbilityContainer.AbilitySpecs()[this.AbilityName].RegisterEndAbility(this.RemoveSelf.bind(this));
                this.Owner?.AbilityContainer.AbilitySpecs()[this.AbilityName].RegisterCancelAbility(this.RemoveSelf.bind(this));
                break;
        }
    }

    public Release(): void {
        this.InstanceId = 0;
        this.GrantedAbility = null;
        this.Owner = null;
        this.AbilityName = '';
        this.SourceEffectSpec = null;
    }

    private RemoveSelf(): void {
        this.Owner?.RemoveAbility(this.AbilityName);
    }
}

export default GrantedAbilityFromEffect;