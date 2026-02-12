import FightConfig from "../../Fighting/FightConfig";
import Fighting from "../../Fighting/Fighting";

export class FireLineMgr {
    private static _instance: FireLineMgr;
    private _fireLinePos: number = FightConfig.fireLineDefault;
    public targetPos: number = 0;
    private _move: boolean = false;
    private _state: boolean = false;

    public get fireLinePos(): number {
        return this._fireLinePos;
    }

    public static get Instance(): FireLineMgr {
        if (this._instance == null) {
            this._instance = new FireLineMgr();
        }
        return this._instance;
    }

    public get state(): boolean {
        return this._state;
    }

    hide() {
        this._move = false;
        this._state = false;
        this.targetPos = 0;
    }

    show(start: number) {
        this._fireLinePos = start;
        this._move = true;
        this._state = true;
    }

    update(dt: number) {
        if (this._move) {
            if (this._fireLinePos > this.targetPos) {
                this._fireLinePos = Math.max(this.targetPos, this._fireLinePos - dt * FightConfig.fireLineSpeed);
            }
            if (this._fireLinePos < this.targetPos) {
                this._fireLinePos = Math.min(this.targetPos, this._fireLinePos + dt * FightConfig.fireLineSpeed);
            }
        }
        Fighting.Instance.fightUI?.updateFireLine(this._fireLinePos, this._state);
    }

    destroy() {
        FireLineMgr._instance = null;
    }
}