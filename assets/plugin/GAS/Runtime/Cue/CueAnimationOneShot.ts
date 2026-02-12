// CueAnimationOneShot.ts

/*


import GameplayCueInstant from "./Base/GameplayCueInstant";
import GameplayCueParameters from "./Base/GameplayCueParameters";

export class CueAnimationOneShot extends GameplayCueInstant {
    private _animatorRelativePath: string;
    private _includeChildrenAnimator: boolean;
    private _stateName: string;

    constructor(animatorRelativePath: string, includeChildrenAnimator: boolean, stateName: string) {
        super();
        this._animatorRelativePath = animatorRelativePath;
        this._includeChildrenAnimator = includeChildrenAnimator;
        this._stateName = stateName;
    }

    public get AnimatorRelativePath(): string {
        return this._animatorRelativePath;
    }

    public get IncludeChildrenAnimator(): boolean {
        return this._includeChildrenAnimator;
    }

    public get StateName(): string {
        return this._stateName;
    }

    public CreateSpec(parameters: GameplayCueParameters): CueAnimationOneShotSpec {
        return new CueAnimationOneShotSpec(this, parameters);
    }
}

// CueAnimationOneShotSpec.ts
export class CueAnimationOneShotSpec {
    private readonly cue: CueAnimationOneShot;
    private readonly Parameters: GameplayCueParameters;
    private Animator: Animator | null;

    constructor(cue: CueAnimationOneShot, parameters: GameplayCueParameters) {
        this.cue = cue;
        this.Parameters = parameters;

        const transform = this.Parameters.Owner.transform.Find(cue.AnimatorRelativePath);
        if (transform) {
            this.Animator = cue.IncludeChildrenAnimator
                ? transform.GetComponentInChildren<Animator>()
                : transform.GetComponent<Animator>();
        }

        if (!this.Animator) {
            console.error(`Animator is null. Please check the cue asset: ${cue.name}, AnimatorRelativePath: ${cue.AnimatorRelativePath}, IncludeChildrenAnimator: ${cue.IncludeChildrenAnimator}`);
        }
    }

    public Trigger(): void {
        if (this.Animator) {
            this.Animator.Play(this.cue.StateName);
        }
    }
}

export default CueAnimationOneShot;


*/