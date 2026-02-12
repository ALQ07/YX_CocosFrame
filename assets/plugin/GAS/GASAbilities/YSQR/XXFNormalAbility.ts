import UnitFactory from "../../../Fighting/UnitFactory";
import UnitBullet from "../../../Fighting/Units/UnitBullet";
import UnitMonster from "../../../Fighting/Units/UnitMonster";
import { ColliderMgr } from "../../../FightMgr/ColliderMgr/ColliderMgr";
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { getAngle, getDistance, getSpeed, UnitParams, UnitType } from "../../../FightUtils";
import { UnitLists } from "../../GASGen/GAbilityUnitLib";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class XXFNormalAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new XXFNormalAbilitySpec(this, owner);
    }
}

class XXFNormalAbilitySpec extends AbilitySpec {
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
                const monsters = MonsterMgr.Instance.getAtckMostters({ unitId, num: 1, filters: [target] });
                if (monsters.length === 0) return;
                const monster = monsters[0];
                const targetPos = { ...monster.position };
                let position = { ...target.position };
                const angle = getAngle(position, targetPos);
                const scale = 1 + this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[0]) + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams);
                const unitInfo = UnitLists[unitId];
                const velocity = getSpeed(angle);
                const speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.SpeedAdd));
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
                    target: monster,
                    targetPos,
                    penetrateCount: Number.MAX_SAFE_INTEGER,
                    reboundCount: Number.MAX_SAFE_INTEGER,
                }
                const duration = this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[1]) / 1000;
                const period = triggerGeData.unitParams[2] / 1000;
                const delate = triggerGeData.unitParams[3] / 1000;
                const bullet = UnitFactory.createBullet(this.Owner, params, { duration, period, delate }, false);
                this.addMove(bullet);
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

    // 旋风的移动路径
    private addMove(cyclone: UnitBullet) {
        const unitId = this.Ability.CumsomParams[0][0];
        const unitInfo = UnitLists[unitId];
        const speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.SpeedAdd));
        let target: UnitMonster = null;
        cyclone.moveComponent.addMoveCallBack((dt: number) => {
            if (!target) {
                const monsters = MonsterMgr.Instance.getAtckMostters({
                    unitId,
                    num: 1,
                    filters: [target],
                    targetArea: {
                        targetPos: { ...cyclone.position },
                        r: 2000,
                    }
                });
                target = monsters[0];
            }
            const rotation = getAngle(cyclone.position, target.position);
            cyclone.velocity = getSpeed(rotation);
            if (getDistance(cyclone.position, target.position) <= dt * speed) {
                target = null;
            }
        })
    }

    public CancelAbility(): void {
    }

    public EndAbility(): void {
    }

}