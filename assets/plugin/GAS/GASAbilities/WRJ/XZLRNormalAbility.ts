import UnitFactory from "../../../Fighting/UnitFactory"
import UnitMonster from "../../../Fighting/Units/UnitMonster"
import { ColliderMgr } from "../../../FightMgr/ColliderMgr/ColliderMgr"
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList"
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr"
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr"
import { getAngle, getSpeed, UnitParams, UnitType } from "../../../FightUtils"
import { UnitLists } from "../../GASGen/GAbilityUnitLib"
import { GAttrLib } from "../../GASGen/GAttrLib"
import { GEffectLib } from "../../GASGen/GEffectLib"
import { TriggerGeList } from "../../GASGen/GTriggerGeLib"
import AbilitySpec from "../../Runtime/Ability/AbilitySpec"
import AbstractAbility from "../../Runtime/Ability/AbstractAbility"
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent"

export class XZLRNormalAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new XZLRNormalAbilitySpec(this, owner);
    }
}

class XZLRNormalAbilitySpec extends AbilitySpec {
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
                const target: UnitMonster = msgdata.target;
                if (!triggerGeData.forceOptions[index].test(msgdata, this)) return;
                const ballisticCount = this.Owner.GetAttributeCurrentValue(GAttrLib.WRJCJ_LRNum);
                const monsters = MonsterMgr.Instance.getAtckMostters({ unitId, num: ballisticCount, filters: [target] });
                for (let i = 0; i < ballisticCount; i++) {
                    const unitInfo = UnitLists[unitId];
                    const size = { width: unitInfo.colliderParams[0], height: unitInfo.colliderParams[1] };
                    const monsterPos = monsters[i] ? { x: monsters[i].position.x, y: monsters[i].position.y } : { x: monsters[i].position.x + size.width / 2, y: monsters[i].position.y + size.height / 2 };
                    const position = { ...self.position };
                    const angle = getAngle(position, monsterPos);
                    const scale = 1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams);
                    const velocity = getSpeed(angle);
                    let speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.SpeedAdd) + this.Owner.GetAttributeCurrentValue(GAttrLib.WRJCJ_MoveSpeed_addp));
                    if (unitInfo.type) {
                        speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.FlySpeedAdd) + this.Owner.GetAttributeCurrentValue(GAttrLib.WRJCJ_MoveSpeed_addp));
                    }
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
                        reboundCount: 999,
                    }
                    const duration = this.Owner.GetAttributeCurrentValue(GAttrLib.WRJCJ_LRTime) / 1000;
                    const period = this.Owner.GetAttributeCurrentValue(GAttrLib.WRJCJ_DamageInterval) / 1000;
                    const bullet = UnitFactory.createBullet(this.Owner, params, { duration, period, delate: 0 }, false);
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
    public ActivateAbility(): void {

    }
    public CancelAbility(): void {

    }
    public EndAbility(): void {
    }
}