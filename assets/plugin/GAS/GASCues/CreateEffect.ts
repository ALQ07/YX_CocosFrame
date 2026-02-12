import Fighting from "../../Fighting/Fighting";
import GameplayCueDurational, { GameplayCueDurationalSpec } from "../Runtime/Cue/Base/GameplayCueDurational";
import GameplayCueParameters from "../Runtime/Cue/Base/GameplayCueParameters";

export class CreateEffect extends GameplayCueDurational {
    public CreateSpec(this: GameplayCueDurational, parameters: GameplayCueParameters): GameplayCueDurationalSpec {
        return new CreateEffectSpec(this, parameters);
    }
}

class CreateEffectSpec extends GameplayCueDurationalSpec {
    private _buff: any;
    constructor(cue: GameplayCueDurational, parameters: GameplayCueParameters) {
        super(cue, parameters);
    }
    public OnAdd(): void {
        // console.log("Cue OnAdd");
    }
    public OnRemove(): void {
        // console.log("Cue OnRemove");
    }
    public OnGameplayEffectActivate(): void {
        // console.log("Cue OnGameplayEffectActivate");
        if (!this.Owner.unit.active) return;
        this._buff = Fighting.Instance.fightUI?.addBuff(this.Owner.unit, this.cue.CustomParams[0]);
    }
    public OnGameplayEffectDeactivate(): void {
        // console.log("Cue OnGameplayEffectDeactivate");
        if (!this._buff) return;
        Fighting.Instance.fightUI?.recycleBuffNode(this._buff);
    }
    public OnTick(dt: number): void {
    }

}