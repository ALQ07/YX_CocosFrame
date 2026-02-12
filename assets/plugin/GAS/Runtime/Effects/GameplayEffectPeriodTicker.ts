// GameplayEffectPeriodTicker.ts

import { IEntity } from "../Core/EntityRef";
import { EffectsDurationPolicy } from "./GameplayEffect";
import GameplayEffectSpec from "./GameplayEffectSpec";
import { ExpirationPolicy, StackingType } from "./GameplayEffectStacking";

export class GameplayEffectPeriodTicker implements IEntity {
    public InstanceId: number;
    private _periodRemaining: number;
    private _timekeeping: number = 0;
    private _spec: GameplayEffectSpec | null;
    private _hasExecutedPeriodExecution: boolean = false;

    constructor() {
        this.InstanceId = 0; // 生成唯一实例ID
        this._periodRemaining = 0;
        this._spec = null; // 初始化spec
    }

    public Awake(spec: GameplayEffectSpec): void {
        this.InstanceId = this.generateInstanceId();
        this._spec = spec;
        this._periodRemaining = this.Period;
    }

    public Release(): void {
        this.InstanceId = 0;
        this._spec = null;
        this._periodRemaining = 0;
        this._timekeeping = 0;
    }

    private get Period(): number {
        // return this._spec?.GameplayEffect?.Period || 0;
        return this._spec?.Period || 0;
    }

    public Tick(dt: number): void {
        this._spec?.TriggerOnTick(dt);
        this.UpdatePeriod(dt);

        if (!this._spec) {
            return;
        }

        if (this._spec.DurationPolicy === EffectsDurationPolicy.Duration && this._spec.DurationRemaining(dt) <= 0) {
            this.handleStacking();
        }
    }

    private handleStacking(): void {
        if (!this._spec) return;
        if (this._spec.GameplayEffect?.Stacking.StackingType === StackingType.None) {
            this._spec.RemoveSelf();
        } else {
            switch (this._spec.GameplayEffect?.Stacking.ExpirationPolicy) {
                case ExpirationPolicy.ClearEntireStack:
                    this._spec.RemoveSelf();
                    break;
                case ExpirationPolicy.RemoveSingleStackAndRefreshDuration:
                    if (this._spec.StackCount > 1) {
                        this._spec.RefreshStack(this._spec.StackCount - 1);
                        this._spec.RefreshDuration();
                    } else {
                        this._spec.RemoveSelf();
                    }
                    break;
                case ExpirationPolicy.RefreshDuration:
                    this._spec.RefreshDuration();
                    break;
            }
        }
    }

    private UpdatePeriod(dt: number): void {
        if (this.Period <= 0) return;
        this.ResetPeriod();
        // const actualDuration = this.getCurrentTime() - (this._spec?.ActivationTime || 0);
        // if (actualDuration < 0.0001) {
        //     return; // 第一次执行
        // }

        // // let dt = this.getDeltaTime();

        // if (this._spec?.DurationPolicy === EffectsDurationPolicy.Duration) {
        //     const excessDuration = actualDuration - this._spec.Duration;
        //     if (excessDuration >= 0) {
        //         dt -= excessDuration;
        //         dt += 0.0001; // 确保最后一次边界得到执行机会
        //     }
        // }

        if (this._spec.PeriodImmediately) {
            if (!this._hasExecutedPeriodExecution) {
                this._spec?.PeriodExecution?.Value?.TriggerOnExecute();
                this._hasExecutedPeriodExecution = true;
            }
        }
        this._timekeeping += dt;

        while (this._timekeeping > this._periodRemaining) {
            this._timekeeping = 0;
            this._spec?.PeriodExecution?.Value?.TriggerOnExecute();
        }

        // this._periodRemaining -= dt;

        // while (this._periodRemaining < 0) {
        //     this._periodRemaining += this.Period;
        //     this._spec?.PeriodExecution?.Value?.TriggerOnExecute();
        // }
    }

    public ResetPeriod(): void {
        this._periodRemaining = this.Period;
    }

    private generateInstanceId(): number {
        // 生成唯一实例ID的逻辑
        return Math.floor(Math.random() * 1000000); // 示例逻辑
    }

    private getCurrentTime(): number {
        // 获取当前时间的逻辑
        return Date.now() / 1000; // 示例逻辑
    }

    private getDeltaTime(): number {
        // 获取帧间隔时间的逻辑
        return 0.016; // 示例逻辑，假设60FPS
    }
}

export default GameplayEffectPeriodTicker;