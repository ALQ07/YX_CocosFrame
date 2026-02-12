
// import { GASTimer } from "../../General/GASTimer";
import GameplayAbilitySystem from "./GameplayAbilitySystem";

export class GasHost {
    private static _instance: GasHost;

    static get Instance(): GasHost {
        if (!this._instance) {
            this._instance = new GasHost();
        }
        return this._instance;
    }

    public update(dt: number) {
        // GASTimer.UpdateCurrentFrameCount();
        GameplayAbilitySystem.GAS.tick(dt);
    }

    public onDestroy(): void {
        GameplayAbilitySystem.GAS.clearComponents();
    }
}

export default GasHost;