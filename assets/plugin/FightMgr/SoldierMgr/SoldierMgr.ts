import FightConfig from "../../Fighting/FightConfig";
import Fighting from "../../Fighting/Fighting";
import UnitFactory from "../../Fighting/UnitFactory";
import UnitMonster from "../../Fighting/Units/UnitMonster";
import UnitSoldier from "../../Fighting/Units/UnitSoldier";
import { UnitParams, UnitType } from "../../FightUtils";
import { GASCLib } from "../../GAS/GASGen/GASCLib";
import { GAttrLib } from "../../GAS/GASGen/GAttrLib";
import { MonsterInfo, MonsterList } from "../../GAS/GASGen/GMonsterLib";
import { SkillList } from "../../GAS/GASGen/GSkillLib";
import AttributeBase from "../../GAS/Runtime/Attribute/AttributeBase";
import AbilitySystemComponent from "../../GAS/Runtime/Component/AbilitySystemComponent";
import GameplayEffectSpec from "../../GAS/Runtime/Effects/GameplayEffectSpec";
import { FightEventList } from "../FightEventMgr/FightEventList";
import FightEventMgr from "../FightEventMgr/FightEventMgr";
import { FightPlayerMgr } from "../FightPlayerMgr/FightPlayerMgr";
import { FireLineMgr } from "../FireLineMgr/FireLineMgr";
import { MonsterMgr } from "../MonsterMgr/MonsterMgr";

export class SolidierMgr {
    private static _instance: SolidierMgr;
    private _team1Num: number = 0;
    private _team2Num: number = 0;
    private _team3Num: number = 0;
    private _team1Pos: number = 0;
    private _team2Pos: number = 0;
    private _team3Pos: number = 0;
    private _team1Target: number = 0;
    private _team2Target: number = 0;
    private _team3Target: number = 0;
    // private _team1LastTarget: number = 0;
    // private _team2LastTarget: number = 0;
    // private _team3LastTarget: number = 0;
    private _team1: UnitSoldier[] = [];
    private _team2: UnitSoldier[] = [];
    private _team3: UnitSoldier[] = [];
    private _deadSoldiers: number = 0;
    private _deathSoldierType: number[] = [];

    public static get Instance(): SolidierMgr {
        if (this._instance == null) {
            this._instance = new SolidierMgr();
        }
        return this._instance;
    }

    public get team1Pos() {
        return this._team1Pos;
    }

    public get team1Target() {
        return this._team1Target;
    }

    public get team2Pos() {
        return this._team2Pos;
    }

    public get team2Target() {
        return this._team2Target;
    }

    public get team3Pos() {
        return this._team3Pos;
    }

    public get team3Target() {
        return this._team3Target;
    }

    public get team1() {
        return this._team1;
    }

    public get team2() {
        return this._team2;
    }

    public get team3() {
        return this._team3;
    }

    public get deadSoliers() {
        return this._deadSoldiers;
    }

    public set deadSoliers(value: number) {
        this._deadSoldiers = value;
    }

    public get deathSoldierType() {
        return this._deathSoldierType;
    }
    public set deathSoldierType(value: number[]) {
        this._deathSoldierType = value;
    }

    public getNowSkillRange(asc: AbilitySystemComponent, skillId: number) {
        const skillInfo = SkillList[skillId];
        let team1Rows = Math.ceil(this._team1.length / FightConfig.rowUnitNum);
        let team2Rows = Math.ceil(this._team2.length / FightConfig.rowUnitNum);
        let team3Rows = Math.ceil(this._team3.length / FightConfig.rowUnitNum);
        const allRows = team1Rows + team2Rows + team3Rows;
        const range = Math.min(1920, asc.GetAttributeCurrentValue(skillInfo.attackRange[1]) + FightConfig.soliderSpace * Math.max(0, allRows - 3));
        return range;
    }

    public isEmpty() {
        return this._team1Num == 0 && this._team2Num == 0 && this._team3Num == 0;
    }

    public hasTarget() {
        let state = false;
        this._team1.forEach((soldier) => {
            if (soldier && soldier.active && MonsterMgr.Instance.getSoldierTarget(soldier)) {
                state = true;
            }
        });
        if (!state) {
            this._team2.forEach((soldier) => {
                if (soldier && soldier.active && MonsterMgr.Instance.getSoldierTarget(soldier)) {
                    state = true;
                }
            });
        }
        if (!state) {
            this._team3.forEach((soldier) => {
                if (soldier && soldier.active && MonsterMgr.Instance.getSoldierTarget(soldier)) {
                    state = true;
                }
            });
        }
        return state;
    }

    update(dt: number) {
        if (!this.hasTarget()) {
            if (!this.isEmpty()) {
                Fighting.Instance.bgMoveDown();
            } else {
                let player1HasTarget = false;
                let player2HasTarget = false;
                player1HasTarget = MonsterMgr.Instance.getSkillRangeMonsters(FightPlayerMgr.Instance.player1.asc, 99999).length > 0;
                if (FightPlayerMgr.Instance.player2) {
                    player2HasTarget = MonsterMgr.Instance.getSkillRangeMonsters(FightPlayerMgr.Instance.player2.asc, 99999).length > 0;
                }
                if (!player1HasTarget && !player2HasTarget) {
                    Fighting.Instance.bgMoveDown();
                } else {
                    Fighting.Instance.bgMoveStop();
                }
            }
        } else {
            Fighting.Instance.bgMoveStop();
        }
        if (this._team1Pos < this._team1Target) {
            this._team1Pos = Math.min(this._team1Target, this._team1Pos + dt * FightConfig.soliderSpeed);
        }
        if (this._team1Pos > this._team1Target) {
            this._team1Pos = Math.max(this._team1Target, this._team1Pos - dt * FightConfig.soliderSpeed);
        }
        if (this._team2Pos < this._team2Target) {
            this._team2Pos = Math.min(this._team2Target, this._team2Pos + dt * FightConfig.soliderSpeed);
        }
        if (this._team2Pos > this._team2Target) {
            this._team2Pos = Math.max(this._team2Target, this._team2Pos - dt * FightConfig.soliderSpeed);
        }
        if (this._team3Pos < this._team3Target) {
            this._team3Pos = Math.min(this._team3Target, this._team3Pos + dt * FightConfig.soliderSpeed);
        }
        if (this._team3Pos > this._team3Target) {
            this._team3Pos = Math.max(this._team3Target, this._team3Pos - dt * FightConfig.soliderSpeed);
        }
        Fighting.Instance?.fightUI.updateTeam1Pos(this._team1Pos);
        Fighting.Instance?.fightUI.updateTeam2Pos(this._team2Pos);
        Fighting.Instance?.fightUI.updateTeam3Pos(this._team3Pos);
    }

    InitSoldierAttr(asc: AbilitySystemComponent, soliderInfo: MonsterInfo, soldierAttrs: { [key: number]: number }, owner: AbilitySystemComponent) {
        asc.Preset.attributeIDList.forEach((id) => {
            const attrInfo = GAttrLib.getAttributeById(id);
            const index = soliderInfo.attrId.findIndex(one => one === id);
            let value = soliderInfo.attrValue[index];
            if (!!soldierAttrs) {
                value = soldierAttrs[id];
            }
            value = value ?? attrInfo.defaultValue;

            switch (soliderInfo.id) {
                case 1010001:
                    if (id == GAttrLib.HP) {
                        value = value * (1 + owner.GetAttributeCurrentValue(GAttrLib.JianShi_HP));
                    }
                    if (id === GAttrLib.JianShi_HP) {
                        value = owner.GetAttributeCurrentValue(id) * 10000;
                    }
                    if (id === GAttrLib.JianShi_ATK) {
                        value = owner.GetAttributeCurrentValue(id) * 10000;
                    }
                    if (id === GAttrLib.JianShi_ATKSpeed) {
                        value = owner.GetAttributeCurrentValue(id) * 10000;
                    }
                    break;
                case 1010002:
                    if (id == GAttrLib.HP) {
                        value = value * (1 + owner.GetAttributeCurrentValue(GAttrLib.GongJianShou_HP));
                    }
                    if (id === GAttrLib.GongJianShou_HP) {
                        value = owner.GetAttributeCurrentValue(id) * 10000;
                    }
                    if (id === GAttrLib.GongJianShou_ATK) {
                        value = owner.GetAttributeCurrentValue(id) * 10000;
                    }
                    if (id === GAttrLib.GongJianShou_ATKSpeed) {
                        value = owner.GetAttributeCurrentValue(id) * 10000;
                    }
                    break;
                case 1010003:
                    if (id == GAttrLib.HP) {
                        value = value * (1 + owner.GetAttributeCurrentValue(GAttrLib.MuShi_HP));
                    }
                    if (id === GAttrLib.MuShi_HP) {
                        value = owner.GetAttributeCurrentValue(id) * 10000;
                    }
                    if (id === GAttrLib.MuShi_ATK) {
                        value = owner.GetAttributeCurrentValue(id) * 10000;
                    }
                    if (id === GAttrLib.MuShi_ATKSpeed) {
                        value = owner.GetAttributeCurrentValue(id) * 10000;
                    }
                    break;
                case 1010004:
                    if (id == GAttrLib.HP) {
                        value = value * (1 + owner.GetAttributeCurrentValue(GAttrLib.FaShi_HP));
                    }
                    if (id === GAttrLib.FaShi_HP) {
                        value = owner.GetAttributeCurrentValue(id) * 10000;
                    }
                    if (id === GAttrLib.FaShi_ATK) {
                        value = owner.GetAttributeCurrentValue(id) * 10000;
                    }
                    if (id === GAttrLib.FaShi_ATKSpeed) {
                        value = owner.GetAttributeCurrentValue(id) * 10000;
                    }
                    break;
                default: break;
            }

            asc.AttributeAggregators.get(id).base.Init(value);
            const typeIndex = attrInfo.uses.findIndex(one => one === 3);
            if (attrInfo.maxValue[typeIndex] > 0) {
                asc.AttributeAggregators.get(id).base.SetMaxValue(attrInfo.maxValue[typeIndex]);
            } else if (attrInfo.maxValue[typeIndex] < 0) {
                asc.AttributeAggregators.get(id).base.SetMaxValue(value);
            }
        });
    }

    public addSoldier(playerId: number, id: number) {
        const soliderInfo = MonsterList[id];
        const teamPos = this.getTeamPos(soliderInfo);
        if (teamPos.team === 0) return;
        const asc = new AbilitySystemComponent();
        Fighting.Instance.asc.InitWithPreset(asc, 1, GASCLib.AbilitySystemComponentMap[soliderInfo.id]);
        let skillId = 0;
        if (soliderInfo.id === 1010001) {
            skillId = 21001;
        }
        if (soliderInfo.id === 1010002) {
            skillId = 22001;
        }
        if (soliderInfo.id === 1010003) {
            skillId = 23001;
        }
        if (soliderInfo.id === 1010004) {
            skillId = 24001;
        }
        this.InitSoldierAttr(asc, soliderInfo, FightPlayerMgr.Instance.getFightPlayerById(playerId).allAttrs.soldierAttrs[skillId], FightPlayerMgr.Instance.getPlayerAscByPlayerId(playerId));
        const size = { width: soliderInfo.colliderParams[0], height: soliderInfo.colliderParams[1] };
        const params: UnitParams = {
            id,
            name: soliderInfo.name,
            position: teamPos.pos,
            velocity: { x: 0, y: -1 },
            speed: asc.GetAttributeCurrentValue(GAttrLib.Speed),
            size: size,
            scale: 1,
            rotation: 0,
        }
        const solider = UnitFactory.createSoldier(asc, params, teamPos.team);
        let team1Rows = Math.ceil(this._team1.length / FightConfig.rowUnitNum);
        let team2Rows = Math.ceil(this._team2.length / FightConfig.rowUnitNum);
        let team3Rows = Math.ceil(this._team3.length / FightConfig.rowUnitNum);
        if (teamPos.team === 1) {
            this._team1[teamPos.index] = solider;
            this._team1Num++;
            team1Rows = Math.ceil(this._team1.length / FightConfig.rowUnitNum);
            if (this._team1Num === 1) {
                this._team1Pos = FightConfig.fireLineEnd + (team1Rows + team2Rows + team3Rows) * FightConfig.soliderSpace;
            }
        }
        if (teamPos.team === 2) {
            this._team2[teamPos.index] = solider;
            this._team2Num++;
            team2Rows = Math.ceil(this._team2.length / FightConfig.rowUnitNum);
            if (this._team2Num === 1) {
                this._team2Pos = FightConfig.fireLineEnd + (team2Rows + team3Rows) * FightConfig.soliderSpace;
            }
        }
        if (teamPos.team === 3) {
            this._team3[teamPos.index] = solider;
            this._team3Num++;
            team3Rows = Math.ceil(this._team3.length / FightConfig.rowUnitNum);
            if (this._team3Num === 1) {
                this._team3Pos = FightConfig.fireLineEnd + team3Rows * FightConfig.soliderSpace;
            }
        }
        this._team1Target = FightConfig.fireLineEnd + (team1Rows + team2Rows + team3Rows) * FightConfig.soliderSpace;
        this._team2Target = FightConfig.fireLineEnd + (team2Rows + team3Rows) * FightConfig.soliderSpace;
        this._team3Target = FightConfig.fireLineEnd + team3Rows * FightConfig.soliderSpace;

        const fireLinePos = FightConfig.fireLineEnd + (team1Rows + team2Rows + team3Rows) * FightConfig.soliderSpace;
        if (!FireLineMgr.Instance.targetPos) {
            FireLineMgr.Instance.show(fireLinePos);
        }
        FireLineMgr.Instance.targetPos = fireLinePos;

        const hpLisener = (attribute: AttributeBase, oldValue: number, newValue: number, data: { isCrit: boolean, stackCount: number, geSpec: GameplayEffectSpec }) => {
            const unit: UnitType = data.geSpec?.GetMapValueByName('unit');
            const pos = { ...solider.position };
            if (solider.team === 1) {
                pos.y += this._team1Pos;
            }
            if (solider.team === 2) {
                pos.y += this._team2Pos;
            }
            if (solider.team === 3) {
                pos.y += this._team3Pos;
            }
            if (oldValue > newValue) {
                FightEventMgr.Instance.Emit(`${FightEventList.SOLDIER_ATTACKED}-${unit.id}`, { self: solider, unit });
                FightEventMgr.Instance.Emit(`${FightEventList.SOLDIER_ATTACKED}`, { self: solider, unit });
            }
            Fighting.Instance.addText((oldValue - newValue).toString(), pos, data);
        }
        solider.asc.AttributeAggregators.get(GAttrLib.HP).base.RegisterPostCurrentValueChange(hpLisener);
        return solider;
    }

    private getTeamPos(soldierInfo: MonsterInfo): { team: number, pos: { x: number, y: number }, index: number } {
        let team = 0;
        let pos = { x: 0, y: 0 };
        let index = 0;
        let num = 0;
        const space = FightConfig.width / FightConfig.rowUnitNum;
        if (soldierInfo.posType === 1) {
            team = 1;
            while (num <= this._team1Num + 1) {
                index = Math.floor(num / 14) * 14 + FightConfig.rowUnitNum / 2 - 1 + ((num % 14) % 2 == 0 ? -1 : 1) * Math.ceil((num % 14) / 2);
                num++;
                if (!this._team1[index]) {
                    break;
                }
            }
        }
        if (soldierInfo.posType === 2) {
            team = 2;
            while (num <= this._team2Num + 1) {
                index = Math.floor(num / 14) * 14 + FightConfig.rowUnitNum / 2 - 1 + ((num % 14) % 2 == 0 ? -1 : 1) * Math.ceil((num % 14) / 2);
                num++;
                if (!this._team2[index]) {
                    break;
                }
            }
        }
        if (soldierInfo.posType === 3) {
            team = 3;
            while (num <= this._team3Num + 1) {
                index = Math.floor(num / 14) * 14 + FightConfig.rowUnitNum / 2 - 1 + ((num % 14) % 2 == 0 ? -1 : 1) * Math.ceil((num % 14) / 2);
                num++;
                if (!this._team3[index]) {
                    break;
                }
            }
        }
        pos = {
            x: -FightConfig.width / 2 + ((index % 14) + 0.5) * space,
            y: -Math.floor(index / 14) * FightConfig.soliderSpace,
        };
        return { team, pos, index };
    }

    public getAttackTarget(monster: UnitMonster) {
        let target = null;
        const monsterAttackRange = monster.asc.GetAttributeCurrentValue(GAttrLib.AttackRange);
        if (Math.abs(monster.position.y - FireLineMgr.Instance.targetPos) <= monsterAttackRange) {
            target = this.team1.filter(one => one && one.active).sort((a, b) => b.position.y !== a.position.y ? b.position.y - a.position.y : Math.abs(monster.position.x - a.position.x) - Math.abs(monster.position.x - b.position.x))[0];
            if (!target) {
                target = this.team2.filter(one => one && one.active).sort((a, b) => b.position.y !== a.position.y ? b.position.y - a.position.y : Math.abs(monster.position.x - a.position.x) - Math.abs(monster.position.x - b.position.x))[0];
            }
            if (!target) {
                target = this.team3.filter(one => one && one.active).sort((a, b) => b.position.y !== a.position.y ? b.position.y - a.position.y : Math.abs(monster.position.x - a.position.x) - Math.abs(monster.position.x - b.position.x))[0];
            }
        }
        return target;
    }

    public getCureTarget() {
        let target = this.team1.filter(one => one && one.active && one.asc.GetAttributeAttributeValue(GAttrLib.HP).MaxValue !== one.asc.GetAttributeCurrentValue(GAttrLib.HP)).sort((a, b) => a.asc.GetAttributeCurrentValue(GAttrLib.HP) - b.asc.GetAttributeCurrentValue(GAttrLib.HP))[0];
        if (!target) {
            target = this.team2.filter(one => one && one.active && one.asc.GetAttributeAttributeValue(GAttrLib.HP).MaxValue !== one.asc.GetAttributeCurrentValue(GAttrLib.HP)).sort((a, b) => a.asc.GetAttributeCurrentValue(GAttrLib.HP) - b.asc.GetAttributeCurrentValue(GAttrLib.HP))[0];
        }
        if (!target) {
            target = this.team3.filter(one => one && one.active && one.asc.GetAttributeAttributeValue(GAttrLib.HP).MaxValue !== one.asc.GetAttributeCurrentValue(GAttrLib.HP)).sort((a, b) => a.asc.GetAttributeCurrentValue(GAttrLib.HP) - b.asc.GetAttributeCurrentValue(GAttrLib.HP))[0];
        }
        return target;
    }

    public removeSoldier(soldier: UnitSoldier) {
        let index = this._team1.indexOf(soldier);
        if (index !== -1) {
            this._team1[index] = undefined;
            this._team1Num--;
            let topRowEmpty = this._team1.slice(0, FightConfig.rowUnitNum).findIndex(one => !!one) === -1;
            if (topRowEmpty) {
                this._team1.splice(0, FightConfig.rowUnitNum);
                this._team1.forEach(one => {
                    if (one) {
                        one.position = { x: one.position.x, y: one.position.y + FightConfig.soliderSpace };
                    }
                });
                this._team1Pos -= FightConfig.soliderSpace;
            }
        }
        index = this._team2.indexOf(soldier);
        if (index !== -1) {
            this._team2[index] = undefined;
            this._team2Num--;
            let topRowEmpty = this._team2.slice(0, FightConfig.rowUnitNum).findIndex(one => !!one) === -1;
            if (topRowEmpty) {
                this._team2.splice(0, FightConfig.rowUnitNum);
                this._team2.forEach(one => {
                    if (one) {
                        one.position = { x: one.position.x, y: one.position.y + FightConfig.soliderSpace };
                    }
                });
                this._team2Pos -= FightConfig.soliderSpace;
            }
        }
        index = this._team3.indexOf(soldier);
        if (index !== -1) {
            this._team3[index] = undefined;
            this._team3Num--;
            let topRowEmpty = this._team3.slice(0, FightConfig.rowUnitNum).findIndex(one => !!one) === -1;
            if (topRowEmpty) {
                this._team3.splice(0, FightConfig.rowUnitNum);
                this._team3.forEach(one => {
                    if (one) {
                        one.position = { x: one.position.x, y: one.position.y + FightConfig.soliderSpace };
                    }
                });
                this._team3Pos -= FightConfig.soliderSpace;
            }
        }
        this._deadSoldiers++;
        this._deathSoldierType.push(soldier.id);
        if (this._team1Num == 0 && this._team2Num == 0 && this._team3Num == 0) {
            FireLineMgr.Instance.hide();
        } else {
            let team1Rows = Math.ceil(this._team1.length / FightConfig.rowUnitNum);
            let team2Rows = Math.ceil(this._team2.length / FightConfig.rowUnitNum);
            let team3Rows = Math.ceil(this._team3.length / FightConfig.rowUnitNum);
            this._team1Target = FightConfig.fireLineEnd + (team1Rows + team2Rows + team3Rows) * FightConfig.soliderSpace;
            this._team2Target = FightConfig.fireLineEnd + (team2Rows + team3Rows) * FightConfig.soliderSpace;
            this._team3Target = FightConfig.fireLineEnd + team3Rows * FightConfig.soliderSpace;
            const fireLinePos = FightConfig.fireLineEnd + (team1Rows + team2Rows + team3Rows) * FightConfig.soliderSpace;
            FireLineMgr.Instance.targetPos = fireLinePos;
        }
    }

    destroy() {
        SolidierMgr._instance = null;
    }
}