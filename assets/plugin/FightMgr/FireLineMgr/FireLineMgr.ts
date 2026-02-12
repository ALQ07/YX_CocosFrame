import FightConfig from "../../Fighting/FightConfig";
import Fighting from "../../Fighting/Fighting";
import { SolidierMgr } from "../SoldierMgr/SoldierMgr";

export class FireLineMgr {
  private static _instance: FireLineMgr;
  private _fireLinePos: number = FightConfig.fireLineDefault;
  public targetPos: number = 0;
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
    this.targetPos = FightConfig.fireLineDefault;
  }

  show(start: number) {
    this._fireLinePos = start;
  }

  update(dt: number) {
    if (this._fireLinePos > this.targetPos) {
      this._fireLinePos = Math.max(this.targetPos, this._fireLinePos - dt * FightConfig.fireLineSpeed);
    }
    if (this._fireLinePos < this.targetPos) {
      this._fireLinePos = Math.min(this.targetPos, this._fireLinePos + dt * FightConfig.fireLineSpeed);
    }
    this._state = SolidierMgr.Instance.team1Num !== 0 || SolidierMgr.Instance.team2Num !== 0 || SolidierMgr.Instance.team3Num !== 0;
    Fighting.Instance.fightUI?.updateFireLine(this._fireLinePos, this._state);
  }

  destroy() {
    this._fireLinePos = FightConfig.fireLineDefault;
    this._state = false;
    this.targetPos = 0;
    FireLineMgr._instance = null;
  }
}