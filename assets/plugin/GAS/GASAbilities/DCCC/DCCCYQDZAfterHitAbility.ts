import Fighting from "../../../Fighting/Fighting";
import UnitFactory from "../../../Fighting/UnitFactory";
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

export class DCCCYQDZAfterHitAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new DCCCYQDZAfterHitAbilitySpec(this, owner);
    }
}

class DCCCYQDZAfterHitAbilitySpec extends AbilitySpec {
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
                // 跃迁电子
                const monsters = MonsterMgr.Instance.getAtckMostters({ unitId, num: 1, filters: [target as UnitMonster], skipRange: true });
                const monster = monsters[0];
                const targetPos = { x: monster.position.x, y: monster.position.y };
                let position = target.position;
                const angle = getAngle(position, targetPos);
                const scale = 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams));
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
                    target: monster,
                    targetPos,
                    penetrateCount: Number.MAX_SAFE_INTEGER,
                    reboundCount: Number.MAX_SAFE_INTEGER,
                }
                const bullet = UnitFactory.createBullet(this.Owner, params, null, false);
                bullet.oldTargets.push(monster);
                this.addRebound(bullet);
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

    // 添加命中能力
    private addHit(bullet: UnitType): void {
        MonsterMgr.Instance.monsterList.forEach(monster => {
            if (ColliderMgr.Instance.isColliding(bullet.colliderComponent.collider, monster.colliderComponent.collider)) {
                bullet.colliderComponent.onTriggerEnter(monster);
                // monster.colliderComponent.onTriggerEnter(bullet);
            }
        });
    }

    // 添加弹射能力
    private addRebound(bullet: UnitType): void {
        const unitId = this.Ability.CumsomParams[0][0];
        const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
        let reboundCount = this.Owner.GetAttributeCurrentValue(GAttrLib.BS_DCCC3);
        bullet.moveComponent.addMoveCallBack((td: number) => {
            if (reboundCount <= 0) {
                bullet.destory();
                return;
            }
            if (bullet.active && bullet.targetPos) {
                const distance = getDistance(bullet.position, bullet.targetPos);
                if (distance < td * bullet.speed) {
                    bullet.position = bullet.targetPos;
                    this.addHit(bullet);
                    const monsters = MonsterMgr.Instance.getAtckMostters({
                        unitId,
                        num: 1,
                        filters: bullet.oldTargets,
                        targetArea: {
                            targetPos: { ...bullet.position },
                            r: triggerGeData.unitParams[0],
                        },
                        skipRange: true
                    });
                    const monster = monsters[0];
                    bullet.targetPos = null;
                    if (monster) {
                        bullet.target = monster;
                        bullet.oldTargets.push(monster);
                        bullet.targetPos = { ...monster.position };
                    }
                    if (bullet.targetPos) {
                        Fighting.Instance.fightUI?.playHitAudio(bullet);
                        const angle = getAngle(bullet.position, bullet.targetPos);
                        bullet.velocity = getSpeed(angle);
                        reboundCount -= 1;
                        if (reboundCount > 0) {
                            FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_TARGETPOS}-${bullet.id}`, { self: bullet, target: null });
                        }
                    } else {
                        reboundCount -= 1;
                        bullet.destory();
                    }
                }
            }
        });
    }

    public CancelAbility(): void {

    }

    public EndAbility(): void {

    }
}