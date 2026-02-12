import UnitFactory from "../../../Fighting/UnitFactory"
import UnitBullet from "../../../Fighting/Units/UnitBullet"
import { ColliderMgr } from "../../../FightMgr/ColliderMgr/ColliderMgr"
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList"
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr"
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr"
import { getSpeed, UnitParams, UnitType } from "../../../FightUtils"
import { UnitLists } from "../../GASGen/GAbilityUnitLib"
import { GEffectLib } from "../../GASGen/GEffectLib"
import { TriggerGeList } from "../../GASGen/GTriggerGeLib"
import AbilitySpec from "../../Runtime/Ability/AbilitySpec"
import AbstractAbility from "../../Runtime/Ability/AbstractAbility"
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent"

export class GNSXEndAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new GNSXEndAbilitySpec(this, owner);
    }
}

class GNSXEndAbilitySpec extends AbilitySpec {
    private shootEnd = false;
    private count: number = 0;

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
                if (!triggerGeData.forceOptions[index].test(msgdata, this)) return;
                const unitId = this.Ability.CumsomParams[0][0];
                const position = self.position;
                const angle = self.rotation;
                const scale = self.scale;
                const unitInfo = UnitLists[unitId];
                const velocity = getSpeed(angle);
                const speed = unitInfo.moveParams[0];
                const size = { width: 0, height: 0 };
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
                const bullet = UnitFactory.createBullet(this.Owner, params, { duration: triggerGeData.unitParams[0] / 1000, period: triggerGeData.unitParams[1] ? triggerGeData.unitParams[1] / 1000 : Number.MAX_SAFE_INTEGER, delate: 0 }, false);
                // this.boom(bullet);
                this.transition(bullet);
            });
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
            const self: UnitBullet = msgdata.self;
            const target: UnitType = msgdata.target;
            if (self.asc !== this.Owner) return;
            MonsterMgr.Instance.monsterList.forEach(monster => {
                if (ColliderMgr.Instance.isColliding(self.colliderComponent.collider, monster.colliderComponent.collider)) {
                    self.colliderComponent.onTriggerEnter(monster);
                }
            });
        }, this);
    }

    transition(bullet: UnitBullet) {
        const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
        const unitId = this.Ability.CumsomParams[0][0];
        const unitInfo = UnitLists[unitId];
        let timer = 0;
        let time = triggerGeData.unitParams[2] / 1000;
        bullet.moveComponent.addMoveCallBack((dt: number) => {
            if (timer >= time) return;
            timer += dt;
            bullet.size = { width: timer / time * unitInfo.colliderParams[0], height: timer / time * unitInfo.colliderParams[1] }
        })
    }

    // // 爆炸效果
    // private boom(boom: UnitType) {
    //     MonsterMgr.Instance.monsterList.forEach(monster => {
    //         if (ColliderMgr.Instance.isColliding(boom.colliderComponent.collider, monster.colliderComponent.collider)) {
    //             boom.colliderComponent.onTriggerEnter(monster);
    //             monster.colliderComponent.onTriggerEnter(boom);
    //         }
    //     });
    // }
    public ActivateAbility(): void {
    }
    public CancelAbility(): void {

    }
    public EndAbility(): void {
    }
}