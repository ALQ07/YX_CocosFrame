import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { UnitType } from "../../../FightUtils";
import { GTagLib } from "../../GASGen/GTagLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";


export class CDReductionAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new CDReductionAbilitySpec(this, owner);
    }
}

class CDReductionAbilitySpec extends AbilitySpec {
    private delayTimer: number = 0;
    private shouldExecute: boolean = false;
    private curTarget: UnitType = null;

    protected AbilityTick(dt: number): void {
        const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
        if (this.shouldExecute) {
            this.delayTimer += dt;
            if (this.delayTimer >= (triggerGeData.unitParams[3] || 0) / 1000) {
                this.execute();
                this.delayTimer = 0;
                this.shouldExecute = false;
            }
        }
    }

    public ActivateAbility(): void {

    }

    public execute() {
        const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
        const CDTags = Array.from({ length: 14 }, (_, i) => 60001 + i);
        let Tags = (triggerGeData.unitParams[2] ? [triggerGeData.unitParams[2]] : CDTags).map(id => GTagLib.TagMapById[id]);
        const valueType = triggerGeData.unitParams[1];
        const value = valueType ? this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[0]) : triggerGeData.unitParams[0];
        const gameplayEffects = this.curTarget.asc.GameplayEffectContainer.GameplayEffects();
        const abilities = this.curTarget.asc.AbilityContainer.AbilitySpecs();
        Tags.forEach(tag => {
            // if (!this.Owner.HasTag(tag)) return;
            const geSpec = gameplayEffects.filter(e => e.GameplayEffect.TagContainer.GrantedTags.hasTag(tag));
            if (geSpec.length > 0) {
                geSpec.forEach(ge => {
                    for (let [key, abilitySpec] of abilities.entries()) {
                        if (abilitySpec.Ability?.Cooldown?.Description == ge.GameplayEffect.Description) {
                            if (triggerGeData.unitParams[4]) {
                                if (!abilitySpec.triggerByCDReduce) {
                                    abilitySpec.triggerByCDReduce = true;
                                    ge.SetDuration(valueType ? ge.RemainingTime * (1 - value) : ge.RemainingTime - value / 1000);
                                } else {
                                    abilitySpec.triggerByCDReduce = false;
                                }
                            } else {
                                ge.SetDuration(valueType ? ge.RemainingTime * (1 - value) : ge.RemainingTime - value / 1000);
                            }
                            return;
                        }
                    }
                    ge.SetDuration(valueType ? ge.RemainingTime * (1 - value) : ge.RemainingTime - value / 1000);
                })
            }
        })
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
                triggerGeData.data.forEach(arg => {
                    this.shouldExecute = true;
                    this.delayTimer = 0;
                    this.curTarget = arg.params[0] ? target : this.Owner.unit;
                });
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