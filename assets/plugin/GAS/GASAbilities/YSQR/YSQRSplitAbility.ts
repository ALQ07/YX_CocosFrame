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

export class YSQRSplitAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new YSQRSplitAbilitySpec(this, owner);
    }
}

class YSQRSplitAbilitySpec extends AbilitySpec {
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
                let position = self.position;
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
                    parentTarget: target,
                    penetrateCount: this.Owner.GetAttributeCurrentValue(GAttrLib.Penetration) + this.Owner.GetAttributeCurrentValue(GAttrLib.YSQR_Penetration),
                    reboundCount: Number.MAX_SAFE_INTEGER,
                }
                const bullet = UnitFactory.createBullet(this.Owner, params);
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