// GameplayAbilitySystem.ts

import { ObjectPool } from "../../General/Util/Pool/ObjectPool";
import AbilitySystemComponent from "../Component/AbilitySystemComponent";

export class GameplayAbilitySystem {
    private static instance: GameplayAbilitySystem | null = null;

    private abilitySystemComponents: AbilitySystemComponent[];
    private active: boolean;

    constructor() {
        const capacity = 1024;
        this.abilitySystemComponents = new Array<AbilitySystemComponent>(capacity);
        this.initStartTimestamp();
    }

    public static get GAS(): GameplayAbilitySystem {
        if (this.instance === null) {
            this.instance = new GameplayAbilitySystem();
        }
        return this.instance;
    }

    public set fightRoot(root: any) {
        this.fightRoot = root;
    }

    public get isPaused(): boolean {
        return !this.active;
    }

    public register(abilitySystemComponent: AbilitySystemComponent): void {
        if (this.abilitySystemComponents.includes(abilitySystemComponent)) return;
        this.abilitySystemComponents.unshift(abilitySystemComponent);
    }

    public unregister(abilitySystemComponent: AbilitySystemComponent): boolean {
        const index = this.abilitySystemComponents.indexOf(abilitySystemComponent);
        if (index > -1) {
            this.abilitySystemComponents.splice(index, 1);
            return true;
        }
        return false;
    }

    public pause(): void {
        this.active = false;
    }

    public unpause(): void {
        this.active = true;
    }

    public clearComponents(): void {
        for (const component of this.abilitySystemComponents) {
            component && component.Disable();
        }
        this.abilitySystemComponents.length = 0; // Clear the array
    }

    public tick(dt: number): void {
        // Assuming Profiler is defined elsewhere
        // Profiler.beginSample()

        const abilitySystemComponents = ObjectPool.Instance.Fetch(Array<AbilitySystemComponent>, false);
        abilitySystemComponents.unshift(...this.abilitySystemComponents);

        for (const abilitySystemComponent of abilitySystemComponents) {
            abilitySystemComponent?.Tick(dt);
        }

        abilitySystemComponents.length = 0; // Clear the array
        ObjectPool.Instance.Recycle(abilitySystemComponents);

        // Profiler.EndSample();
    }

    private initStartTimestamp(): void {
        // Implementation for initializing start timestamp
    }
}

export default GameplayAbilitySystem;