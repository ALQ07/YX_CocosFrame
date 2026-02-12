import { SolidierMgr } from "../../../FightMgr/SoldierMgr/SoldierMgr";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";
// 燃命复活
export class SoldierComeBackAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new SoldierComeBackAbilitySpec(this, owner);
    }
}

class SoldierComeBackAbilitySpec extends AbilitySpec {
    protected AbilityTick(dt: number): void {
        // 复活次数
        let num = this.Owner.GetAttributeCurrentValue(GAttrLib.Soldier_FuHuo_num);
        // 需要复活的小兵
        const soldiers = SolidierMgr.Instance.deathSoldierType;
        if (num > 0) {
            const count = Math.min(10, soldiers.length);
            for (let i = 0; i < count; i++) {
                const v = soldiers.pop();
                if (v) {
                    SolidierMgr.Instance.addSoldier(this.Owner.unit.id, v);
                }
            }
            SolidierMgr.Instance.deathSoldierType = soldiers;
            this.Owner.ApplyGameplayEffectToSelf(GEffectLib.ShiBing_FuHuo_Cost.SharedInstance);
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