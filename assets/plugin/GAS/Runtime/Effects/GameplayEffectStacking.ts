// GameplayEffectStacking.ts

import { GameplayEffect } from './GameplayEffect';
import { GameplayEffectAsset } from './GameplayEffectAsset'; // Import necessary types

export enum StackingType {
    None = 0, // 不会叠加
    AggregateBySource = 1, // 每个源都有一个单独的堆栈实例
    AggregateByTarget = 2 // 目标上只有一个堆栈实例
}

export enum DurationRefreshPolicy {
    NeverRefresh = 0, // 不刷新Effect的持续时间
    RefreshOnSuccessfulApplication = 1 // 每次apply成功后刷新持续时间
}

export enum PeriodResetPolicy {
    NeverRefresh = 0, // 不重置Effect的周期计时
    ResetOnSuccessfulApplication = 1 // 每次apply成功后重置Effect的周期计时
}

export enum ExpirationPolicy {
    ClearEntireStack = 0, // 清除所有层数
    RemoveSingleStackAndRefreshDuration = 1, // 减少一层并重新经历一个Duration
    RefreshDuration = 2 // 再次刷新Duration
}

// GE堆栈数据结构
export class GameplayEffectStacking {
    public StackingCodeName: string; // 实际允许不会使用，而是使用stackingCodeName的hash值
    public StackingHashCode: number;
    public StackingType: StackingType;
    public LimitCount: number;
    public DurationRefreshPolicy: DurationRefreshPolicy;
    public PeriodResetPolicy: PeriodResetPolicy;
    public ExpirationPolicy: ExpirationPolicy;

    // Overflow 溢出逻辑处理
    public DenyOverflowApplication: boolean; // 多余的Apply不会刷新Duration
    public ClearStackOnOverflow: boolean; // Overflow时是否直接删除所有层数
    // public OverflowEffects: GameplayEffect[] | GameplayEffectAsset[]; // 超过StackLimitCount数量的Effect
    public OverflowEffects: number[]; // 超过StackLimitCount数量的Effect

    constructor(stackingType?: StackingType, stackingCodeName: number = 0, limitCount: number = 0, durationRefreshPolicy: DurationRefreshPolicy = 0, periodResetPolicy: PeriodResetPolicy = 0, expirationPolicy: ExpirationPolicy = 0, denyOverflowApplication: number = 0, clearStackOnOverflow: number = 0, overflowEffects: number[] = []) {
        this.StackingCodeName = stackingCodeName.toString() || '';
        this.SetStackingCodeName(this.StackingCodeName)
        this.StackingType = stackingType || StackingType.None;
        this.LimitCount = limitCount;
        this.DurationRefreshPolicy = durationRefreshPolicy;
        this.PeriodResetPolicy = periodResetPolicy;
        this.ExpirationPolicy = expirationPolicy;
        this.DenyOverflowApplication = !!denyOverflowApplication;
        this.ClearStackOnOverflow = !!clearStackOnOverflow;
        this.OverflowEffects = overflowEffects;
    }

    public SetStackingCodeName(stackingCodeName: string): void {
        this.StackingCodeName = stackingCodeName;
        this.StackingHashCode = stackingCodeName ? this.HashCode(stackingCodeName) : 0; // 兼容旧的SO数据
    }

    public SetStackingHashCode(stackingHashCode: number): void {
        this.StackingHashCode = stackingHashCode;
    }

    public SetStackingType(stackingType: StackingType): void {
        this.StackingType = stackingType;
    }

    public SetLimitCount(limitCount: number): void {
        this.LimitCount = limitCount;
    }

    public SetDurationRefreshPolicy(durationRefreshPolicy: DurationRefreshPolicy): void {
        this.DurationRefreshPolicy = durationRefreshPolicy;
    }

    public SetPeriodResetPolicy(periodResetPolicy: PeriodResetPolicy): void {
        this.PeriodResetPolicy = periodResetPolicy;
    }

    public SetExpirationPolicy(expirationPolicy: ExpirationPolicy): void {
        this.ExpirationPolicy = expirationPolicy;
    }

    //TODO 报错了先注释
    // public SetOverflowEffects(effects: Array<GameplayEffectAsset> | GameplayEffect[]): void {
    //     if (effects.every(one => one instanceof GameplayEffect)) {
    //         this.OverflowEffects = effects;
    //     } else {
    //         const temp = new Array<GameplayEffect>(effects.length);
    //         for (let i = 0; i < effects.length; ++i) {
    //             temp[i] = effects[i].SharedInstance;
    //         }
    //     }
    // }

    public SetDenyOverflowApplication(denyOverflowApplication: boolean): void {
        this.DenyOverflowApplication = denyOverflowApplication;
    }

    public SetClearStackOnOverflow(clearStackOnOverflow: boolean): void {
        this.ClearStackOnOverflow = clearStackOnOverflow;
    }

    private HashCode(value: string): number {
        let hash = 0;
        for (let i = 0; i < value.length; i++) {
            hash = (hash << 5) - hash + value.charCodeAt(i);
            hash |= 0; // Convert to 32bit integer
        }
        return hash;
    }

    public static get None(): GameplayEffectStacking {
        const stack = new GameplayEffectStacking();
        stack.SetStackingType(StackingType.None);
        return stack;
    }
}

// GameplayEffectStackingConfig.ts

export class GameplayEffectStackingConfig {
    private static readonly LABEL_WIDTH = 100;
    public StackingType: StackingType;
    public StackingCodeName: string;
    public LimitCount: number;
    public DurationRefreshPolicy: DurationRefreshPolicy;
    public PeriodResetPolicy: PeriodResetPolicy;
    public ExpirationPolicy: ExpirationPolicy;
    public DenyOverflowApplication: boolean;
    public ClearStackOnOverflow: boolean;
    public OverflowEffects: GameplayEffectAsset[];

    public ToRuntimeData(): GameplayEffectStacking {
        const stack = new GameplayEffectStacking();
        stack.SetStackingCodeName(this.StackingCodeName);
        stack.SetStackingType(this.StackingType);
        stack.SetLimitCount(this.LimitCount);
        stack.SetDurationRefreshPolicy(this.DurationRefreshPolicy);
        stack.SetPeriodResetPolicy(this.PeriodResetPolicy);
        stack.SetExpirationPolicy(this.ExpirationPolicy);
        // stack.SetOverflowEffects(this.OverflowEffects);
        stack.SetDenyOverflowApplication(this.DenyOverflowApplication);
        stack.SetClearStackOnOverflow(this.ClearStackOnOverflow);
        return stack;
    }

    public IsNoStacking(): boolean {
        return this.StackingType === StackingType.None;
    }

    public IsNeverRefreshDuration(): boolean {
        return this.IsNoStacking() || this.DurationRefreshPolicy === DurationRefreshPolicy.NeverRefresh;
    }

    public IsDenyOverflowApplication(): boolean {
        return !this.IsNoStacking() && this.DenyOverflowApplication;
    }
}

export default GameplayEffectStacking;