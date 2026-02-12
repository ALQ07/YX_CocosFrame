// GameplayEffectContainer.ts

import Fighting from "../../../Fighting/Fighting";
import { Random } from "../../../Fighting/Math";
import UnitMonster from "../../../Fighting/Units/UnitMonster";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { GTagLib } from "../../GASGen/GTagLib";
import AbilitySystemComponent from "../Component/AbilitySystemComponent";
import { EntityRef } from "../Core/EntityRef";
import GameplayTagSet from "../Tags/GameplayTagSet";
import CooldownTimer from "./CooldownTimer";
import GameplayEffect, { EffectsDurationPolicy } from "./GameplayEffect";
import GameplayEffectSpec from "./GameplayEffectSpec";
import { StackingType } from "./GameplayEffectStacking";


export class GameplayEffectContainer {
    private readonly owner: AbilitySystemComponent;
    private readonly gameplayEffectSpecs: GameplayEffectSpec[] = [];

    private onGameplayEffectContainerIsDirty: (() => void) | null = null;
    private actions: (() => void)[] = [];

    constructor(owner: AbilitySystemComponent) {
        this.owner = owner;
    }

    public GameplayEffects(): GameplayEffectSpec[] {
        return this.gameplayEffectSpecs;
    }

    public Tick(dt: number): void {
        const gameplayEffectSpecs = [...this.gameplayEffectSpecs];

        for (const gameplayEffectSpec of gameplayEffectSpecs) {
            if (gameplayEffectSpec.IsActive) {
                gameplayEffectSpec.Tick(dt);
            }
        }
    }

    public RegisterOnGameplayEffectContainerIsDirty(action: () => void): void {
        this.actions.push(action);
        // this.onGameplayEffectContainerIsDirty = action;
    }

    public TriggerGameplayEffectContainerIsDirty(): void {
        if (this.actions.length == 0) return;
        this.actions.forEach(action => action());
    }

    public UnregisterOnGameplayEffectContainerIsDirty(action: () => void): void {
        // if (this.onGameplayEffectContainerIsDirty === action) {
        //     this.onGameplayEffectContainerIsDirty = null;
        // }
        this.actions = [];
    }

    public RemoveGameplayEffectWithAnyTags(tags: GameplayTagSet): void {
        if (tags.empty) return;

        const removeList: GameplayEffectSpec[] = [];

        for (const gameplayEffectSpec of this.gameplayEffectSpecs) {
            const assetTags = gameplayEffectSpec.GameplayEffect?.TagContainer.AssetTags;
            if (assetTags && !assetTags.empty && assetTags.hasAnyTags(tags)) {
                removeList.push(gameplayEffectSpec);
                continue;
            }

            const grantedTags = gameplayEffectSpec.GameplayEffect?.TagContainer.GrantedTags;
            if (grantedTags && !grantedTags.empty && grantedTags.hasAnyTags(tags)) {
                removeList.push(gameplayEffectSpec);
            }
        }

        for (const gameplayEffectSpec of removeList) {
            this.RemoveGameplayEffectSpec(gameplayEffectSpec);
        }
    }

    public AddGameplayEffectSpec(source: AbilitySystemComponent, effectSpecRef: EntityRef<GameplayEffectSpec>, overwriteEffectLevel = false, effectLevel = 0): EntityRef<GameplayEffectSpec> | null {
        // 护甲免疫
        if (this.owner.unit instanceof UnitMonster) {
            const immunityTimes = this.owner.GetAttributeCurrentValue(GAttrLib.ImmunityTimes);
            if (immunityTimes > 0) {
                this.owner.AttributeAggregators.get(GAttrLib.ImmunityTimes).base.SetBaseValue(Math.max(0, immunityTimes - 1));
                Fighting.Instance.fightUI?.addText(`格挡`, this.owner.unit.position);
                return null;
            }
        }

        // 伤害命中判断
        const hitRate = Math.max(0, source.GetAttributeCurrentValue(GAttrLib.Hit) - this.owner.GetAttributeCurrentValue(GAttrLib.Dodge));
        if (Random.getUniform() >= hitRate) {
            // 触发闪避
            return null;
        }

        // GE触发概率判断
        const GEProb = effectSpecRef.Value.GameplayEffect.GEProb;
        const applyRate = GEProb[0] == 1 ? GEProb[1] / 10000 : source.GetAttributeCurrentValue(GEProb[1]);
        if (Random.getUniform() >= applyRate) {
            // GE不触发
            return null;
        }

        const effectSpec = effectSpecRef.Value;
        if (!effectSpec || !effectSpec.GameplayEffect) return null;

        if (!effectSpec.GameplayEffect.CanApplyTo(this.owner)) {
            effectSpec.Recycle();
            return null;
        }

        if (effectSpec.GameplayEffect.IsImmune(this.owner)) {
            const level = overwriteEffectLevel ? effectLevel : source.Level;
            effectSpec.Init(source, this.owner, level);
            effectSpec.TriggerOnImmunity();
            effectSpec.Recycle();
            return null;
        }

        if (effectSpec.DurationPolicy === EffectsDurationPolicy.Instant) {
            const level = overwriteEffectLevel ? effectLevel : source.Level;
            effectSpec.Init(source, this.owner, level);
            effectSpec.TriggerOnExecute();
            effectSpec.Recycle();
            return null;
        }

        // Check GE Stacking
        switch (effectSpec.Stacking?.StackingType) {
            case StackingType.None:
                this.OperationAddNewGameplayEffectSpec(source, effectSpecRef, overwriteEffectLevel, effectLevel);
                return effectSpecRef;
            case StackingType.AggregateByTarget:
                const geSpecTarget = this.GetStackingEffectSpecByData(effectSpec.GameplayEffect);
                if (!geSpecTarget) {
                    this.OperationAddNewGameplayEffectSpec(source, effectSpecRef, overwriteEffectLevel, effectLevel);
                    return effectSpecRef;
                }
                const stackCountChangeTarget = geSpecTarget.RefreshStack();
                // 为true则继续叠层
                if (stackCountChangeTarget) this.OnRefreshStackCountMakeContainerDirty();
                effectSpec.Recycle();
                return geSpecTarget.IsApplied ? EntityRef.FromEntity<GameplayEffectSpec>(geSpecTarget) : null;
            case StackingType.AggregateBySource:
                const geSpecSource = this.GetStackingEffectSpecByDataFrom(effectSpec.GameplayEffect, source);
                if (!geSpecSource) {
                    this.OperationAddNewGameplayEffectSpec(source, effectSpecRef, overwriteEffectLevel, effectLevel);
                    return effectSpecRef;
                }
                const stackCountChangeSource = geSpecSource.RefreshStack();
                if (stackCountChangeSource) this.OnRefreshStackCountMakeContainerDirty();
                effectSpec.Recycle();
                return geSpecSource.IsApplied ? EntityRef.FromEntity<GameplayEffectSpec>(geSpecSource) : null;
            default:
                console.error("Unsupported StackingType: " + effectSpec.Stacking?.StackingType);
                effectSpec.Recycle();
                return null;
        }
    }

    public RemoveGameplayEffectSpec(spec: GameplayEffectSpec | EntityRef<GameplayEffectSpec>): void {
        if (spec instanceof GameplayEffectSpec) {
            if (!spec) {
                console.warn("The GameplayEffectSpec you want to remove is null!");
                return;
            }

            spec.DisApply();
            spec.TriggerOnRemove();
            this.gameplayEffectSpecs.splice(this.gameplayEffectSpecs.indexOf(spec), 1);
            spec.Recycle();

            this.TriggerGameplayEffectContainerIsDirty();
            // this.onGameplayEffectContainerIsDirty?.();
            // GM.EventMgr.Emit('GameplayEffectContainerIsDirty');
        } else {
            if (!spec.Value) {
                console.warn("The GameplayEffectSpec you want to remove is null!");
                return;
            }
            this.RemoveGameplayEffectSpec(spec.Value);
        }
    }

    public RefreshGameplayEffectState(): void {
        if (!this.gameplayEffectSpecs) return;
        let isDirty = false;
        for (const gameplayEffectSpec of this.gameplayEffectSpecs) {
            if (gameplayEffectSpec.IsApplied) {
                if (gameplayEffectSpec.IsActive) {
                    if (!gameplayEffectSpec.GameplayEffect?.CanRunning(this.owner)) {
                        isDirty = true;
                        gameplayEffectSpec.Deactivate();
                    }
                } else {
                    if (gameplayEffectSpec.GameplayEffect?.CanRunning(this.owner)) {
                        isDirty = true;
                        gameplayEffectSpec.Activate();
                    }
                }
            }
        }

        if (isDirty) {
            // GM.EventMgr.Emit('GameplayEffectContainerIsDirty');
            // this.onGameplayEffectContainerIsDirty?.();
            this.TriggerGameplayEffectContainerIsDirty();
        }
    }

    public CheckCooldownFromTags(tags: GameplayTagSet): CooldownTimer {
        let longestCooldown = 0;
        let maxDuration = 0;

        for (const spec of this.gameplayEffectSpecs) {
            if (spec.IsActive) {
                const grantedTags = spec.GameplayEffect?.TagContainer.GrantedTags;
                if (!grantedTags || grantedTags.empty) continue;
                for (const t of grantedTags.tags) {
                    for (const targetTag of tags.tags) {
                        if (t !== targetTag) continue;
                        if (spec.GameplayEffect?.DurationPolicy === EffectsDurationPolicy.Infinite) {
                            return { TimeRemaining: -1, Duration: 0 };
                        }

                        const durationRemaining = spec.DurationRemaining(0);
                        if (durationRemaining > longestCooldown) {
                            longestCooldown = durationRemaining;
                            maxDuration = spec.Duration;
                        }
                    }
                }
            }
        }

        return { TimeRemaining: longestCooldown, Duration: maxDuration };
    }

    public ClearGameplayEffect(): void {
        const isDirty = this.gameplayEffectSpecs.length > 0;

        for (const gameplayEffectSpec of this.gameplayEffectSpecs) {
            gameplayEffectSpec.DisApply();
            gameplayEffectSpec.TriggerOnRemove();
            gameplayEffectSpec.Recycle();
        }

        this.gameplayEffectSpecs.length = 0;

        if (isDirty) {
            // GM.EventMgr.Emit('GameplayEffectContainerIsDirty');
            // this.onGameplayEffectContainerIsDirty?.();
            this.TriggerGameplayEffectContainerIsDirty();
        }
    }

    private GetStackingEffectSpecByData(effect: GameplayEffect): GameplayEffectSpec | null {
        if (!effect) return null;
        for (const gameplayEffectSpec of this.gameplayEffectSpecs) {
            // 是否有堆叠层数
            if (gameplayEffectSpec.GameplayEffect?.StackEqual(effect)) {
                return gameplayEffectSpec;
            }
        }
        return null;
    }

    private GetStackingEffectSpecByDataFrom(effect: GameplayEffect, source: AbilitySystemComponent): GameplayEffectSpec | null {
        for (const gameplayEffectSpec of this.gameplayEffectSpecs) {
            if (gameplayEffectSpec.Source === source && gameplayEffectSpec.GameplayEffect?.StackEqual(effect)) {
                return gameplayEffectSpec;
            }
        }
        return null;
    }

    private OnRefreshStackCountMakeContainerDirty(): void {
        this.TriggerGameplayEffectContainerIsDirty();
        // this.onGameplayEffectContainerIsDirty?.();
        // GM.EventMgr.Emit('GameplayEffectContainerIsDirty');
    }

    private OperationAddNewGameplayEffectSpec(source: AbilitySystemComponent, effectSpecRef: EntityRef<GameplayEffectSpec>, overwriteEffectLevel: boolean, effectLevel: number): void {
        const effectSpec = effectSpecRef.Value;
        if (effectSpec) {
            const level = overwriteEffectLevel ? effectLevel : source.Level;
            effectSpec.Init(source, this.owner, level);
            this.gameplayEffectSpecs.push(effectSpec);
            effectSpec.TriggerOnAdd();
            effectSpec.Apply();

            if (!effectSpec.IsApplied) {
                console.warn(`GameplayEffect ${effectSpec.GameplayEffect?.GameplayEffectName} was removed immediately after being applied.`);
                return;
            }
            // GM.EventMgr.Emit('GameplayEffectContainerIsDirty')
            // this.onGameplayEffectContainerIsDirty?.();
            this.TriggerGameplayEffectContainerIsDirty();
        }
    }

    public getGameplayEffectByTag(tag: number): GameplayEffectSpec | null {
        for (const gameplayEffectSpec of this.gameplayEffectSpecs) {
            const assetTags = gameplayEffectSpec.GameplayEffect?.TagContainer.GrantedTags;
            if (assetTags && assetTags.hasTag(GTagLib.TagMapById[tag])) {
                return gameplayEffectSpec;
            }
        }
        return null;
    }
}

export default GameplayEffectContainer;