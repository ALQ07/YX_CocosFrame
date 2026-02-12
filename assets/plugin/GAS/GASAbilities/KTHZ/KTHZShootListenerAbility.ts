import FightConfig from "../../../Fighting/FightConfig";
import Fighting from "../../../Fighting/Fighting";
import { Random } from "../../../Fighting/Math";
import UnitBase from "../../../Fighting/UnitBase";
import UnitFactory from "../../../Fighting/UnitFactory";
import UnitBullet from "../../../Fighting/Units/UnitBullet";
import UnitMonster from "../../../Fighting/Units/UnitMonster";
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { FightPlayerMgr } from "../../../FightMgr/FightPlayerMgr/FightPlayerMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { getDistance, getSpeed, UnitParams, UnitType } from "../../../FightUtils";
import { UnitLists } from "../../GASGen/GAbilityUnitLib";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class KTHZShootListenerAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new KTHZShootListenerAbilitySpec(this, owner);
    }
}

class KTHZShootListenerAbilitySpec extends AbilitySpec {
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
                const target: UnitMonster = msgdata.target;
                if (target && target instanceof UnitMonster) return;
                if (!triggerGeData.forceOptions[index].test(msgdata, this)) return;
                const num = this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[0]);
                const monsters = MonsterMgr.Instance.getAtckMostters({ unitId, num, filters: [target] });
                const monster = monsters[Random.getUniformInt(0, monsters.length - 1)];
                const monsterPos = { x: monster.position.x, y: monster.position.y };
                const angle = 0;
                let position = { x: monsterPos.x, y: FightPlayerMgr.Instance.getCoreByPlayerId(this.Owner.unit.id).position.y };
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
                    targetPos: { x: monsterPos.x, y: FightConfig.height / 2 },
                    penetrateCount: Number.MAX_SAFE_INTEGER,
                    reboundCount: Number.MAX_SAFE_INTEGER,
                }
                const plane = UnitFactory.createBullet(this.Owner, params, { duration: Number.MAX_SAFE_INTEGER, period: 0.1, delate: 0 }, false);
                this.addMove(plane);
            }, this);
        });

        //后续监听
        triggerGeData.data.forEach(arg => {
            FightEventMgr.Instance.Listen([`${arg.trigger}-${unitId}`], (key, msgdata: any) => {
                const self: UnitType = msgdata.self;
                const target: UnitType = msgdata.target;
                if (self && self instanceof UnitBullet) return;
                if (target && target instanceof UnitMonster) return;
                if (!arg.options.test(msgdata, this)) return;
                this.Owner.ApplyGameplayEffectTo(arg.params[0] ? target.asc : this.Owner, GEffectLib.GameplayEffectMap[arg.geId].SharedInstance, undefined, { unit: self });
            }, this);
        });

    }

    // 飞机移动能力
    addMove(bullet: UnitBase) {
        bullet.moveComponent.addMoveCallBack((dt: number) => {
            const speed = bullet.speed;
            if (bullet.targetPos && getDistance(bullet.position, bullet.targetPos) <= dt * speed) {
                Fighting.Instance.fightUI?.playHitAudio(bullet);
                FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_TARGETPOS}-${bullet.id}`, { self: bullet, target: bullet.target });
                bullet.targetPos = null;
                bullet.destory();
            }
        })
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