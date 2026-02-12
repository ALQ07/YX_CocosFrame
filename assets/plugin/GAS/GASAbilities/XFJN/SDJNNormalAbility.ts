import FightConfig from "../../../Fighting/FightConfig"
import Fighting from "../../../Fighting/Fighting"
import { Random } from "../../../Fighting/Math"
import UnitFactory from "../../../Fighting/UnitFactory"
import UnitBullet from "../../../Fighting/Units/UnitBullet"
import UnitMonster from "../../../Fighting/Units/UnitMonster"
import { ColliderMgr } from "../../../FightMgr/ColliderMgr/ColliderMgr"
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList"
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr"
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr"
import { getAngle, getDistance, getSpeed, rotatePointAround, shuffleArray, UnitParams, UnitType } from "../../../FightUtils"
import { UnitLists } from "../../GASGen/GAbilityUnitLib"
import { GAttrLib } from "../../GASGen/GAttrLib"
import { GEffectLib } from "../../GASGen/GEffectLib"
import { TriggerGeList } from "../../GASGen/GTriggerGeLib"
import AbilitySpec from "../../Runtime/Ability/AbilitySpec"
import AbstractAbility from "../../Runtime/Ability/AbstractAbility"
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent"

export class SDJNNormalAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new SDJNNormalAbilitySpec(this, owner);
    }
}

class SDJNNormalAbilitySpec extends AbilitySpec {
    private shootEnd: boolean = false;
    private count: number = 0; // 计数发射次数
    private stayTime = 0;
    private maxStayTime = 0;
    private isUsed = false;

    protected AbilityTick(dt: number): void {
        this.shoot(dt);
        if (this.stayTime > 0) {
            this.stayTime = Math.max(0, this.stayTime - dt);
            const unitId = this.Ability.CumsomParams[0][0];
            const unitInfo = UnitLists[unitId];
            Fighting.Instance.skillStayProgress[unitInfo.skillId] = this.stayTime / this.maxStayTime;
        }
    }

    private reSetCooldownTime = () => {
        this.Ability.CooldownTime = this.Owner.GetAttributeCurrentValue(GAttrLib.XFJN_CD) / 1000 * (1 - this.Owner.GetAttributeCurrentValue(GAttrLib.SkillCD_addp));
    }

    skillUse() {
        this.isUsed = true;
        const unitId = this.Ability.CumsomParams[0][0];
        const unitInfo = UnitLists[unitId];
        FightEventMgr.Instance.Emit(FightEventList.TRIGGER_SKILL_USE, { self: this.Owner.unit, target: null, extra: { skillId: unitInfo.skillId } });
    }

    // 发射闪电加农
    shoot(dt: number) {
        if (this.shootEnd) return;
        const unitId = this.Ability.CumsomParams[0][0];
        const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
        const repeatCount = this.Owner.GetAttributeCurrentValue(GAttrLib.XFJN_Count);
        const monsters = MonsterMgr.Instance.getAtckMostters({ unitId, num: repeatCount, asc: this.Owner });
        if (monsters.length === 0) return;
        if (!this.isUsed) {
            this.skillUse();
        }
        for (let i = 0; i < repeatCount; i++) {
            this.count++;
            const index = Math.min(repeatCount - 1, monsters.length - 1);
            const monster = monsters[index];
            const monsterPos = { x: monster.position.x, y: monster.position.y };
            const angle = 0;
            let position = monsterPos;
            position = rotatePointAround(this.Owner.unit.position, position, angle * (Math.PI / 180));
            let scale = 1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams);
            scale += triggerGeData.unitParams[0] ? this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[0]) : 0;
            const unitInfo = UnitLists[unitId];
            const velocity = getSpeed(angle);
            const speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.SpeedAdd) + this.Owner.GetAttributeCurrentValue(GAttrLib.XFJN_MoveSpeed_addp));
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
            const duration = this.Owner.GetAttributeCurrentValue(GAttrLib.XFJN_OngoingCD) / 1000;
            this.maxStayTime = duration;
            this.stayTime = duration;
            const period = this.Owner.GetAttributeCurrentValue(GAttrLib.XFJN_DamageInterval) / 1000;
            const period2 = triggerGeData.unitParams[1] / 1000;
            const cyclone = UnitFactory.createBullet(this.Owner, params, { duration, period, delate: 0, period2, delate2: 0 });
            this.addMove(cyclone);
        }
        this.shootEnd = true;
        if (!this.Ability.CumsomParams[0][3]) {
            this.DoCost();
            this.DoCooldown();
            this.TryCancelAbility();
            this.shootEnd = false;
            this.count = 0;
            this.isUsed = false;
        }
    }

    // 闪电加农的移动路径
    private addMove(cyclone: UnitBullet) {
        const unitId = this.Ability.CumsomParams[0][0];
        const unitInfo = UnitLists[unitId];
        const speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.SpeedAdd) + this.Owner.GetAttributeCurrentValue(GAttrLib.XFJN_MoveSpeed_addp));
        cyclone.target = null;
        cyclone.moveComponent.addMoveCallBack((dt: number) => {
            if (!cyclone.target) {
                const monsters = MonsterMgr.Instance.getAtckMostters({
                    unitId,
                    num: 1,
                    filters: [cyclone.target],
                    targetArea: {
                        targetPos: { ...cyclone.position },
                        r: 2000,
                    }
                });
                cyclone.target = monsters[0];
                if (!cyclone.target) {
                    cyclone.target = {
                        position: {
                            x: Random.getUniformInt(-FightConfig.width / 2, FightConfig.width / 2),
                            y: Random.getUniformInt(-FightConfig.height / 2, FightConfig.height / 2)
                        }
                    } as UnitMonster
                }
            }
            const rotation = getAngle(cyclone.position, cyclone.target.position);
            cyclone.velocity = getSpeed(rotation);
            if (getDistance(cyclone.position, cyclone.target.position) <= dt * speed) {
                cyclone.target = null;
            }
        })
    }

    public OnEnableAbility(): void {
        this.Owner.AttributeAggregators.get(GAttrLib.XFJN_CD).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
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
            MonsterMgr.Instance.monsterList.forEach(monster => {
                if (ColliderMgr.Instance.isColliding(self.colliderComponent.collider, monster.colliderComponent.collider)) {
                    self.colliderComponent.onTriggerEnter(monster);
                }
            });
        }, this);

        FightEventMgr.Instance.Listen([`${FightEventList.TRIGGER_PERIOD2}-${unitId}`], (key, msgdata: any) => {
            const self: UnitBullet = msgdata.self;
            const min = self.size.width / 2 * self.scale * self.sizeScale.x;
            const max = self.size.width / 2 * self.scale * self.sizeScale.x + triggerGeData.unitParams[2];
            const target = shuffleArray(MonsterMgr.Instance.monsterList.filter(monster => {
                const r = getDistance(monster.position, self.position);
                return r >= min && r <= max;
            }))[0];
            // FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_SPECIAL}-${unitId}`, { self, target });
            self.hitTarget(FightEventList.TRIGGER_SPECIAL, target);
        }, this);

        FightEventMgr.Instance.Listen([`${FightEventList.TRIGGER_TIMEOUT}-${unitId}`], (key, msgdata: any) => {
            this.count--;
            if (this.count === 0 && this.Ability.CumsomParams[0][3]) {
                this.DoCost();
                this.DoCooldown();
                this.TryCancelAbility();
                this.shootEnd = false;
                this.isUsed = false;
            }
        }, this);
    }
    public ActivateAbility(): void {
        this.reSetCooldownTime();
    }

    public CancelAbility(): void {

    }
    public EndAbility(): void {
        this.Owner.AttributeAggregators.get(GAttrLib.XFJN_CD).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
        this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    }
}