import { Random, Trigfill } from "../../../Fighting/Math"
import UnitBullet from "../../../Fighting/Units/UnitBullet"
import MoveComponent from "../../../Fighting/UnitComponents/MoveComponent"
import UnitMonster from "../../../Fighting/Units/UnitMonster"
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr"
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr"
import { UnitType } from "../../../FightUtils"
import { UnitLists } from "../../GASGen/GAbilityUnitLib"
import { GEffectLib } from "../../GASGen/GEffectLib"
import { TriggerGeList } from "../../GASGen/GTriggerGeLib"
import AbilitySpec from "../../Runtime/Ability/AbilitySpec"
import AbstractAbility from "../../Runtime/Ability/AbstractAbility"
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent"

export class ZDeflectBulletAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new ZDeflectBulletAbilitySpec(this, owner);
    }
}

class ZDeflectBulletAbilitySpec extends AbilitySpec {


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
                const bullet: UnitBullet = msgdata.self;
                const zombie: UnitMonster = msgdata.target;
                if (triggerGeData.forceOptions[index] && !triggerGeData.forceOptions[index].test(msgdata, this)) return;
                if (bullet && UnitLists[bullet.id].type) {
                    // 偏移方向
                    const currentSpeed = Math.sqrt(Math.pow(bullet.velocity.x, 2) + Math.pow(bullet.velocity.y, 2));
                    const originalAngle = Trigfill.atan2(bullet.velocity.y, bullet.velocity.x);
                    const angleOffset = Random.getUniformInt(-45, 45) * Math.PI / 180;
                    const newAngle = originalAngle + angleOffset;

                    bullet.velocity = {
                        x: Trigfill.cos(newAngle) * currentSpeed,
                        y: Trigfill.sin(newAngle) * currentSpeed
                    };
                    bullet.rotation = (newAngle - Math.PI / 2) * 180 / Math.PI;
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
