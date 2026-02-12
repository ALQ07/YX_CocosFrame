import UnitFactory from "../../../Fighting/UnitFactory";
import UnitBullet from "../../../Fighting/Units/UnitBullet";
import UnitMonster from "../../../Fighting/Units/UnitMonster";
import { ColliderMgr } from "../../../FightMgr/ColliderMgr/ColliderMgr";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { getSpeed, rotatePointAround, UnitParams, UnitType } from "../../../FightUtils";
import { UnitLists } from "../../GASGen/GAbilityUnitLib";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { ConstantList } from "../../GASGen/GConstantLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";
import { FightEventList } from './../../../FightMgr/FightEventMgr/FightEventList';

export class BBFSQNormalAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new BBFSQNormalAbilitySpec(this, owner);
    }
}

class BBFSQNormalAbilitySpec extends AbilitySpec {
    private singleTime: number = ConstantList[53].Value2;
    private repeatTimer: number = 0;
    private repeatTimes: number = 0;
    private isUsed: boolean = false;

    protected AbilityTick(dt: number): void {
        this.shoot(dt);
    }

    private reSetCooldownTime = () => {
        this.Ability.CooldownTime = this.Owner.GetAttributeCurrentValue(GAttrLib.BBFSQ_CD) / 1000 * (1 - this.Owner.GetAttributeCurrentValue(GAttrLib.SkillCD_addp));
    }

    skillUse() {
        this.isUsed = true;
        const unitId = this.Ability.CumsomParams[0][0];
        const unitInfo = UnitLists[unitId];
        FightEventMgr.Instance.Emit(FightEventList.TRIGGER_SKILL_USE, { self: this.Owner.unit, target: null, extra: { skillId: unitInfo.skillId } });
    }

    // 发射冰爆发生器
    shoot(dt: number) {
        const repeatZJCCount = this.Owner.GetAttributeCurrentValue(GAttrLib.BBFSQ_RepeatCount);
        const unitId = this.Ability.CumsomParams[0][0];
        const monsters = MonsterMgr.Instance.getAtckMostters({ unitId, asc: this.Owner, num: repeatZJCCount, skipRange: !!this.repeatTimes });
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
        if (this.repeatTimer <= 0 && this.repeatTimes < repeatZJCCount) {
            this.repeatTimer = this.repeatTimer + this.singleTime;
            this.repeatTimes++;
            const unitInfo = UnitLists[unitId];
            const index = Math.min(this.repeatTimes - 1, monsters.length - 1);
            const monster = monsters[index];
            const monsterPos = { x: monster.position.x, y: monster.position.y };
            const angle = 0;
            let position = { x: monsterPos.x, y: monsterPos.y };
            // position = rotatePointAround(this.Owner.unit.position, position, angle * (Math.PI / 180));
            const scale = 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.BBFSQ_BoomRange));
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
                rotation: angle,
                penetrateCount: Number.MAX_SAFE_INTEGER,
                reboundCount: Number.MAX_SAFE_INTEGER,
                groupIndex: [this.repeatTimes, repeatZJCCount]
            }
            const ice = UnitFactory.createBullet(this.Owner, params, { duration: this.Owner.GetAttributeCurrentValue(GAttrLib.BBFSQ_OngoingCD) / 1000, period: this.Owner.GetAttributeCurrentValue(GAttrLib.BBFSQ_DamageInterval) / 1000, delate: 0 });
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
            this.repeatTimer = 0;
            this.isUsed = false;
        }
    }

    public OnEnableAbility(): void {
        this.Owner.AttributeAggregators.get(GAttrLib.BBFSQ_CD).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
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
            if (self && !(self instanceof UnitBullet)) return;
            if (target && !(target instanceof UnitMonster)) return;
            MonsterMgr.Instance.monsterList.forEach(monster => {
                if (ColliderMgr.Instance.isColliding(self.colliderComponent.collider, monster.colliderComponent.collider)) {
                    self.colliderComponent.onTriggerEnter(monster);
                }
            });
        }, this);
    }
    public ActivateAbility(): void {
        this.reSetCooldownTime();
    }
    public CancelAbility(): void {

    }
    public EndAbility(): void {
        this.Owner.AttributeAggregators.get(GAttrLib.BBFSQ_CD).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
        this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    }
}