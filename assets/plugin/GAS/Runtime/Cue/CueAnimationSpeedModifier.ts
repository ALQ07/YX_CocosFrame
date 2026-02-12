// CueAnimationSpeedModifier.ts

/*

import GameplayCueDurational, { GameplayCueDurationalSpec, GameplayCueDurationalSpecT } from "./Base/GameplayCueDurational";
import GameplayCueParameters from "./Base/GameplayCueParameters";

export class CueAnimationSpeedModifier extends GameplayCueDurational {
    private static readonly labelWidth: number = 120;

    public AnimatorRelativePath: string;
    public IncludeChildrenAnimator: boolean;
    public Speed: number = 1.0;
    public DefaultSpeed: number = 1.0;

    constructor(animatorRelativePath: string, includeChildrenAnimator: boolean, speed: number = 1.0, defaultSpeed: number = 1.0) {
        super();
        this.AnimatorRelativePath = animatorRelativePath;
        this.IncludeChildrenAnimator = includeChildrenAnimator;
        this.Speed = speed;
        this.DefaultSpeed = defaultSpeed;
    }

    public override CreateSpec(parameters: GameplayCueParameters): GCS_ChangeAnimationSpeed {
        return new GCS_ChangeAnimationSpeed(this, parameters);
    }
}

export class GCS_ChangeAnimationSpeed extends GameplayCueDurationalSpecT<CueAnimationSpeedModifier> {
    private readonly animator: Animator | null;

    constructor(cue: CueAnimationSpeedModifier, parameters: GameplayCueParameters) {
        super(cue, parameters);
        const transform = this.Owner.transform.find(cue.animatorRelativePath);
        if (transform != null) {
            this.animator = cue.IncludeChildrenAnimator
                ? transform.getComponentInChildren<Animator>()
                : transform.getComponent<Animator>();
        } else {
            this.animator = null;
        }

        if (this.animator == null) {
            console.error(`Animator is null. Please check the cue asset: ${cue.name}, AnimatorRelativePath: ${cue.animatorRelativePath}, IncludeChildrenAnimator: ${cue.includeChildrenAnimator}`);
        }
    }

    public override OnAdd(): void {
        // Implementation for onAdd
    }

    public override OnRemove(): void {
        // Implementation for onRemove
    }

    public override OnGameplayEffectActivate(): void {
        if (this.animator != null) {
            this.animator.speed = this.cue.speed;
        }
    }

    public override OnGameplayEffectDeactivate(): void {
        if (this.animator != null) {
            this.animator.speed = this.cue.defaultSpeed;
        }
    }

    public override OnTick(dt:number): void {
        // Implementation for onTick
    }
}

export default CueAnimationSpeedModifier;


*/