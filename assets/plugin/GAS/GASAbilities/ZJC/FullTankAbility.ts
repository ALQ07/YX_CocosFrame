import FightConfig from "../../../Fighting/FightConfig"
import UnitFactory from "../../../Fighting/UnitFactory"
import { ColliderMgr } from "../../../FightMgr/ColliderMgr/ColliderMgr"
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList"
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr"
import { FightPlayerMgr } from "../../../FightMgr/FightPlayerMgr/FightPlayerMgr"
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr"
import { getSpeed, UnitParams, UnitType } from "../../../FightUtils"
import { UnitLists } from "../../GASGen/GAbilityUnitLib"
import { GAttrLib } from "../../GASGen/GAttrLib"
import { GEffectLib } from "../../GASGen/GEffectLib"
import { TriggerGeList } from "../../GASGen/GTriggerGeLib"
import AbilitySpec from "../../Runtime/Ability/AbilitySpec"
import AbstractAbility from "../../Runtime/Ability/AbstractAbility"
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent"

export class FullTankAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new FullTankAbilitySpec(this, owner);
    }
}

class FullTankAbilitySpec extends AbilitySpec {
    private singleTime: number = this.Owner.GetAttributeCurrentValue(GAttrLib.ZJC_RepeatCountSpeed) / 1000;
    private repeatTimer: number = 0;
    private repeatTimes: number = 0;
    private direction: number = -1;
    private isUsed: boolean = false;

    protected AbilityTick(dt: number): void {
        this.shoot(dt);
    }

    private reSetCooldownTime = () => {
        this.Ability.CooldownTime = this.Owner.GetAttributeCurrentValue(GAttrLib.ZJC_CD) / 1000 * (1 - this.Owner.GetAttributeCurrentValue(GAttrLib.SkillCD_addp));
    }

    skillUse() {
        this.isUsed = true;
        const unitId = this.Ability.CumsomParams[0][0];
        const unitInfo = UnitLists[unitId];
        FightEventMgr.Instance.Emit(FightEventList.TRIGGER_SKILL_USE, { self: this.Owner.unit, target: null, extra: { skillId: unitInfo.skillId } });
    }

    // 发射装甲车
    shoot(dt: number) {
        const unitId = this.Ability.CumsomParams[0][0];
        const repeatZJCCount = 7;
        const monsters = MonsterMgr.Instance.getAtckMostters({ unitId, num: repeatZJCCount, asc: this.Owner });
        if (monsters.length === 0) return;
        if (!this.Ability.CumsomParams[0][3]) {
            if (this.repeatTimes === 0) {
                this.DoCost();
                this.DoCooldown();
            }
        }
        if (!this.isUsed) {
            this.skillUse();
        }
        const unitInfo = UnitLists[unitId];
        if (this.repeatTimer <= 0 && this.repeatTimes < repeatZJCCount) {
            this.repeatTimer = this.repeatTimer + this.singleTime;
            this.repeatTimes++;
            let tankPosition = { x: 0, y: 0 };
            if (this.repeatTimes % 2 === 0) {
                tankPosition.x = 0;
            } else {
                tankPosition.x = this.direction * FightConfig.width / 2 - this.direction * unitInfo.colliderParams[0] / 2;
                this.direction = this.direction * -1;
            }
            const angle = 0;
            let position = { x: tankPosition.x, y: FightPlayerMgr.Instance.getCoreByPlayerId(this.Owner.unit.id).position.y };
            const scale = 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams));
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
                penetrateCount: Number.MAX_SAFE_INTEGER,
                reboundCount: Number.MAX_SAFE_INTEGER,
            }
            const car = UnitFactory.createBullet(this.Owner, params, { duration: Number.MAX_SAFE_INTEGER, period: 0.1, delate: 0 }, false);
        } else {
            this.repeatTimer -= dt;
        }
        if (this.repeatTimes === repeatZJCCount) {
            if (this.Ability.CumsomParams[0][3]) {
                this.DoCost();
                this.DoCooldown();
            }
            this.TryCancelAbility();
            this.repeatTimes = 0;
            this.repeatTimes = 0;
            this.isUsed = false;
        }
    }

    public OnEnableAbility(): void {
        this.Owner.AttributeAggregators.get(GAttrLib.ZJC_CD).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
        this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
        // 后续监听
        const unitId = this.Ability.CumsomParams[0][0];
        const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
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
            let count = 0;
            MonsterMgr.Instance.monsterList.forEach(monster => {
                if (ColliderMgr.Instance.isColliding(self.colliderComponent.collider, monster.colliderComponent.collider)) {
                    self.colliderComponent.onTriggerEnter(monster);
                    count += 1;
                }
            });
            if (count === 0) {
                self.speedScale = 1;
            }
            if (count === 1) {
                self.speedScale = 0.9;
            }
            if (count === 2) {
                self.speedScale = 0.8;
            }
            if (count >= 3) {
                self.speedScale = 0.7;
            }
        }, this);
    }
    public ActivateAbility(): void {
        this.reSetCooldownTime();
    }
    public CancelAbility(): void {

    }
    public EndAbility(): void {
        this.Owner.AttributeAggregators.get(GAttrLib.ZJC_CD).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
        this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    }
}