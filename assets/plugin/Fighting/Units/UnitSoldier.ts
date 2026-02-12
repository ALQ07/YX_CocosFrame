import { SolidierMgr } from "../../FightMgr/SoldierMgr/SoldierMgr";
import { BoxType, UnitParams } from "../../FightUtils";
import { GAttrLib } from "../../GAS/GASGen/GAttrLib";
import { MonsterList } from "../../GAS/GASGen/GMonsterLib";
import Fighting from "../Fighting";
import UnitBase from "../UnitBase";

export default class UnitSoldier extends UnitBase {
  protected _boxType: BoxType = BoxType.Rectangle;
  private _team: number;  // 队伍编号
  private _no: number; // 队伍中的序号
  private _teamPos: number;
  private _lastTeamPos: number;
  public onCure: number = 0;
  private _moving: boolean = false;

  constructor(params: UnitParams, team: number, no: number) {
    super(params);
    this._team = team;
    this._no = no;
    const soldierInfo = MonsterList[params.id];
    this._originScale = soldierInfo.scale / 100;
  }

  public get team() {
    return this._team;
  }

  public get no() {
    return this._no;
  }

  public get teamPos() {
    return this._teamPos;
  }

  public set teamPos(value: number) {
    this._lastTeamPos = this._teamPos;
    this._teamPos = value;
    this._isDirty = true;
  }

  public get moving() {
    return this._moving;
  }

  public get colliderPosition(): { x: number, y: number } {
    return { x: this._position.x, y: this.teamPos };
  }

  public get lastColliderPosition(): { x: number, y: number } {
    if (!this._lastPosition || !this._lastTeamPos) return null;
    return { x: this._lastPosition.x, y: this._lastTeamPos };
  }

  private setMoving(value: boolean) {
    let result = true;
    if (value && !this._moving) {
      result = Fighting.Instance.fightUI?.playUnitAnimate(this, 'walk', true) ?? true;
    }
    if (!value && this._moving) {
      result = Fighting.Instance.fightUI?.playUnitAnimate(this, 'idle', true) ?? true;
    }
    if (!result) {
      return;
    }
    this._moving = value;
  }

  public update(dt: number): void {
    super.update(dt);
    let state = SolidierMgr.Instance.team1Pos !== SolidierMgr.Instance.team1Target;
    this.teamPos = SolidierMgr.Instance.team1Pos;
    if (this._team === 2) {
      state = SolidierMgr.Instance.team2Pos !== SolidierMgr.Instance.team2Target;
      this.teamPos = SolidierMgr.Instance.team2Pos;
    }
    if (this._team === 3) {
      state = SolidierMgr.Instance.team3Pos !== SolidierMgr.Instance.team3Target;
      this.teamPos = SolidierMgr.Instance.team3Pos;
    }
    if (state) {
      this.setMoving(true);
    } else {
      this.setMoving(!SolidierMgr.Instance.hasTarget());
    }
    const hp = this.asc.GetAttributeCurrentValue(GAttrLib.HP);
    const maxHp = this.asc.GetAttributeAttributeValue(GAttrLib.HP).MaxValue;
    Fighting.Instance.fightUI?.updateUnitHp(this, hp, maxHp);
    if (hp <= 0 && this._active) {
      this.destory();
    }
  }

}