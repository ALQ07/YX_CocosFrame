import { SolidierMgr } from "../../FightMgr/SoldierMgr/SoldierMgr";
import { BoxType, UnitParams } from "../../FightUtils";
import { GAttrLib } from "../../GAS/GASGen/GAttrLib";
import { MonsterList } from "../../GAS/GASGen/GMonsterLib";
import Fighting from "../Fighting";
import UnitBase from "../UnitBase";

export default class UnitSoldier extends UnitBase {
    protected _boxType: BoxType = BoxType.Rectangle;
    private _team: number;
    private _teamPos: number;
    // private repeatTimer: number = 0;
    private _moving: boolean = false;

    constructor(params: UnitParams, team: number) {
        super(params);
        this._team = team;
        const soldierInfo = MonsterList[params.id];
        this._originScale = soldierInfo.scale / 100;
    }

    public get team() {
        return this._team;
    }

    public get teamPos() {
        return this._teamPos;
    }

    public get moving() {
        return this._moving;
    }

    private setMoving(value: boolean) {
        if (value && !this._moving) {
            Fighting.Instance.fightUI?.playUnitAnimate(this, 'Move', true);
        }
        if (!value && this._moving) {
            Fighting.Instance.fightUI?.playUnitAnimate(this, 'Idle', true);
        }
        this._moving = value;
    }

    public update(dt: number): void {
        super.update(dt);
        let state = SolidierMgr.Instance.team1Pos !== SolidierMgr.Instance.team1Target;
        this._teamPos = SolidierMgr.Instance.team1Pos;
        if (this._team === 2) {
            state = SolidierMgr.Instance.team2Pos !== SolidierMgr.Instance.team2Target;
            this._teamPos = SolidierMgr.Instance.team2Pos;
        }
        if (this._team === 3) {
            state = SolidierMgr.Instance.team3Pos !== SolidierMgr.Instance.team3Target;
            this._teamPos = SolidierMgr.Instance.team3Pos;
        }
        if (state) {
            this.setMoving(true);
        } else {
            this.setMoving(!SolidierMgr.Instance.hasTarget());
        }
        // this.repeatTimer += dt;
        // const attackSpeed = this._asc.GetAttributeCurrentValue(GAttrLib.AttackSpeed) / 1000;
        // if (this.repeatTimer >= attackSpeed && !this._moving) {
        //     this.repeatTimer = 0;
        //     if (this.id !== 1010003) {
        //         const target = MonsterMgr.Instance.getSoldierTarget(this);
        //         if (target) {
        //             Fighting.Instance.fightUI?.playUnitAnimate(this, 'Attack');
        //             FightEventMgr.Instance.Emit(`${FightEventList.SOLDIER_ATTACK}-${this.id}`, { self: this, target });
        //         }
        //     } else {
        //         const target = SolidierMgr.Instance.getCureTarget();
        //         if (target) {
        //             Fighting.Instance.fightUI?.playUnitAnimate(this, 'Attack');
        //             FightEventMgr.Instance.Emit(`${FightEventList.SOLDIER_CURE}-${this.id}`, { self: this, target });
        //         }
        //     }
        // }
        const hp = this.asc.GetAttributeCurrentValue(GAttrLib.HP);
        const maxHp = this.asc.GetAttributeAttributeValue(GAttrLib.HP).MaxValue;
        Fighting.Instance.fightUI?.updateUnitHp(this, hp, maxHp);
        if (hp <= 0 && this._active) {
            this.destory();
        }
    }

}