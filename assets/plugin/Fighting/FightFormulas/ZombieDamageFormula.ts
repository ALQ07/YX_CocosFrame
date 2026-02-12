import { FightPlayerMgr } from "../../FightMgr/FightPlayerMgr/FightPlayerMgr";
import { SolidierMgr } from "../../FightMgr/SoldierMgr/SoldierMgr";
import { UnitType } from "../../FightUtils";
import { GAttrLib } from "../../GAS/GASGen/GAttrLib";
import { ConstantList } from "../../GAS/GASGen/GConstantLib";
import { GTagLib } from "../../GAS/GASGen/GTagLib";
import { CalculateResult, FormulaCalculateArg } from "../../GAS/Runtime/Effects/Modifier/GameplayEffectModifier";
import GameplayTagSet from "../../GAS/Runtime/Tags/GameplayTagSet";
import Fighting from "../Fighting";
import { Random } from "../Math";
import { BaseFormula } from "./BaseFormula";

// 僵尸伤害公式
export class ZombieDamageFormula extends BaseFormula {

    calculate(_arg: FormulaCalculateArg): CalculateResult {
        const playerAsc = FightPlayerMgr.Instance.getPlayerAscByPlayerId(Fighting.Instance.playerId);

        // 属性伤害绝对值乘区
        let damage = this.owner.GetAttributeCurrentValue(_arg.area[1][0]) - this.target.GetAttributeCurrentValue(_arg.area[1][1]);
        const jianShangPoints = playerAsc.GetAttributeCurrentValue(_arg.area[1][2]);
        if (jianShangPoints > 0) {
            let MuShiNum = 0;
            const soldiers = [...SolidierMgr.Instance.team1, ...SolidierMgr.Instance.team2, ...SolidierMgr.Instance.team3];
            for (let i of soldiers) {
                if (i && i.id == 1010003) {
                    MuShiNum++;
                }
            }
            damage -= jianShangPoints * MuShiNum;
        }

        // 无暴击
        let isCrit = false;

        // 最终伤害向上取整 
        damage = Math.ceil(damage);

        return { value: damage, isCrit };
    }
}