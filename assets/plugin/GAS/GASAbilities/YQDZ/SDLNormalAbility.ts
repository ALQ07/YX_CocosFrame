import UnitBase from "../../../Fighting/UnitBase"
import UnitFactory from "../../../Fighting/UnitFactory"
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr"
import { getAngle, getDistance, getSpeed, UnitParams, UnitType } from "../../../FightUtils"
import { UnitLists } from "../../GASGen/GAbilityUnitLib"
import { GAttrLib } from "../../GASGen/GAttrLib"
import { GEffectLib } from "../../GASGen/GEffectLib"
import { TriggerGeList } from "../../GASGen/GTriggerGeLib"
import AbilitySpec from "../../Runtime/Ability/AbilitySpec"
import AbstractAbility from "../../Runtime/Ability/AbstractAbility"
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent"

export class SDLNormalAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new SDLNormalAbilitySpec(this, owner);
    }
}

class SDLNormalAbilitySpec extends AbilitySpec {
    private speed: number; // 变化速度

    protected AbilityTick(dt: number): void {
    }
    public ActivateAbility(): void {
    }

    // 制导能力
    private addFocuse(bullet: UnitBase): void {
        bullet.moveComponent.addMoveCallBack((dt: number) => {
            const height = (getDistance(bullet.position, bullet.targetPos) + 10);
            if ((height / bullet.size.height) > bullet.sizeScale.y) {
                bullet.sizeScale = {
                    x: bullet.sizeScale.x,
                    y: Math.min(bullet.size.height * bullet.sizeScale.y + this.speed * dt, height) / bullet.size.height
                }
            }
            if ((height / bullet.size.height) < bullet.sizeScale.y) {
                bullet.sizeScale = {
                    x: bullet.sizeScale.x,
                    y: Math.max(bullet.size.height * bullet.sizeScale.y + this.speed * dt, height) / bullet.size.height
                }
            }
        });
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
                if (!self.targetPos) return;
                this.speed = self.speed;
                const monsterPos = { ...self.targetPos };
                const position = self.position;
                const angle = getAngle(position, monsterPos);
                const scale = 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams));
                const unitInfo = UnitLists[unitId];
                const velocity = getSpeed(angle);
                const speed = unitInfo.moveParams[0];
                const size = { width: unitInfo.colliderParams[0], height: unitInfo.colliderParams[1] };
                const params: UnitParams = {
                    id: unitId,
                    name: unitInfo.desc,
                    position,
                    velocity,
                    speed,
                    size,
                    scale,
                    sizeScale: { x: 1, y: 0 },
                    rotation: angle,
                    targetPos: monsterPos,
                    penetrateCount: Number.MAX_SAFE_INTEGER,
                    reboundCount: Number.MAX_SAFE_INTEGER,
                }
                const period = Number.MAX_SAFE_INTEGER;
                const duration = 1;
                const bullet = UnitFactory.createBullet(this.Owner, params, { duration, period, delate: 0 });
                this.addFocuse(bullet);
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

    public CancelAbility(): void {

    }
    public EndAbility(): void {
    }
}