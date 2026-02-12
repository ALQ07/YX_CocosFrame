import UnitFactory from "../../../Fighting/UnitFactory"
import UnitBullet from "../../../Fighting/Units/UnitBullet"
import { ColliderMgr } from "../../../FightMgr/ColliderMgr/ColliderMgr"
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList"
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr"
import { FightPlayerMgr } from "../../../FightMgr/FightPlayerMgr/FightPlayerMgr"
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr"
import { getSpeed, shuffleArray, UnitParams, UnitType } from "../../../FightUtils"
import { UnitLists } from "../../GASGen/GAbilityUnitLib"
import { GAttrLib } from "../../GASGen/GAttrLib"
import { GEffectLib } from "../../GASGen/GEffectLib"
import { TriggerGeList } from "../../GASGen/GTriggerGeLib"
import AbilitySpec from "../../Runtime/Ability/AbilitySpec"
import AbstractAbility from "../../Runtime/Ability/AbstractAbility"
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent"

export class ZJCNormalAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new ZJCNormalAbilitySpec(this, owner);
    }
}

class ZJCNormalAbilitySpec extends AbilitySpec {
    private singleTime: number = this.Owner.GetAttributeCurrentValue(GAttrLib.ZJC_RepeatCountSpeed) / 1000;
    private repeatTimer: number = 0;
    private repeatTimes: number = 0;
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
        const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
        const repeatZJCCount = this.Owner.GetAttributeCurrentValue(GAttrLib.ZJC_RepeatCount);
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
        if (this.repeatTimer <= 0 && this.repeatTimes < repeatZJCCount) {
            this.repeatTimer = this.repeatTimer + this.singleTime;
            this.repeatTimes++;
            const monster = monsters[this.repeatTimes - 1] || monsters[0];
            const monsterPos = { x: monster.position.x, y: monster.position.y };
            const angle = 0;
            let position = { x: monsterPos.x, y: FightPlayerMgr.Instance.getCoreByPlayerId(this.Owner.unit.id).position.y };
            const scale = 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ZJC_Range_p) + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams));
            const unitInfo = UnitLists[unitId];
            const velocity = getSpeed(angle);
            const speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.SpeedAdd) + this.Owner.GetAttributeCurrentValue(GAttrLib.ZJC_FlySpeed_addp));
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
            const duration = Number.MAX_SAFE_INTEGER;
            const period = 0.1;
            const period2 = triggerGeData.unitParams[0] / 1000;
            const car = UnitFactory.createBullet(this.Owner, params, { duration, period, delate: 0, period2, delate2: period2 }, false);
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

        FightEventMgr.Instance.Listen([`${FightEventList.TRIGGER_PERIOD2}-${unitId}`], (key, msgdata: any) => {
            const self: UnitBullet = msgdata.self;
            const target = shuffleArray(MonsterMgr.Instance.monsterList)[0];
            // FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_SPECIAL}-${unitId}`, { self, target });
            self.hitTarget(FightEventList.TRIGGER_SPECIAL, target);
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