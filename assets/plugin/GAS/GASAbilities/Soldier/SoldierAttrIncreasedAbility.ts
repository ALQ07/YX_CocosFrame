import Fighting from "../../../Fighting/Fighting";
import { FightPlayerMgr } from "../../../FightMgr/FightPlayerMgr/FightPlayerMgr";
import { SolidierMgr } from "../../../FightMgr/SoldierMgr/SoldierMgr";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class SoldierAttrIncreasedAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new SoldierAttrIncreasedAbilitySpec(this, owner);
    }
}

class SoldierAttrIncreasedAbilitySpec extends AbilitySpec {
    protected AbilityTick(dt: number): void {
        const playerAsc = FightPlayerMgr.Instance.getFightPlayerById(Fighting.Instance.playerId);
        const soliders = [...SolidierMgr.Instance.team1, ...SolidierMgr.Instance.team2, ...SolidierMgr.Instance.team3];
        // 恢复全体小兵生命值
        let num = this.Owner.GetAttributeCurrentValue(GAttrLib.Soldier_increase_HP_num);
        if (num > 0) {
            soliders.forEach(solider => {
                if (solider) {
                    // Fighting.Instance?.fightUI.playBuffAnimate(solider);
                    Fighting.Instance?.fightUI.addState('HXUp', { x: solider.position.x, y: solider.teamPos });
                    solider.asc.ApplyGameplayEffectToSelf(GEffectLib.TY_QTHF_JS.SharedInstance);
                }
            })
            this.Owner.ApplyGameplayEffectToSelf(GEffectLib.ShiBing_AddHP_Cost.SharedInstance);
        }

        // 提升全体小兵攻速
        num = this.Owner.GetAttributeCurrentValue(GAttrLib.Soldier_increase_GS_num);
        if (num > 0) {
            soliders.forEach(solider => {
                if (solider) {
                    // Fighting.Instance?.fightUI.playBuffAnimate(solider);
                    Fighting.Instance?.fightUI.addState('GSUp', { x: solider.position.x, y: solider.teamPos });
                    solider.asc.ApplyGameplayEffectToSelf(GEffectLib.ShiBing_AtkSpeed_JS.SharedInstance);
                    // solider.asc.GetAttributeAttributeValue(GAttrLib.AttackSpeed).CurrentValue = 1000 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.GongJianShou_ATKSpeed))
                }
            })
            this.Owner.ApplyGameplayEffectToSelf(GEffectLib.ShiBing_AtkSpeed_Cost.SharedInstance);
        }

        // 提升全体小兵攻击力
        num = this.Owner.GetAttributeCurrentValue(GAttrLib.Soldier_increase_GJL_num);
        if (num > 0) {
            soliders.forEach(solider => {
                if (solider) {
                    // Fighting.Instance?.fightUI.playBuffAnimate(solider);
                    Fighting.Instance?.fightUI.addState('GJUp', { x: solider.position.x, y: solider.teamPos });
                    solider.asc.ApplyGameplayEffectToSelf(GEffectLib.ShiBing_Atk_JS.SharedInstance);
                }
            })
            this.Owner.ApplyGameplayEffectToSelf(GEffectLib.ShiBing_Atk_Cost.SharedInstance);
        }

        // 提升全体小兵最大生命值
        num = this.Owner.GetAttributeCurrentValue(GAttrLib.Soldier_increase_MaxHp_num);
        if (num > 0) {
            soliders.forEach(solider => {
                if (solider) {
                    let skillId = 0;
                    let hpAdd = 0;
                    if (solider.id === 1010001) {
                        skillId = 21001;
                        hpAdd = 15000;
                    }
                    if (solider.id === 1010002) {
                        skillId = 22001;
                        hpAdd = 15100;
                    }
                    if (solider.id === 1010003) {
                        skillId = 23001;
                        hpAdd = 15200;
                    }
                    if (solider.id === 1010004) {
                        skillId = 24001;
                        hpAdd = 15300;
                    }
                    const value = playerAsc.allAttrs.soldierAttrs[skillId][GAttrLib.HP];
                    // Fighting.Instance?.fightUI.playBuffAnimate(solider);
                    Fighting.Instance?.fightUI.addState('XLUp', { x: solider.position.x, y: solider.teamPos });
                    solider.asc.ApplyGameplayEffectToSelf(GEffectLib.ShiBing_HP_JS.SharedInstance);
                    let curHp = solider.asc.GetAttributeAttributeValue(GAttrLib.HP).CurrentValue;
                    let maxHp = solider.asc.GetAttributeAttributeValue(GAttrLib.HP).MaxValue;
                    let deltaHp = value * this.Owner.GetAttributeCurrentValue(hpAdd);
                    maxHp = value + deltaHp;
                    solider.asc.GetAttributeAttributeValue(GAttrLib.HP).SetMaxValue(maxHp);
                    solider.asc.AttributeAggregators.get(GAttrLib.HP).base.SetBaseValue(curHp + deltaHp);
                }
            })
            this.Owner.ApplyGameplayEffectToSelf(GEffectLib.ShiBing_HP_Cost.SharedInstance);
        }
    }

    public ActivateAbility(): void {
    }

    public OnEnableAbility(): void {
    }

    public CancelAbility(): void {
        this.onDisable();
    }

    public EndAbility(): void {
        this.onDisable();
    }

    onDisable() {
    }
}