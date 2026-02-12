import GameplayCueInstant, { GameplayCueInstantSpec } from "../Runtime/Cue/Base/GameplayCueInstant";
import GameplayCueParameters from "../Runtime/Cue/Base/GameplayCueParameters";

export class PlayAudio extends GameplayCueInstant {
    public boomEffectPrefab: any;
    public CreateSpec(this: GameplayCueInstant, parameters: GameplayCueParameters): GameplayCueInstantSpec {
        return new PlayAudioSpec(this, parameters);
    }
}

class PlayAudioSpec extends GameplayCueInstantSpec {
    constructor(cue: GameplayCueInstant, parameters: GameplayCueParameters) {
        super(cue, parameters);
    }
    public Trigger(): void {
        // console.log("----BoomCue triggered-----");
    }
}