import UnitFactory from "../../../Fighting/UnitFactory"
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr"
import { getSpeed, UnitParams, UnitType } from "../../../FightUtils"
import { UnitLists } from "../../GASGen/GAbilityUnitLib"
import { GAttrLib } from "../../GASGen/GAttrLib"
import { GEffectLib } from "../../GASGen/GEffectLib"
import { GTagLib } from "../../GASGen/GTagLib"
import { TriggerGeList } from "../../GASGen/GTriggerGeLib"
import AbilitySpec from "../../Runtime/Ability/AbilitySpec"
import AbstractAbility from "../../Runtime/Ability/AbstractAbility"
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent"

export class RYDSplitAfterDeadAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new RYDSplitAfterDeadAbilitySpec(this, owner);
    }
}

class RYDSplitAfterDeadAbilitySpec extends AbilitySpec {
    protected AbilityTick(dt: number): void {

    }

    public OnEnableAbility(): void {
        // 前置监听
        const unitId = this.Ability.CumsomParams[0][0];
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
                // if (!target.asc.HasTag(GTagLib.BuffState_DeBuff_Ranshao)) return;
                for (let i = 0; i < 4; i++) {
                    let scale = 1 + this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[0]);
                    scale = scale * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams));
                    const position = { x: target.position.x, y: target.position.y };
                    const angle = 90 * i;
                    const unitInfo = UnitLists[unitId];
                    const velocity = getSpeed(angle);
                    let speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.SpeedAdd));
                    if (unitInfo.type) {
                        speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.FlySpeedAdd));
                    }
                    const size = { width: unitInfo.colliderParams[0], height: unitInfo.colliderParams[1] };
                    const params: UnitParams = {
                        id: unitId,
                        name: unitInfo.desc,
                        position,
                        velocity,
                        speed,
                        size,
                        scale,
                        rotation: angle,
                    }
                    const bullet = UnitFactory.createBullet(this.Owner, params, { duration: Number.MAX_SAFE_INTEGER, period: Number.MAX_SAFE_INTEGER, delate: 0 });
                }
            }, this);
        });

        // 后续监听
        triggerGeData.data.forEach(arg => {
            FightEventMgr.Instance.Listen([`${arg.trigger}-${unitId}`], (key, msgdata: any) => {
                const self: UnitType = msgdata.self;
                const target: UnitType = msgdata.target;
                if (arg.options && !arg.options.test(msgdata, this)) return;
                this.Owner.ApplyGameplayEffectTo(arg.params[0] ? target.asc : this.Owner, GEffectLib.GameplayEffectMap[arg.geId].SharedInstance, undefined, { unit: self });
            }, this);
        });
    }
    public ActivateAbility(): void {
    }
    public CancelAbility(): void {

    }
    public EndAbility(): void {
    }
}