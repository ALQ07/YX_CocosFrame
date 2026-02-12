import { Circle, ColliderMgr, Rectangle } from "../../FightMgr/ColliderMgr/ColliderMgr";
import { FightEventList } from "../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../FightMgr/FightEventMgr/FightEventMgr";
import { BoxType, UnitType } from "../../FightUtils";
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
    this.addUpdate(() => {
      this._collider.update();
    })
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

      const events: FightEventList[] = [FightEventList.TRIGGER_ENTER];
      if (other === this.unit.target) {
        events.push(FightEventList.TRIGGER_MAIM);
      }

      if (other instanceof UnitMonster) {
        if (!this.attackList.includes(other)) {
          this.attackList.push(other);
          this.unit.attackCount += 1;
          events.push(FightEventList.TRIGGER_FIRST);
        }
      }
      const hited = this.unit.hitTarget(events, other);

      // 穿透
      if (hited && this.unit.penetrateCount !== Number.MAX_SAFE_INTEGER && other instanceof UnitMonster) {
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
