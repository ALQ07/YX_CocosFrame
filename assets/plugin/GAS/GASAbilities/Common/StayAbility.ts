import UnitFactory from "../../../Fighting/UnitFactory";
import { ColliderMgr } from "../../../FightMgr/ColliderMgr/ColliderMgr";
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { getSpeed, UnitParams, UnitType } from "../../../FightUtils";
import { UnitLists } from "../../GASGen/GAbilityUnitLib";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class StayAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new StayAbilitySpec(this, owner);
    }
}

class StayAbilitySpec extends AbilitySpec {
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
                const target: UnitType = msgdata.target;
                if (!triggerGeData.forceOptions[index].test(msgdata, this)) return;
                let scale = 1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams);
                scale += triggerGeData.unitParams[0] ? this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[0]) : 0;
                const unitInfo = UnitLists[unitId];
                const angle = 0;
                const position = this.Ability.CumsomParams[0][4] ? { ...self.position } : { ...target.position, y: target.position.y - 10 };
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
                    penetrateCount: Number.MAX_SAFE_INTEGER,
                    reboundCount: Number.MAX_SAFE_INTEGER,
                }
                const duration = this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[1]) / 1000;
                const period = triggerGeData.unitParams[2] / 1000;
                const delate = triggerGeData.unitParams[3] / 1000;
                const area = UnitFactory.createBullet(this.Owner, params, { duration, period, delate }, false);
            }, this);
        });

        // 后续监听
        triggerGeData.data.forEach(arg => {
            FightEventMgr.Instance.Listen([`${arg.trigger}-${unitId}`], (key, msgdata: any) => {
                const self: UnitType = msgdata.self;
                const target: UnitType = msgdata.target;
                if (arg.options && !arg.options.test(msgdata, this)) return;
                this.Owner.ApplyGameplayEffectTo(arg.params[0] ? target.asc : this.Owner, GEffectLib.GameplayEffectMap[arg.geId].SharedInstance, undefined, self ? { unit: self } : undefined);
            }, this);
        });

        FightEventMgr.Instance.Listen([`${FightEventList.TRIGGER_PERIOD}-${unitId}`], (key, msgdata: any) => {
            const self: UnitType = msgdata.self;
            const target: UnitType = msgdata.target;
            MonsterMgr.Instance.monsterList.forEach(monster => {
                if (ColliderMgr.Instance.isColliding(self.colliderComponent.collider, monster.colliderComponent.collider)) {
                    self.colliderComponent.onTriggerEnter(monster);
                }
            });
        }, this);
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