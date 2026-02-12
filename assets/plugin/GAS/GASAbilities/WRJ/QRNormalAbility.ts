import { Random } from "../../../Fighting/Math";
import UnitBase from "../../../Fighting/UnitBase";
import UnitFactory from "../../../Fighting/UnitFactory";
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

export class QRNormalAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new QRNormalAbilitySpec(this, owner);
    }
}

class Shooter {
    private asc: AbilitySystemComponent;
    private unitId: number;
    private self: UnitBase;
    private singleTime: number = 0;
    private repeatTimer: number = 0;
    private totalTime: number = 0;

    constructor(asc: AbilitySystemComponent, unitId: number, self: UnitBase, singleTime: number, totalTime: number) {
        this.asc = asc;
        this.unitId = unitId;
        this.self = self;
        this.singleTime = singleTime;
        this.totalTime = totalTime;
    }

    shoot(dt: number): boolean {
        this.totalTime -= dt;
        this.repeatTimer -= dt;
        if (this.repeatTimer <= 0) {
            this.repeatTimer = this.repeatTimer + this.singleTime;
            const monsters = MonsterMgr.Instance.getAtckMostters({ unitId: this.unitId, num: 1 });
            const unitInfo = UnitLists[this.unitId];
            const size = { width: unitInfo.colliderParams[0], height: unitInfo.colliderParams[1] };
            const monsterPos = monsters[0] ? { x: monsters[0].position.x, y: monsters[0].position.y } : { x: this.self.position.x + Random.getUniformInt(-100, 100), y: this.self.position.y + Random.getUniformInt(-100, 100) };
            const position = { ...this.self.position };
            const angle = getAngle(position, monsterPos);
            const scale = 1 * (1 + this.asc.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams));
            const velocity = getSpeed(angle);
            let speed = unitInfo.moveParams[0] * (1 + this.asc.GetAttributeCurrentValue(GAttrLib.SpeedAdd));
            if (unitInfo.type) {
                speed = unitInfo.moveParams[0] * (1 + this.asc.GetAttributeCurrentValue(GAttrLib.FlySpeedAdd));
            }
            const params: UnitParams = {
                id: this.unitId,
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
            const bullet = UnitFactory.createBullet(this.asc, params);
        }
        return this.totalTime > 0;
    }
}

class QRNormalAbilitySpec extends AbilitySpec {
    private shooters: Shooter[] = [];
    protected AbilityTick(dt: number): void {
        this.shooters.forEach((shooter, index: number) => {
            if (!shooter.shoot(dt)) {
                this.shooters.splice(index, 1);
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
                this.shooters.push(new Shooter(this.Owner, unitId, self, 0.55, self.id === 13001 ? this.Owner.GetAttributeCurrentValue(GAttrLib.WRJCJ_OngoingCD) / 1000 : this.Owner.GetAttributeCurrentValue(GAttrLib.WRJCJ_ZKTime) / 1000));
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
    public ActivateAbility(): void {

    }
    public CancelAbility(): void {

    }
    public EndAbility(): void {
    }
}