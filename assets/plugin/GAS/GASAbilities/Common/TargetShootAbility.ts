import { Random } from "../../../Fighting/Math";
import UnitFactory from "../../../Fighting/UnitFactory";
import UnitMonster from "../../../Fighting/Units/UnitMonster";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { getAngle, getSpeed, UnitParams, UnitType } from "../../../FightUtils";
import { UnitLists } from "../../GASGen/GAbilityUnitLib";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class TargetShootAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new TargetShootAbilitySpec(this, owner);
    }
}

class TargetShootAbilitySpec extends AbilitySpec {
    protected AbilityTick(dt: number): void {
    }
    public ActivateAbility(): void {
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
                const target: UnitMonster = msgdata.target;
                if (!triggerGeData.forceOptions[index].test(msgdata, this)) return;
                const num = triggerGeData.unitParams[1];
                const monsters = MonsterMgr.Instance.getAtckMostters({ unitId, num, filters: [target] });
                for (let i = 0; i < num; i++) {
                    const monster = monsters[i];
                    const position = this.Ability.CumsomParams[0][4] ? { ...self.position } : { ...target.position };
                    const pos = monster ? monster.position : { x: position.x + Random.getUniformInt(-10, 10), y: position.y + Random.getUniformInt(0, 10) };
                    const angle = getAngle(position, pos);
                    let scale = 1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams);
                    scale += triggerGeData.unitParams[0] ? this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[0]) : 0;
                    const unitInfo = UnitLists[unitId];
                    const velocity = getSpeed(angle);
                    let speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.SpeedAdd));
                    if (unitInfo.type) {
                        speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.FlySpeedAdd));
                    }
                    const size = { width: unitInfo.colliderParams[0], height: unitInfo.colliderParams[1] };
                    const penetrateCount = triggerGeData.unitParams[2] ? this.Owner.GetAttributeCurrentValue(GAttrLib.Penetration) + this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[2]) : 0;
                    const reboundCount = triggerGeData.unitParams[3] ? this.Owner.GetAttributeCurrentValue(GAttrLib.ReBound) + this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[3]) : 0;
                    const params: UnitParams = {
                        id: unitId,
                        name: unitInfo.desc,
                        position,
                        velocity,
                        speed,
                        size,
                        scale,
                        rotation: angle,
                        penetrateCount,
                        reboundCount,
                        parentTarget: target,
                    }
                    const bullet = UnitFactory.createBullet(this.Owner, params);
                }
            }, this);
        });

        //后续监听
        triggerGeData.data.forEach(arg => {
            FightEventMgr.Instance.Listen([`${arg.trigger}-${unitId}`], (key, msgdata: any) => {
                const self: UnitType = msgdata.self;
                const target: UnitType = msgdata.target;
                if (arg.options && !arg.options.test(msgdata, this)) return;
                this.Owner.ApplyGameplayEffectTo(arg.params[0] ? target.asc : this.Owner, GEffectLib.GameplayEffectMap[arg.geId].SharedInstance, undefined, { unit: self });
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