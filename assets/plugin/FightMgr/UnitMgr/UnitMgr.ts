import Fighting from "../../Fighting/Fighting";
import UnitBullet from "../../Fighting/Units/UnitBullet";
import UnitMonster from "../../Fighting/Units/UnitMonster";
import UnitSoldier from "../../Fighting/Units/UnitSoldier";
import { UnitType } from "../../FightUtils";
import { ColliderMgr } from "../ColliderMgr/ColliderMgr";
import { MonsterMgr } from "../MonsterMgr/MonsterMgr";
import { SolidierMgr } from "../SoldierMgr/SoldierMgr";

export default class UnitMgr {
  private static _instance: UnitMgr;
  private _units: (UnitType)[] = [];
  static get Instance(): UnitMgr {
    if (!this._instance) {
      this._instance = new UnitMgr();
    }
    return this._instance;
  }

  public get units() {
    return this._units;
  }

  getUnitByUUID(uuid: number) {
    return this._units.find(unit => unit.uuid == uuid);
  }

  update(dt: number) {
    const removes = this._units.filter(unit => !unit.active);
    this._units = this._units.filter(unit => unit.active);
    removes.forEach(unit => {
      this.removeUnit(unit);
    });
    this._units.forEach(unit => {
      unit.update(dt);
    });

    Fighting.Instance.fightUI?.updateSoldiersLayer();
    Fighting.Instance.fightUI?.updateMonstersLayer();
    ColliderMgr.Instance.checkAllCollisions();
  }

  addUnit(unit: UnitType) {
    this._units.push(unit);
  }

  removeUnit(unit: UnitType) {
    if (unit?.renderComponent?.node) {
      ColliderMgr.Instance.removeCollider(unit.colliderComponent?.collider);
      if (unit instanceof UnitBullet) {
        Fighting.Instance.fightUI?.recycleUnitNode(unit);
      }
      if (unit instanceof UnitMonster) {
        unit.asc.Disable();
        Fighting.Instance.fightUI?.recycleMonsterNode(unit);
        MonsterMgr.Instance.removeMonster(unit);
      }
      if (unit instanceof UnitSoldier) {
        unit.asc.Disable();
        Fighting.Instance.fightUI?.recycleSoliderNode(unit);
        SolidierMgr.Instance.removeSoldier(unit);
      }
      unit.renderComponent.node = null;
    }
  }

  destory() {
    this._units.forEach(unit => {
      unit.destory();
      // this.removeUnit(unit);
      if (unit?.renderComponent?.node) {
        ColliderMgr.Instance.removeCollider(unit.colliderComponent?.collider);
        if (unit instanceof UnitBullet) {
          Fighting.Instance.fightUI?.recycleUnitNode(unit);
        }
        if (unit instanceof UnitMonster) {
          unit.asc.Disable();
          Fighting.Instance.fightUI?.recycleMonsterNode(unit);
        }
        if (unit instanceof UnitSoldier) {
          unit.asc.Disable();
          Fighting.Instance.fightUI?.recycleSoliderNode(unit);
        }
        unit.renderComponent.node = null;
      }
    });
    this._units = [];
    UnitMgr._instance = null;
  }
}