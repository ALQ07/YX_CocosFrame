import FightConfig from "../../../Fighting/FightConfig";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { UnitType } from "../../../FightUtils";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class TeleportAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new TeleportAbilitySpec(this, owner);
    }
}

class TeleportAbilitySpec extends AbilitySpec {
    protected AbilityTick(dt: number): void {
    }

    public ActivateAbility(): void {

    }

    public OnEnableAbility(): void {
        const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
        triggerGeData.forceTrigger.forEach((trigger, index) => {
            const triggerList = [];
            if (triggerGeData.forceTarget.length > 0) {
                triggerGeData.forceTarget.forEach(target => {
                    triggerList.push(`${trigger}-${target}`);
                });
            } else {
                triggerList.push(trigger);
            }
            FightEventMgr.Instance.Listen(triggerList, (key, msgdata: any) => {
                const self: UnitType = msgdata.self;
                const target: UnitType = msgdata.target;
                if (!triggerGeData.forceOptions[index].test(msgdata, this)) return;
                let distance = triggerGeData.unitParams[1] ? this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[2]) : triggerGeData.unitParams[2];
                const angle = triggerGeData.unitParams[0];
                let newX = target.position.x;
                let newY = target.position.y;
                switch (angle) {
                    case 1: newY -= distance; break;
                    case 2: newY += distance; break;
                    case 3: newX -= distance; break;
                    case 4: newX += distance; break;
                }
                if (newY >= FightConfig.height / 2) newY = FightConfig.height / 2 - target.size.height;
                target.position = {
                    x: newX,
                    y: newY
                }
            }, this);
        });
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
