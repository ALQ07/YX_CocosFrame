import { FightPlayerMgr } from "../FightMgr/FightPlayerMgr/FightPlayerMgr";
import { getDistance } from "../FightUtils";
import { UnitLists } from "../GAS/GASGen/GAbilityUnitLib";
import { GAttrLib } from "../GAS/GASGen/GAttrLib";
import { GTagLib } from "../GAS/GASGen/GTagLib";
import AbilitySpec from "../GAS/Runtime/Ability/AbilitySpec";
import { Random } from "./Math";
import UnitBullet from "./Units/UnitBullet";
import UnitMonster from "./Units/UnitMonster";
import UnitPlayer from "./Units/UnitPlayer";
import UnitSoldier from "./Units/UnitSoldier";

export class TriggerOptions {
    private options: { type: number, values: number[], result: boolean }[] = [];
    private extras: number[] = [];

    constructor(options: number[][]) {
        this.options = options.map(option => {
            this.extras.push(0);
            return {
                type: option[0],
                values: option.slice(1),
                result: true,
            }
        });
    }

    public reset() {
        this.extras.fill(0);
    }
    public test(msgdata: any, abilityspec: AbilitySpec) {
        if (this.options.length == 0) return true;
        let optionUnit = null;
        let tempExtras = [...this.extras];
        let result = true;
        for (let [index, option] of this.options.entries()) {
            if (option.type == 1) {
                optionUnit = option.values[0] == 0 ? msgdata.self : msgdata.target;
                const tags = option.values.slice(2).map(one => GTagLib.TagMapById[one]);
                if (option.values[1]) {
                    this.options[index].result = optionUnit.asc.GameplayTagAggregator.HasAnyTags(tags);
                    result = result && this.options[index].result;
                } else {
                    this.options[index].result = !optionUnit.asc.GameplayTagAggregator.HasAnyTags(tags);
                    result = result && this.options[index].result;
                }
            }
            if (option.type == 2) {
                const centerPos = { x: msgdata.self.position.x, y: msgdata.self.position.y + (msgdata.self._boxType == 1 ? UnitLists[msgdata.self.id].colliderParams[1] / 2 : 0) }
                const monsterCenterPos = { x: msgdata.target.position.x, y: msgdata.target.position.y + msgdata.target.size.height / 2 }
                this.options[index].result = getDistance(centerPos, monsterCenterPos) >= option.values[0] && getDistance(centerPos, monsterCenterPos) <= option.values[1];
                result = result && this.options[index].result;
            }
            if (option.type == 3) {
                optionUnit = option.values[0] == 0 ? msgdata.self : msgdata.target;
                const part = Random.getUniform();
                let option_part = option.values[2] / 10000;
                if (option.values[1]) {
                    try {
                        option_part = optionUnit.asc.GetAttributeCurrentValue(option.values[2]);
                    } catch (error) {
                        option_part = 0;
                    }
                }
                this.options[index].result = part <= option_part;
                result = result && this.options[index].result;
            }
            if (option.type == 4) {
                result = result && option.values[0] <= msgdata.self.attackCount && option.values[1] >= msgdata.self.attackCount;
                if (msgdata.self.attackCount >= option.values[1] && option.values[2]) {
                    msgdata.self.attackCount = 0;
                }
            }
            if (option.type == 5) {
                optionUnit = option.values[0] == 0 ? msgdata.self : msgdata.target;
                if (option.values[1]) {
                    this.options[index].result = abilityspec.Owner == optionUnit?.asc;
                    result = result && this.options[index].result;
                }
            }
            if (option.type == 6) {
                optionUnit = option.values[0] == 0 ? msgdata.self : msgdata.target;
                const hpAttr = optionUnit instanceof UnitPlayer ? GAttrLib.WallHP : GAttrLib.HP;
                const hp = Math.max(optionUnit.asc.GetAttributeCurrentValue(hpAttr) / optionUnit.asc.GetAttributeAttributeValue(hpAttr).MaxValue, 0);
                if (option.values[3] && optionUnit.bloudCriticalCount > 0) {
                    this.options[index].result = false;
                } else {
                    this.options[index].result = hp >= option.values[1] / 10000 && hp <= option.values[2] / 10000;
                    if (this.options[index].result) optionUnit.bloudCriticalCount++;
                }
                result = result && this.options[index].result;
            }
            // 防线血量变化
            if (option.type == 7) {
                const change = msgdata.self.asc.GetAttributeAttributeValue(GAttrLib.WallHP).MaxValue * option.values[1] / 10000;
                // 降低
                if (option.values[0] == 0) {
                    tempExtras[index] += msgdata.extra;
                    this.options[index].result = tempExtras[index] <= -change;
                    result = result && this.options[index].result;
                    if (this.options[index].result) {
                        tempExtras[index] += change;
                    }
                }
                // 增加
                else {
                    tempExtras[index] += msgdata.extra;
                    this.options[index].result = tempExtras[index] >= change;
                    result = result && this.options[index].result;
                    if (this.options[index].result) {
                        tempExtras[index] -= change;
                    }
                }
            }
            // 防线免疫次数变化
            if (option.type == 8) {
                const change = msgdata.self.asc.GetAttributeCurrentValue(GAttrLib.WallImmunityTimes) * option.values[1];
                // 降低
                if (option.values[0] == 0) {
                    tempExtras[index] += msgdata.extra;
                    this.options[index].result = tempExtras[index] <= -change;
                    result = result && this.options[index].result;
                    if (this.options[index].result) {
                        tempExtras[index] += change;
                    }
                }
                // 增加
                else {
                    tempExtras[index] += msgdata.extra;
                    this.options[index].result = tempExtras[index] >= change;
                    result = result && this.options[index].result;
                    if (this.options[index].result) {
                        tempExtras[index] -= change;
                    }
                }
            }
            // 同次释放的序号
            if (option.type == 9) {
                if (option.values[0] == 1) {
                    this.options[index].result = msgdata.self.groupIndex[0] === msgdata.self.groupIndex[1];
                    result = result && this.options[index].result;
                } else {
                    this.options[index].result = msgdata.self.groupIndex[0] === 1
                    result = result && this.options[index].result;
                }
            }
            // 非指定单位
            if (option.type == 10) {
                optionUnit = option.values[0] == 0 ? msgdata.self : msgdata.target;
                const ids = option.values.slice(1);
                this.options[index].result = !ids.includes(optionUnit.id);
                result = result && this.options[index].result;
            }
            // 技能累计释放次数
            if (option.type == 11) {
                const isTargetSkill = msgdata.extra.skillId === option.values[0];
                if (isTargetSkill) {
                    tempExtras[index]++;
                }
                this.options[index].result = isTargetSkill && tempExtras[index] === option.values[1];
                result = result && this.options[index].result;
                if (isTargetSkill && tempExtras[index] === option.values[1]) {
                    tempExtras[index] = 0;
                }
            }
            // 指定技能ID
            if (option.type == 12) {
                this.options[index].result = option.values.some(one => one == msgdata.extra.skillId);
                result = result && this.options[index].result;
            }
            // 波次范围
            if (option.type == 13) {
                this.options[index].result = msgdata.extra.wave >= option.values[0] && msgdata.extra.wave <= option.values[1];
                result = result && this.options[index].result;
            }
            // 怪物移动距离
            if (option.type == 14) {
                tempExtras[index] += msgdata.extra.move;
                this.options[index].result = tempExtras[index] >= option.values[0];
                result = result && this.options[index].result;
                if (this.options[index].result && option.values[1] == 1) {
                    tempExtras[index] = 0;
                }
            }
            // 怪物攻击对象
            if (option.type == 15) {
                let compare: boolean;
                switch (option.values[0]) {
                    case 0: compare = msgdata.target instanceof UnitPlayer && FightPlayerMgr.Instance.player1.asc.GetAttributeCurrentValue(GAttrLib.WallImmunityTimes) <= 0; break;
                    case 1: compare = msgdata.target instanceof UnitSoldier; break;
                    case 2: compare = msgdata.target instanceof UnitPlayer && FightPlayerMgr.Instance.player1.asc.GetAttributeCurrentValue(GAttrLib.WallImmunityTimes) > 0; break;
                    case 3: compare = msgdata.target instanceof UnitMonster; break;
                }
                this.options[index].result = compare;
                result = result && this.options[index].result;
            }
            // 防线免疫次数范围
            if (option.type == 16) {
                const times = FightPlayerMgr.Instance.player1.asc.GetAttributeCurrentValue(GAttrLib.WallImmunityTimes);
                this.options[index].result = times >= option.values[0] && times <= option.values[1];
                result = result && this.options[index].result;
            }
            // 攻击怪物的对象
            if (option.type == 17) {
                const target = msgdata.self;
                let compare: boolean;
                switch (option.values[0]) {
                    case 0: compare = target instanceof UnitBullet && ![30001, 30002].includes(target.id); break; //玩家
                    case 1: compare = target instanceof UnitSoldier || [30001, 30002].includes(target.id); break; //小兵
                }
                this.options[index].result = compare;
            }
        };
        tempExtras.forEach((extra, index1) => {
            let curResult = true;
            this.options.forEach((option, index2) => {
                if (!option.result && index1 != index2) return curResult = false;
            });
            if (curResult) {
                this.extras[index1] = extra;
            }
        })
        return result;
    }
}