import FightConfig from "../../../Fighting/FightConfig";
import { Trigfill } from "../../../Fighting/Math";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { SolidierMgr } from "../../../FightMgr/SoldierMgr/SoldierMgr";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { GTagLib } from "../../GASGen/GTagLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class SoldierAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new SoldierAbilitySpec(this, owner);
    }
}

class SoldierAbilitySpec extends AbilitySpec {
    protected AbilityTick(dt: number): void {
        const soldierEmpty = SolidierMgr.Instance.isEmpty();
        let has = false;
        // 牧师
        let num = this.Owner.GetAttributeCurrentValue(GAttrLib.MuShi_Num1);
        if (num > 0) {
            has = true;
            for (let i = 0; i < num; i++) {
                SolidierMgr.Instance.addSoldier(this.Owner.unit.id, 1010003);
                if (this.Owner.HasTag(GTagLib.Mushi_Buff)) {
                    const soliders = [...SolidierMgr.Instance.team1, ...SolidierMgr.Instance.team2, ...SolidierMgr.Instance.team3];
                    soliders.forEach(solider => {
                        if (solider) {
                            // solider.asc.ApplyGameplayEffectToSelf(GEffectLib.MuShi_Skill3.SharedInstance);
                        }
                    })
                }
            }
            this.Owner.ApplyGameplayEffectToSelf(GEffectLib.MuShi_Cost.SharedInstance);

        }
        // 弓箭手
        num = this.Owner.GetAttributeCurrentValue(GAttrLib.GongJianShou_Num1);
        if (num > 0) {
            has = true;
            for (let i = 0; i < num; i++) {
                SolidierMgr.Instance.addSoldier(this.Owner.unit.id, 1010002);
            }
            this.Owner.ApplyGameplayEffectToSelf(GEffectLib.GongJianShou_Cost.SharedInstance);
        }
        // 法师
        num = this.Owner.GetAttributeCurrentValue(GAttrLib.FaShi_Num1);
        if (num > 0) {
            has = true;
            for (let i = 0; i < num; i++) {
                SolidierMgr.Instance.addSoldier(this.Owner.unit.id, 1010004);
            }
            this.Owner.ApplyGameplayEffectToSelf(GEffectLib.FaShi_Cost.SharedInstance);
        }
        // 剑兵
        num = this.Owner.GetAttributeCurrentValue(GAttrLib.JianShi_Num1);
        if (num > 0) {
            has = true;
            for (let i = 0; i < num; i++) {
                SolidierMgr.Instance.addSoldier(this.Owner.unit.id, 1010001);
            }
            this.Owner.ApplyGameplayEffectToSelf(GEffectLib.JianShi_Cost.SharedInstance);
        }
        // 有小兵被召唤后
        if (has && soldierEmpty) {
            MonsterMgr.Instance.monsterList.forEach((monster) => {
                if (monster.position.y < FightConfig.fireLineEnd + FightConfig.soliderSpace) {
                    const angel = 0;
                    monster.backLength = FightConfig.fireLineEnd + FightConfig.soliderSpace - monster.position.y + 100;
                    let speed = Math.max(FightConfig.backVelocity, monster.backLength / FightConfig.maxBackTime);
                    monster.backVelocity = {
                        x: -speed * Trigfill.sin(angel * Math.PI / 180),
                        y: speed * Trigfill.cos(angel * Math.PI / 180)
                    }
                }
            });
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