import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class EmptyAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new EmptyAbilitySpec(this, owner);
    }
}

class EmptyAbilitySpec extends AbilitySpec {
    public OnEnableAbility(): void {

    }
    protected AbilityTick(dt: number): void {
    }
    public ActivateAbility(): void {
    }

    public CancelAbility(): void {
    }

    public EndAbility(): void {
    }
}