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

    update(dt: number) {
        for (let i = this._units.length - 1; i >= 0; i--) {
            const unit = this._units[i];
            if (unit.active) {
                unit.update(dt);
            } else {
                this.removeUnit(unit);
            }
        }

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
        const index = this._units.indexOf(unit);
        if (index != -1) {
            this._units.splice(index, 1);
        }
    }

    destory() {
        this._units.forEach(unit => {
            unit.destory();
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
        });
        UnitMgr._instance = null;
    }
}