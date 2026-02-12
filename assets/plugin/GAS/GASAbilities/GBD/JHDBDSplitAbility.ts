import UnitFactory from "../../../Fighting/UnitFactory";
import UnitMonster from "../../../Fighting/Units/UnitMonster";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { getAngle, getSpeed, UnitParams, UnitType } from "../../../FightUtils";
import { UnitLists } from "../../GASGen/GAbilityUnitLib";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { ConstantList } from "../../GASGen/GConstantLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class JHDBDSplitAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new JHDBDSplitAbilitySpec(this, owner);
    }
}

class Shooter {
    private asc: AbilitySystemComponent;
    private unitId: number;
    private target: UnitMonster;
    private singleTime: number = 0;
    private repeatTimer: number = 0;
    private repeatTimes: number = 0;
    constructor(asc: AbilitySystemComponent, unitId: number, target: UnitMonster, singleTime: number) {
        this.asc = asc;
        this.unitId = unitId;
        this.target = target;
        this.singleTime = singleTime;
    }

    shoot(dt: number): boolean {
        const repeatShootCount = this.asc.GetAttributeCurrentValue(GAttrLib.GBD_RepeatCount);
        const monsters = MonsterMgr.Instance.getAtckMostters({ unitId: this.unitId, num: 1, filters: [this.target] });
        if (monsters.length === 0) return;
        this.repeatTimer -= dt;
        if (this.repeatTimer <= 0 && this.repeatTimes < repeatShootCount) {
            this.repeatTimer = this.repeatTimer + this.singleTime;
            this.repeatTimes++;
            const ballisticCount = this.asc.GetAttributeCurrentValue(GAttrLib.GBD_GunShootCount);
            for (let j = 0; j < ballisticCount; j++) {
                const offset = (j % 2 === 0 ? -1 : 1) * Math.ceil(j / 2) * 10;
                const pos = { x: monsters[0].position.x + offset, y: monsters[0].position.y };
                const angle = getAngle(this.target.position, pos) + offset;
                const scale = 1 * (1 + this.asc.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams));
                const unitInfo = UnitLists[this.unitId];
                const velocity = getSpeed(angle);
                let speed = unitInfo.moveParams[0] * (1 + this.asc.GetAttributeCurrentValue(GAttrLib.SpeedAdd) + this.asc.GetAttributeCurrentValue(GAttrLib.GBD_FlySpeed_addp));
                if (unitInfo.type) {
                    speed = unitInfo.moveParams[0] * (1 + this.asc.GetAttributeCurrentValue(GAttrLib.FlySpeedAdd) + this.asc.GetAttributeCurrentValue(GAttrLib.GBD_FlySpeed_addp));
                }
                const size = { width: unitInfo.colliderParams[0], height: unitInfo.colliderParams[1] };
                const params: UnitParams = {
                    id: this.unitId,
                    name: unitInfo.desc,
                    position: this.target.position,
                    velocity,
                    speed,
                    size,
                    scale,
                    rotation: angle,
                    penetrateCount: this.asc.GetAttributeCurrentValue(GAttrLib.Penetration) + this.asc.GetAttributeCurrentValue(GAttrLib.GBD_Penetration),
                    parentTarget: this.target,
                }
                const bullet = UnitFactory.createBullet(this.asc, params);
            }
        }
        return this.repeatTimes < repeatShootCount;
    }
}

class JHDBDSplitAbilitySpec extends AbilitySpec {
    private shooters: Shooter[] = [];
    protected AbilityTick(dt: number): void {
        this.shooters.forEach((shooter, index: number) => {
            if (!shooter.shoot(dt)) {
                this.shooters.splice(index, 1);
            }
        });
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
                this.shooters.push(new Shooter(this.Owner, unitId, target, ConstantList[53].Value2));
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