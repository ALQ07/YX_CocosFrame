import { UnitType } from "../../FightUtils";
import { GAttrLib } from "../../GAS/GASGen/GAttrLib";
import { ConstantList } from "../../GAS/GASGen/GConstantLib";
import { GTagLib } from "../../GAS/GASGen/GTagLib";
import { CalculateResult, FormulaCalculateArg } from "../../GAS/Runtime/Effects/Modifier/GameplayEffectModifier";
import GameplayTagSet from "../../GAS/Runtime/Tags/GameplayTagSet";
import { Random } from "../Math";
import { BaseFormula } from "./BaseFormula";

// 枪械/技能伤害公式
export class GunDamageFormula extends BaseFormula {

    calculate(_arg: FormulaCalculateArg): CalculateResult {
        // TODO 技能升级伤害系数总和
        const skillUpgradeCoefficient = 0;

        // 属性伤害绝对值乘区
        let damage = this.owner.GetAttributeCurrentValue(GAttrLib.Attack) + this.attrSum(_arg.area[1]);

        // 属性伤害百分比乘区
        damage *= Math.max(0.1, 1 + this.attrSum(_arg.area[2]));

        // 枪械伤害百分比乘区 
        damage *= Math.max(0.1, 1 + this.attrSum(_arg.area[3]));

        // debuff乘区
        damage *= Math.max(0.1, 1 + this.attrSum(_arg.area[4], 1));

        // 全伤害乘区
        damage *= 1 + this.attrSum(_arg.area[5]);

        // 技能系数乘区
        damage *= Math.max(
            0.01,
            this.attrSum(_arg.area[6]) + skillUpgradeCoefficient
        );

        // 距离乘区
        if (_arg.area[7]) {
            const distance = Math.abs(this.owner.unit.position.y - this.target.unit.position.y);
            const distanceParam = ConstantList[49].Value3;
            const reversedDistanceParam = [...distanceParam]
            for (let i = 0; i < reversedDistanceParam.length; i++) {
                if (distance <= reversedDistanceParam[i][0]) {
                    damage *= this.owner.GetAttributeCurrentValue(_arg.area[7][i]);
                    break;
                }
            }
        }

        // tag检测增伤乘区
        if (_arg.area[8]) {
            const set = _arg.extra[8].map(one => GTagLib.TagMapById[one]);
            for (let [index, tag] of set.entries()) {
                if (this.target.HasTag(tag)) {
                    damage *= 1 + this.owner.GetAttributeCurrentValue(_arg.area[8][index]);
                }
            }
        }

        // 血量检测增益乘区
        if (_arg.area[9]) {
            const monsterHp = this.target.GetAttributeCurrentValue(GAttrLib.HP);
            const maxMonsterHp = this.target.GetAttributeAttributeValue(GAttrLib.HP).MaxValue;
            const wallHp = this.owner.GetAttributeCurrentValue(GAttrLib.WallHP);
            const maxWallHp = this.owner.GetAttributeAttributeValue(GAttrLib.WallHP).MaxValue;
            _arg.area[9].forEach((v, i) => {
                const deltaHp = _arg.extra[9][i * 3 + 2] ? maxWallHp * _arg.extra[9][i * 3 + 1] / 10000 : maxMonsterHp * _arg.extra[9][i * 3 + 1] / 10000;
                const testTargetHp = _arg.extra[9][i * 3 + 2] ? wallHp : monsterHp;
                if (_arg.extra[9][i * 3] ? testTargetHp < deltaHp : testTargetHp > deltaHp) {
                    damage *= 1 + this.attrSum([v]);
                }
            })
        }

        // 概率增伤乘区
        if (_arg.area[10] && Random.getUniform() < _arg.extra[10][0] / 10000) {
            damage *= 1 + this.attrSum(_arg.area[10]);
        }

        // 浮动百分比增减伤乘区
        if (_arg.area[11]) {
            const floatValue = Random.getUniformInt(this.owner.GetAttributeCurrentValue(_arg.area[11][0]), this.owner.GetAttributeCurrentValue(_arg.extra[11][0]))
            damage *= 1 + floatValue;
        }

        // 反弹增伤乘区
        if (_arg.area[12]) {
            const unit = this.spec.GetMapValueByName('unit') as UnitType;
            const reboundCount = unit.moveComponent.reboundCount;
            damage *= 1 + Math.min(this.owner.GetAttributeCurrentValue(_arg.area[12][0]) * reboundCount, this.owner.GetAttributeCurrentValue(_arg.area[12][1]));
        }

        // 特殊攻击放大乘区（堆叠次数）
        let stackCount: number = 0;
        if (_arg.area[999]) {
            const gameplayEffects = this.target.GameplayEffectContainer.GameplayEffects()
            for (const gameplayEffect of gameplayEffects) {
                if (gameplayEffect.Stacking.StackingCodeName == _arg.area[999][0].toString()) {
                    damage *= gameplayEffect.StackCount;
                    stackCount = gameplayEffect.StackCount;
                }
            }
        }

        // 暴击判断
        const gunExtraCrit = this.attrSum(_arg.area[3]) == 0 ? 0 : this.owner.GetAttributeCurrentValue(GAttrLib.GunCriticalStrikeRate);
        const KTHZExtraCrit = this.owner.GetAttributeCurrentValue(GAttrLib.BS_KTHZBJ);
        let isCrit = Random.getUniform() < this.owner.GetAttributeCurrentValue(GAttrLib.CriticalStrikeRate) + gunExtraCrit + KTHZExtraCrit;

        // 制导激光专属暴击乘区
        if (_arg.area[998] && this.attrSum(_arg.area[998]) != 0) {
            isCrit = true;
        }

        // 佩戴宝石效果：攻击满血怪物时必定造成暴击
        if (this.owner.HasTag(GTagLib.BuffState_Buff_HPMaxCriticalMax)) {
            if (this.target.GetAttributeCurrentValue(GAttrLib.HP) == this.target.GetAttributeAttributeValue(GAttrLib.HP).MaxValue) {
                isCrit = true;
            }
        }

        if (isCrit) {
            damage *= 1 + this.owner.GetAttributeCurrentValue(GAttrLib.CriticalDamage) + this.owner.GetAttributeCurrentValue(GAttrLib.GunCriticalDamage);
        }

        // 抗性修正(有概率无视抗性)
        if (_arg.area[99]) {
            if (_arg.extra[99][0]) {
                if (Random.getUniform() >= this.owner.GetAttributeCurrentValue(_arg.extra[99][0])) {
                    for (const resistance of _arg.area[99]) {
                        damage *= Math.max(0, 1 - this.target.GetAttributeCurrentValue(resistance));
                    }
                }
            } else {
                for (const resistance of _arg.area[99]) {
                    damage *= Math.max(0, 1 - this.target.GetAttributeCurrentValue(resistance));
                }
            }
        }

        // 最终伤害向上取整 
        damage = Math.ceil(damage);

        return { value: damage, isCrit, StackCount: stackCount };
    }
}
