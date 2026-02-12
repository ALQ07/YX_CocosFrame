// CuePlaySound.ts

/*

import GameplayCueDurational, { GameplayCueDurationalSpec, GameplayCueDurationalSpecT } from "./Base/GameplayCueDurational";
import GameplayCueParameters from "./Base/GameplayCueParameters";

export class CuePlaySound extends GameplayCueDurational {
    public SoundEffect: AudioClip;
    public IsAttachToOwner: boolean = true;

    constructor(soundEffect: AudioClip, isAttachToOwner: boolean = true) {
        super();
        this.SoundEffect = soundEffect;
        this.IsAttachToOwner = isAttachToOwner;
    }

    public override CreateSpec(parameters: GameplayCueParameters): CuePlaySoundSpec {
        return new CuePlaySoundSpec(this, parameters);
    }
}

export class CuePlaySoundSpec extends GameplayCueDurationalSpecT<CuePlaySound> {
    private audioSource: AudioSource | null;

    constructor(cue: CuePlaySound, parameters: GameplayCueParameters) {
        super(cue, parameters);
        if (cue.IsAttachToOwner) {
            this.audioSource = this.Owner.gameObject.getComponent<AudioSource>();
            if (this.audioSource == null) {
                this.audioSource = this.Owner.gameObject.addComponent<AudioSource>();
            }
        } else {
            const soundRoot = new GameObject("SoundRoot");
            soundRoot.transform.position = this.Owner.transform.position;
            this.audioSource = soundRoot.addComponent<AudioSource>();
        }
    }

    public override OnAdd(): void {
        if (this.audioSource) {
            this.audioSource.clip = this.cue.SoundEffect;
            this.audioSource.play();
        }
    }

    public override OnRemove(): void {
        if (this.audioSource) {
            if (!this.cue.IsAttachToOwner) {
                this.audioSource.gameObject = null;
            } else {
                this.audioSource.stop();
                this.audioSource.clip = null;
            }
        }
    }

    public override OnGameplayEffectActivate(): void {
        // Implementation for onGameplayEffectActivate
    }

    public override OnGameplayEffectDeactivate(): void {
        // Implementation for onGameplayEffectDeactivate
    }

    public override OnTick(dt:number): void {
        // Implementation for onTick
    }
}

export default CuePlaySound;


*/