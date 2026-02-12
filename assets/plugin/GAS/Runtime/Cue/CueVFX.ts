// CueVFX.ts

/*

import GameplayCueDurational, { GameplayCueDurationalSpec, GameplayCueDurationalSpecT } from "./Base/GameplayCueDurational";
import GameplayCueParameters from "./Base/GameplayCueParameters";


export class CueVFX extends GameplayCueDurational {
    public vfxPrefab: GameObject;
    public isAttachToTarget: boolean = true;
    public offset: Vector3;
    public rotation: Vector3;
    public scale: Vector3 = Vector3.one;
    public activeWhenAdded: boolean = false;

    constructor(vfxPrefab: GameObject, isAttachToTarget: boolean = true, offset: Vector3 = new Vector3(), rotation: Vector3 = new Vector3(), scale: Vector3 = Vector3.one, activeWhenAdded: boolean = false) {
        super();
        this.vfxPrefab = vfxPrefab;
        this.isAttachToTarget = isAttachToTarget;
        this.offset = offset;
        this.rotation = rotation;
        this.scale = scale;
        this.activeWhenAdded = activeWhenAdded;
    }

    public override CreateSpec(parameters: GameplayCueParameters): CueVFXSpec {
        return new CueVFXSpec(this, parameters);
    }

    // #if UNITY_EDITOR
    //     private _effectPreviewInstance: GameObject | null = null;

    //     public override onEditorPreview(preview: GameObject, frameIndex: number, startFrame: number, endFrame: number): void {
    //         if (this.vfxPrefab == null) return;
    //         if (frameIndex >= startFrame && frameIndex <= endFrame) {
    //             if (this._effectPreviewInstance != null && this._effectPreviewInstance.name !== this.vfxPrefab.name) {
    //                 Object.destroyImmediate(this._effectPreviewInstance);
    //                 this._effectPreviewInstance = null;
    //             }

    //             if (this._effectPreviewInstance == null) {
    //                 this._effectPreviewInstance = Object.instantiate(this.vfxPrefab, preview.transform);
    //                 this._effectPreviewInstance.name = this.vfxPrefab.name;
    //                 this._effectPreviewInstance.transform.localPosition = this.offset;
    //                 this._effectPreviewInstance.transform.localEulerAngles = this.rotation;
    //                 this._effectPreviewInstance.transform.localScale = this.scale;
    //             }

    //             // Simulate playback
    //             const particleSystems = this._effectPreviewInstance.getComponentsInChildren<ParticleSystem>();
    //             for (const ps of particleSystems) {
    //                 const t = (frameIndex - startFrame) / GASTimer.FrameRate; // Assuming GASTimer is defined
    //                 ps.simulate(t);
    //             }
    //         } else {
    //             if (this._effectPreviewInstance != null) {
    //                 Object.destroyImmediate(this._effectPreviewInstance);
    //                 this._effectPreviewInstance = null;
    //             }
    //         }
    //     }
    // #endif
}

export class CueVFXSpec extends GameplayCueDurationalSpecT<CueVFX> {
    private _vfxInstance: GameObject | null;

    constructor(cue: CueVFX, parameters: GameplayCueParameters) {
        super(cue, parameters);
        this._vfxInstance = null;
    }

    public override OnAdd(): void {
        if (this.cue.vfxPrefab != null) {
            this._vfxInstance = this.cue.isAttachToTarget
                ? Object.instantiate(this.cue.vfxPrefab, this.Owner.transform)
                : Object.instantiate(this.cue.vfxPrefab, this.Owner.transform.position, Quaternion.identity);

            this._vfxInstance.transform.localPosition = this.cue.offset;
            this._vfxInstance.transform.localEulerAngles = this.cue.rotation;
            this._vfxInstance.transform.localScale = this.cue.scale;
            this._vfxInstance.setActive(this.cue.activeWhenAdded);
        } else {
            // #if UNITY_EDITOR
            //             console.error("VFX prefab is null!");
            // #endif
        }
    }

    public override OnRemove(): void {
        if (this._vfxInstance != null) {
            this._vfxInstance = null;
        }
    }

    public override OnGameplayEffectActivate(): void {
        if (this._vfxInstance != null) {
            this._vfxInstance.setActive(true);
        }
    }

    public override OnGameplayEffectDeactivate(): void {
        if (this._vfxInstance != null) {
            this._vfxInstance.setActive(false);
        }
    }

    public override OnTick(dt:number): void {
        // Implementation for onTick
    }

    public SetVisible(visible: boolean): void {
        if (this._vfxInstance != null) {
            this._vfxInstance.setActive(visible);
        }
    }
}

export default CueVFX;


*/