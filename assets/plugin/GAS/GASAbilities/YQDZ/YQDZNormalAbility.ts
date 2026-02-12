import Fighting from "../../../Fighting/Fighting";
import UnitFactory from "../../../Fighting/UnitFactory";
import { ColliderMgr } from "../../../FightMgr/ColliderMgr/ColliderMgr";
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { FightPlayerMgr } from "../../../FightMgr/FightPlayerMgr/FightPlayerMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { getAngle, getDistance, getSpeed, UnitParams, UnitType } from "../../../FightUtils";
import { UnitLists } from "../../GASGen/GAbilityUnitLib";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { ConstantList } from "../../GASGen/GConstantLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class YQDZNormalAbility extends AbstractAbility {

    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new YQDZNormalAbilitySpec(this, owner);
    }
}

class YQDZNormalAbilitySpec extends AbilitySpec {
    private singleTime: number = ConstantList[53].Value2;
    private repeatTimer: number = 0;
    private repeatTimes: number = 0;
    private isUsed: boolean = false;

    protected AbilityTick(dt: number): void {
        this.shoot(dt);
    }

    private reSetCooldownTime = () => {
        this.Ability.CooldownTime = this.Owner.GetAttributeCurrentValue(GAttrLib.YQDZ_CD) / 1000 * (1 - this.Owner.GetAttributeCurrentValue(GAttrLib.SkillCD_addp));
    }

    skillUse() {
        this.isUsed = true;
        const unitId = this.Ability.CumsomParams[0][0];
        const unitInfo = UnitLists[unitId];
        FightEventMgr.Instance.Emit(FightEventList.TRIGGER_SKILL_USE, { self: this.Owner.unit, target: null, extra: { skillId: unitInfo.skillId } });
    }

    // 发射YQDZ
    async shoot(dt: number) {
        const unitId = this.Ability.CumsomParams[0][0];
        const repeatShootCount = this.Owner.GetAttributeCurrentValue(GAttrLib.YQDZ_RepeatCount);
        const monsters = MonsterMgr.Instance.getAtckMostters({ unitId, num: repeatShootCount, asc: this.Owner });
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
        if (this.repeatTimer <= 0 && this.repeatTimes < repeatShootCount) {
            this.repeatTimer = this.repeatTimer + this.singleTime;
            this.repeatTimes++;
            const monster = monsters[Math.min(this.repeatTimes - 1, monsters.length - 1)];
            const targetPos = { x: monster.position.x, y: monster.position.y };
            let position = FightPlayerMgr.Instance.getCoreByPlayerId(this.Owner.unit.id).position;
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
                penetrateCount: Number.MAX_SAFE_INTEGER,
                reboundCount: Number.MAX_SAFE_INTEGER,
            }
            const bullet = UnitFactory.createBullet(this.Owner, params, null, false);
            bullet.oldTargets.push(monster);
            this.addRebound(bullet);
        } else {
            this.repeatTimer -= dt;
        }
        if (this.repeatTimes === repeatShootCount) {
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

    // 添加命中能力
    private addHit(bullet: UnitType): void {
        MonsterMgr.Instance.monsterList.forEach(monster => {
            if (ColliderMgr.Instance.isColliding(bullet.colliderComponent.collider, monster.colliderComponent.collider)) {
                bullet.colliderComponent.onTriggerEnter(monster);
            }
        });
    }

    // 添加弹射能力
    private addRebound(bullet: UnitType): void {
        const unitId = this.Ability.CumsomParams[0][0];
        const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
        let reboundCount = this.Owner.GetAttributeCurrentValue(GAttrLib.YQDZ_ReBoundCount);
        bullet.moveComponent.addMoveCallBack((dt: number) => {
            if (reboundCount < 0) {
                bullet.destory();
                return;
            }
            if (bullet.active && bullet.targetPos) {
                const distance = getDistance(bullet.position, bullet.targetPos);
                if (distance <= dt * bullet.speed) {
                    bullet.position = bullet.targetPos;
                    this.addHit(bullet);
                    const monsters = MonsterMgr.Instance.getAtckMostters({
                        unitId,
                        num: 1,
                        filters: bullet.oldTargets,
                        targetArea: {
                            targetPos: { ...bullet.position },
                            r: triggerGeData.unitParams[0],
                        }
                    });
                    const monster = monsters[0];
                    bullet.targetPos = null;
                    if (monster) {
                        bullet.target = monster;
                        bullet.oldTargets.push(monster);
                        bullet.targetPos = { ...monster.position };
                    }
                    if (bullet.targetPos) {
                        Fighting.Instance.fightUI?.playHitAudio(bullet);
                        FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_TARGETPOS}-${bullet.id}`, { self: bullet, target: null });
                        const angle = getAngle(bullet.position, bullet.targetPos);
                        bullet.velocity = getSpeed(angle);
                        reboundCount -= 1;
                    } else {
                        // reboundCount -= 1;
                        bullet.destory();
                    }
                }
            }
        });
    }

    public OnEnableAbility(): void {
        this.Owner.AttributeAggregators.get(GAttrLib.YQDZ_CD).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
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
    }

    public ActivateAbility(): void {
        this.reSetCooldownTime();
    }
    public CancelAbility(): void {

    }
    public EndAbility(): void {
        this.Owner.AttributeAggregators.get(GAttrLib.YQDZ_CD).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
        this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    }
}