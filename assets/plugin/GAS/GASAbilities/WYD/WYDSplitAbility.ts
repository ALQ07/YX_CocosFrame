import { Random } from "../../../Fighting/Math";
import UnitFactory from "../../../Fighting/UnitFactory";
import UnitMonster from "../../../Fighting/Units/UnitMonster";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { getAngle, getSpeed, rotatePointAround, UnitParams, UnitType } from "../../../FightUtils";
import { UnitLists } from "../../GASGen/GAbilityUnitLib";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class WYDSplitAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new WYDSplitAbilitySpec(this, owner);
    }

}

class WYDSplitAbilitySpec extends AbilitySpec {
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
                // WYD爆炸产生花火
                const monsters = MonsterMgr.Instance.getAtckMostters({ unitId, num: 2, filters: [target] });
                const num = this.Owner.GetAttributeCurrentValue(GAttrLib.WYD_SplitCount);
                const unitInfo = UnitLists[unitId];
                const size = { width: unitInfo.colliderParams[0], height: unitInfo.colliderParams[1] };
                if (num < 3 && this.Ability.Name == 'GunAfterHitSplitAbility') {
                    for (let i = 0; i < num; i++) {
                        const monster = monsters[i] ? monsters[i] : monsters[0];
                        const monsterPos = monster ? monster.position : { x: self.position.x + Random.getUniformInt(1, 10), y: self.position.y + Random.getUniformInt(1, 10) };
                        const angle = getAngle(self.position, monsterPos);
                        let position = { x: self.position.x, y: self.position.y };
                        position = rotatePointAround(self.position, position, angle * (Math.PI / 180));
                        const scale = 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams));
                        const velocity = getSpeed(angle);
                        const speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.FlySpeedAdd));
                        const params: UnitParams = {
                            id: unitId,
                            name: unitInfo.desc,
                            position,
                            velocity,
                            speed,
                            size,
                            scale,
                            rotation: angle,
                            parentTarget: target,
                        }
                        const splitBullet = UnitFactory.createBullet(this.Owner, params);
                    }
                }
                if (num >= 3) {
                    for (let i = 0; i < num; i++) {
                        let monsterPos = monsters[0].position;
                        let offset = (i % 2 === 0 ? -1 : 1) * Math.ceil(i / 2) * 90 / num;
                        let angle = getAngle(self.position, monsterPos) + offset;
                        let position = { x: self.position.x, y: self.position.y };
                        position = rotatePointAround(self.position, position, angle * (Math.PI / 180));
                        const scale = 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams));
                        const velocity = getSpeed(angle);
                        const speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.FlySpeedAdd));
                        const params: UnitParams = {
                            id: unitId,
                            name: unitInfo.desc,
                            position,
                            velocity,
                            speed,
                            size,
                            scale,
                            rotation: angle,
                            parentTarget: target,
                        }
                        const splitBullet = UnitFactory.createBullet(this.Owner, params);
                    }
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

    public CancelAbility(): void {

    }

    public EndAbility(): void {

    }

}