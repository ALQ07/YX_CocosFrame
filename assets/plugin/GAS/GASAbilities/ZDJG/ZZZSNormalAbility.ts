import UnitFactory from "../../../Fighting/UnitFactory"
import UnitMonster from "../../../Fighting/Units/UnitMonster"
import { ColliderMgr } from "../../../FightMgr/ColliderMgr/ColliderMgr"
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList"
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr"
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr"
import { getAngle, getDistance, getSpeed, UnitParams, UnitType } from "../../../FightUtils"
import { UnitLists } from "../../GASGen/GAbilityUnitLib"
import { GAttrLib } from "../../GASGen/GAttrLib"
import { GEffectLib } from "../../GASGen/GEffectLib"
import { TriggerGeList } from "../../GASGen/GTriggerGeLib"
import AbilitySpec from "../../Runtime/Ability/AbilitySpec"
import AbstractAbility from "../../Runtime/Ability/AbstractAbility"
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent"

export class ZZZSNormalAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new ZZZSNormalAbilitySpec(this, owner);
    }
}

class ZZZSNormalAbilitySpec extends AbilitySpec {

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
                const unitId = this.Ability.CumsomParams[0][0];
                const ballisticCount = this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[1]);
                const monsters = MonsterMgr.Instance.getAtckMostters({
                    unitId,
                    num: ballisticCount,
                    filters: [target],
                    targetArea: {
                        targetPos: target.position,
                        r: triggerGeData.unitParams[0]
                    }
                });
                if (monsters.length === 0) return;
                for (let i = 0; i < ballisticCount; i++) {
                    const monster = monsters[i];
                    const monsterPos = { x: monster.position.x, y: monster.position.y };
                    const position = target.position;
                    const angle = getAngle(position, monsterPos);
                    const scale = 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams));
                    const unitInfo = UnitLists[unitId];
                    const velocity = getSpeed(angle);
                    const speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.SpeedAdd));
                    const height = getDistance(position, monsterPos) + 10;
                    const size = { width: unitInfo.colliderParams[0], height: unitInfo.colliderParams[1] * height };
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
                    const period = Number.MAX_SAFE_INTEGER;
                    const duration = 0.1;
                    const bullet = UnitFactory.createBullet(this.Owner, params, { duration, period, delate: 0 });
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