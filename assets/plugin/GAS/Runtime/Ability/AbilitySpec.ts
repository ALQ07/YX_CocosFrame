// AbilitySpec.ts

import AbilitySystemComponent from "../Component/AbilitySystemComponent";
import CooldownTimer from "../Effects/CooldownTimer";
import { EffectsDurationPolicy } from "../Effects/GameplayEffect";
import GameplayEffectSpec from "../Effects/GameplayEffectSpec";
import { GEOperation } from "../Effects/Modifier/GameplayEffectModifier";
import AbilityActivateResult from "./AbilityActivateResult";
import { AbstractAbility } from "./AbstractAbility";

export abstract class AbilitySpec {
    public AbilityArgument: any;
    public GameplayEffectSpec: GameplayEffectSpec | null;
    public UserData: any;

    public Ability: AbstractAbility;
    public Owner: AbilitySystemComponent;
    public triggerByCDReduce: boolean = false;
    protected Level: number;
    protected IsActive: boolean = false;
    protected IsReMoved: boolean = false;
    protected ActiveCount: number = 0;
    public IgnoreCD: boolean = false;
    public IgnoreCost: boolean = false;

    private _onActivateResult?: (result: AbilityActivateResult) => void;
    private _onEndAbility?: () => void;
    private _onCancelAbility?: () => void;

    protected abstract AbilityTick(dt: number): void;
    public abstract ActivateAbility(): void;
    public abstract CancelAbility(): void;
    public abstract EndAbility(): void;
    public abstract OnEnableAbility(): void;

    constructor(ability: AbstractAbility, owner: AbilitySystemComponent) {
        this.Ability = ability;
        this.Owner = owner;
    }


    public Dispose(): void {
        this._onActivateResult = undefined;
        this._onEndAbility = undefined;
        this._onCancelAbility = undefined;
    }

    public RegisterActivateResult(onActivateResult: (result: AbilityActivateResult) => void): void {
        this._onActivateResult = onActivateResult;
    }

    public UnregisterActivateResult(onActivateResult: (result: AbilityActivateResult) => void): void {
        this._onActivateResult = undefined; // Implement proper unregistration logic if needed
    }

    public RegisterEndAbility(onEndAbility: () => void): void {
        this._onEndAbility = onEndAbility;
    }

    public UnregisterEndAbility(onEndAbility: () => void): void {
        this._onEndAbility = undefined; // Implement proper unregistration logic if needed
    }

    public RegisterCancelAbility(onCancelAbility: () => void): void {
        this._onCancelAbility = onCancelAbility;
    }

    public UnregisterCancelAbility(onCancelAbility: () => void): void {
        this._onCancelAbility = undefined; // Implement proper unregistration logic if needed
    }

    public SetLevel(level: number): void {
        this.Level = level;
    }

    public CanActivate(): AbilityActivateResult {
        if (this.IsActive) return AbilityActivateResult.FailHasActivated;
        if (!this.CheckGameplayTagsValidTpActivate()) return AbilityActivateResult.FailTagRequirement;
        if (!this.CheckCost()) return AbilityActivateResult.FailCost;
        if (this.CheckCooldown().TimeRemaining > 0) return AbilityActivateResult.FailCooldown;

        return AbilityActivateResult.Success;
    }
    private CheckGameplayTagsValidTpActivate(): boolean {
        const hasAllTags = this.Owner.HasAllTags(this.Ability.Tag.ActivationRequiredTags);
        const notHasAnyTags = !this.Owner.HasAnyTags(this.Ability.Tag.ActivationBlockedTags);
        let notBlockedByOtherAbility = true;

        for (const kv of this.Owner.AbilityContainer.AbilitySpecs()) {
            const abilitySpec = kv[1];
            if (abilitySpec.IsActive) {
                if (this.Ability.Tag.AssetTag.hasAnyTags(abilitySpec.Ability.Tag.BlockAbilitiesWithTags)) {
                    notBlockedByOtherAbility = false;
                    break;
                }
            }
        }

        return hasAllTags && notHasAnyTags && notBlockedByOtherAbility;
    }

    protected CheckCost(): boolean {
        if (this.IgnoreCost) return true;
        if (this.Ability.Cost == null) return true;

        const costSpec = this.Ability.Cost.CreateSpec(this.Owner, this.Owner, this.Level);
        if (costSpec.Value == null) return false;

        if (this.Ability.Cost.DurationPolicy !== EffectsDurationPolicy.Instant) return true;

        for (const modifier of this.Ability.Cost.Modifiers) {
            // 常规来说消耗是减法, 但是加一个负数也应该被视为减法
            if (modifier.Operation !== GEOperation.Add && modifier.Operation !== GEOperation.Minus) continue;

            const costValue = modifier.calculateMagnitude(costSpec.Value, modifier);
            const attributeCurrentValue = this.Owner.GetAttributeCurrentValue(modifier.AttributeId);

            if (modifier.Operation === GEOperation.Add) {
                if (attributeCurrentValue + costValue.value < 0) return false;
            }

            if (modifier.Operation === GEOperation.Minus) {
                if (attributeCurrentValue - costValue.value < 0) return false;
            }
        }

        return true;
    }

    protected CheckCooldown(): CooldownTimer {
        return this.Ability.Cooldown == null
            ? { TimeRemaining: 0, Duration: this.Ability.CooldownTime }
            : this.Owner.CheckCooldownFromTags(this.Ability.Cooldown.TagContainer.GrantedTags);
    }

    public DoCost(): void {
        if (this.IgnoreCost) return;
        if (this.Ability.Cost) {
            this.Owner.ApplyGameplayEffectToSelf(this.Ability.Cost);
        }
    }

    public DoCooldown(): void {
        if (this.Ability.Cooldown) {
            const cdSpec = this.Owner.ApplyGameplayEffectToSelf(this.Ability.Cooldown);
            if (this.IgnoreCD) {
                cdSpec?.Value?.SetDuration(0);
                return;
            }
            cdSpec?.Value?.SetDuration(this.Ability.CooldownTime);
        }
    }

    public TryActivateAbility(arg: any = null, gameplayEffectSpec: GameplayEffectSpec | null = null): boolean {
        this.AbilityArgument = arg;
        this.GameplayEffectSpec = gameplayEffectSpec;

        const result = this.CanActivate();
        const success = result === AbilityActivateResult.Success;
        if (success) {
            this.IsActive = true;
            this.ActiveCount++;
            this.Owner.GameplayTagAggregator.ApplyGameplayAbilityDynamicTag(this);
            this.ActivateAbility();
            if (this.ActiveCount === 1) {
                this.IsReMoved = false;
                this.OnEnableAbility();
            }
        }

        this._onActivateResult?.(result);
        return success;
    }

    public TryEndAbility(): void {
        if (!this.IsActive) return;
        this.IsActive = false;
        this.IsReMoved = true;
        this.Owner.GameplayTagAggregator.RestoreGameplayAbilityDynamicTags(this);
        this.EndAbility();
        this._onEndAbility?.();
    }

    public TryCancelAbility(): void {
        if (!this.IsActive) return;
        this.IsActive = false;
        this.Owner.GameplayTagAggregator.RestoreGameplayAbilityDynamicTags(this);
        this.CancelAbility();
        this._onCancelAbility?.();
    }

    public Tick(dt: number): void {
        if (this.IsActive) {
            this.AbilityTick(dt);
        }
    }
}

export abstract class AbilitySpecT<T extends AbstractAbility> extends AbilitySpec {
    public Data: T;

    protected constructor(ability: T, owner: AbilitySystemComponent) {
        super(ability, owner);
        this.Data = ability;
    }
}

export default AbilitySpec;