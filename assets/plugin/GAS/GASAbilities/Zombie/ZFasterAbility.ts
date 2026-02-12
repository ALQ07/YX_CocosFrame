import { GEffectLib } from "../../GASGen/GEffectLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

// 近战怪物攻击
export class ZFasterAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new ZFasterAbilitySpec(this, owner);
    }
}

class ZFasterAbilitySpec extends AbilitySpec {
    private moveLenght: number = 0; // 移动距离
    private fasted: boolean = false;

    protected AbilityTick(dt: number): void {
        const params = this.Ability.CumsomParams[0];
        this.moveLenght += this.Owner.unit.speed * dt;
        if (!this.fasted && this.moveLenght >= params[0]) {
            this.fasted = true;
            this.Owner.ApplyGameplayEffectToSelf(GEffectLib.GameplayEffectMap[params[1]].SharedInstance);
        }
    }

    public OnEnableAbility(): void {

    }

    public ActivateAbility(): void {
    }

    public CancelAbility(): void {
    }

    public EndAbility(): void {
    }
}
