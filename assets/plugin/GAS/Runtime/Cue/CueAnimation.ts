// CueAnimation.ts

/*

import GameplayCueDurational, { GameplayCueDurationalSpec, GameplayCueDurationalSpecT } from "./Base/GameplayCueDurational";
import GameplayCueParameters from "./Base/GameplayCueParameters";

export class CueAnimation extends GameplayCueDurational {
    private _animatorRelativePath: string;
    private _includeChildrenAnimator: boolean;
    private _stateName: string;

    constructor(animatorRelativePath: string, includeChildrenAnimator: boolean, stateName: string) {
        super();
        this._animatorRelativePath = animatorRelativePath;
        this._includeChildrenAnimator = includeChildrenAnimator;
        this._stateName = stateName;
    }
    public get Name(): string {
        return '';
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

    public override CreateSpec(parameters: GameplayCueParameters): GameplayCueDurationalSpec {
        return new CueAnimationSpec(this, parameters);
    }
}

export class CueAnimationSpec extends GameplayCueDurationalSpecT<CueAnimation> {
    private _animator: Animator | null;

    constructor(cue: CueAnimation, parameters: GameplayCueParameters) {
        super(cue, parameters);
        const transform = cue.Owner.transform.Find(cue.AnimatorRelativePath);
        this._animator = cue.IncludeChildrenAnimator ? transform.GetComponentInChildren<Animator>() : transform.GetComponent<Animator>();
        if (this._animator == null) {
            console.warn(`Animator is null. Please check the cue asset: ${cue.Name}, AnimatorRelativePath: ${cue.AnimatorRelativePath}, IncludeChildrenAnimator: ${cue.IncludeChildrenAnimator}`);
        }
    }

    public OnAdd(): void {
        if (this._animator != null) {
            this._animator.Play(this.cue.StateName);
        }
    }

    public OnRemove(): void {
        // Implement removal logic if needed
    }

    public OnGameplayEffectActivate(): void {
        // Implement activation logic if needed
    }

    public OnGameplayEffectDeactivate(): void {
        // Implement deactivation logic if needed
    }

    public OnTick(dt:number): void {
        // Implement tick logic if needed
    }
}

export default CueAnimation;




*/