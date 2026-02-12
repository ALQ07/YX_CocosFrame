import { FightPlayerMgr } from "../../FightMgr/FightPlayerMgr/FightPlayerMgr";
import { UnitType } from "../../FightUtils";
import { GAttrLib } from "../../GAS/GASGen/GAttrLib";
import { ConstantList } from "../../GAS/GASGen/GConstantLib";
import { GTagLib } from "../../GAS/GASGen/GTagLib";
import { CalculateResult, FormulaCalculateArg } from "../../GAS/Runtime/Effects/Modifier/GameplayEffectModifier";
import GameplayTagSet from "../../GAS/Runtime/Tags/GameplayTagSet";
import Fighting from "../Fighting";
import { Random } from "../Math";
import { BaseFormula } from "./BaseFormula";

// 小兵伤害公式
export class SoldierDamageFormula extends BaseFormula {

    calculate(_arg: FormulaCalculateArg): CalculateResult {
        const playerAsc = FightPlayerMgr.Instance.getPlayerAscByPlayerId(Fighting.Instance.playerId);

        // 属性伤害绝对值乘区
        let damage = this.owner.GetAttributeCurrentValue(_arg.area[1][0]);

        // 属性百分比乘区
        if (_arg.area[3]) {
            damage *= Math.max(0.1, (1 + this.attrSum(_arg.area[3])));
        }

        // 暴击判断
        let isCrit = false;
        if (_arg.area[2]) {
            isCrit = Random.getUniform() < this.owner.GetAttributeCurrentValue(_arg.area[2][0]);
            if (isCrit) {
                damage *= 1 + this.owner.GetAttributeCurrentValue(GAttrLib.UnitCriticalDamage);
            }
        }

        // 致死射击(25倍伤害)
        if (_arg.area[4]) {
            if (Random.getUniform() < this.owner.GetAttributeCurrentValue(GAttrLib.GongJianShou_GaiLv)) {
                damage *= this.owner.GetAttributeCurrentValue(GAttrLib.GongJianShou_BeiLv);
            }
        }

        // 最终伤害向上取整 
        damage = Math.ceil(damage);

        return { value: damage, isCrit };
    }
}