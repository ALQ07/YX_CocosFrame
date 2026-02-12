import GameplayCueInstant, { GameplayCueInstantSpec } from "../Runtime/Cue/Base/GameplayCueInstant";
import GameplayCueParameters from "../Runtime/Cue/Base/GameplayCueParameters";

export class PlayAnimation extends GameplayCueInstant {
    public boomEffectPrefab: any;
    public CreateSpec(this: GameplayCueInstant, parameters: GameplayCueParameters): GameplayCueInstantSpec {
        return new PlayAnimationSpec(this, parameters);
    }
}

class PlayAnimationSpec extends GameplayCueInstantSpec {
    constructor(cue: GameplayCueInstant, parameters: GameplayCueParameters) {
        super(cue, parameters);
    }
    public Trigger(): void {
        // console.log("----BoomCue triggered-----");
    }
}