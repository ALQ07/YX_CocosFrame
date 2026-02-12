import { Circle, ColliderMgr, Rectangle } from "../../FightMgr/ColliderMgr/ColliderMgr";
import { FightEventList } from "../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../FightMgr/FightEventMgr/FightEventMgr";
import { BoxType, UnitType } from "../../FightUtils";
import { UnitLists } from "../../GAS/GASGen/GAbilityUnitLib";
import { GTagLib } from "../../GAS/GASGen/GTagLib";
import GameplayTagSet from "../../GAS/Runtime/Tags/GameplayTagSet";
import Fighting from "../Fighting";
import UnitComponent from "../UnitComponent";
import UnitBullet from "../Units/UnitBullet";
import UnitMonster from "../Units/UnitMonster";


export default class ColliderComponent extends UnitComponent {
    private _collider: Rectangle | Circle | null = null;
    private penetrateCount = 0;
    public backList: UnitType[] = []; // 击退列表
    private attackList: UnitType[] = []; // 攻击列表

    constructor(unit: UnitType, autoCheck: boolean = true) {
        super(unit);
        this._collider = unit.boxType === BoxType.Circle ? new Circle(unit, autoCheck) : new Rectangle(unit, autoCheck);
        ColliderMgr.Instance.addCollider(this._collider);
    }

    public get collider(): Rectangle | Circle {
        return this._collider;
    }

    // 碰撞开始事件处理
    public onTriggerEnter(other: UnitType): void {
        if (!this.unit.active) return;
        if (this.unit instanceof UnitBullet) {
            // 若为怪物发射的子弹
            if (this.unit.asc.unit instanceof UnitMonster) {
                if (other instanceof UnitMonster && this.unit.isReboundBySoldiers) {
                    this.unit.hitTarget(FightEventList.TRIGGER_ENTER, other);
                    this.unit.destory();
                }
                return;
            }

            // tag免疫
            // const unitInfo = UnitLists[this.unit.id];
            // const tags = unitInfo.immunityTags.map(one => GTagLib.TagMapById[one]);
            // if (tags.length > 0 && other.asc.HasAnyTags(new GameplayTagSet(tags))) {
            //     Fighting.Instance.fightUI?.addText(`免疫`, other.position);
            //     return;
            // }

            // FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_ENTER}-${this.unit.id}`, { self: this.unit, target: other });
            this.unit.hitTarget(FightEventList.TRIGGER_ENTER, other);
            if (other === this.unit.target) {
                // FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_MAIM}-${this.unit.id}`, { self: this.unit, target: other });
                this.unit.hitTarget(FightEventList.TRIGGER_MAIM, other);
            }

            if (other instanceof UnitMonster) {
                if (!this.attackList.includes(other)) {
                    this.attackList.push(other);
                    this.unit.attackCount += 1;
                    // FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_FIRST}-${this.unit.id}`, { self: this.unit, target: other });
                    this.unit.hitTarget(FightEventList.TRIGGER_FIRST, other);
                }
            }

            // 穿透
            if (this.unit.penetrateCount !== Number.MAX_SAFE_INTEGER && other instanceof UnitMonster) {
                this.penetrateCount += 1;
                if (this.penetrateCount > this.unit.penetrateCount) {
                    this.unit.destory();
                }
            }
        }
    }

    // 碰撞持续事件处理
    public onTriggerStay(other: UnitType): void {
        if (!this.unit.active) return;
        if (this.unit instanceof UnitBullet) {
            FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_STAY}-${this.unit.id}`, { self: this.unit, target: other });
            // this.unit.hitTarget(FightEventList.TRIGGER_STAY, other);
        }
    }

    // 碰撞结束事件处理
    public onTriggerExit(other: UnitType): void {
        if (!this.unit.active) return;
        if (this.unit instanceof UnitBullet) {
            FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_EXIT}-${this.unit.id}`, { self: this.unit, target: other });
            // this.unit.hitTarget(FightEventList.TRIGGER_EXIT, other);
        }
    }
}
