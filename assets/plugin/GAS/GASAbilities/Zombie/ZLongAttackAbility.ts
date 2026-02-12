import FightConfig from "../../../Fighting/FightConfig"
import Fighting from "../../../Fighting/Fighting"
import { Random } from "../../../Fighting/Math"
import UnitFactory from "../../../Fighting/UnitFactory"
import UnitBullet from "../../../Fighting/Units/UnitBullet"
import UnitMonster from "../../../Fighting/Units/UnitMonster"
import UnitPlayer from "../../../Fighting/Units/UnitPlayer"
import UnitSoldier from "../../../Fighting/Units/UnitSoldier"
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList"
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr"
import { FightPlayerMgr } from "../../../FightMgr/FightPlayerMgr/FightPlayerMgr"
import { FireLineMgr } from "../../../FightMgr/FireLineMgr/FireLineMgr"
import { SolidierMgr } from "../../../FightMgr/SoldierMgr/SoldierMgr"
import { getAngle, getSpeed, UnitParams, UnitType } from "../../../FightUtils"
import { UnitLists } from "../../GASGen/GAbilityUnitLib"
import { GAttrLib } from "../../GASGen/GAttrLib"
import { GEffectLib } from "../../GASGen/GEffectLib"
import { MonsterList } from "../../GASGen/GMonsterLib"
import { GTagLib } from "../../GASGen/GTagLib"
import { TriggerGeList } from "../../GASGen/GTriggerGeLib"
import AbilitySpec from "../../Runtime/Ability/AbilitySpec"
import AbstractAbility from "../../Runtime/Ability/AbstractAbility"
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent"

// 远程怪物攻击
export class ZLongAttackAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new ZLongAttackAbilitySpec(this, owner);
    }
}

class ZLongAttackAbilitySpec extends AbilitySpec {

    private repeatTimer: number = 0;
    private isAnimating: boolean = false;
    private animateTimer: number = 0;
    private currentTarget: any = null;
    private animateTime: number = 0;

    protected AbilityTick(dt: number): void {
        if (this.isAnimating) {
            this.animateTimer += dt;
            if (this.animateTimer >= this.animateTime) {
                this.isAnimating = false;
                this.animateTimer = 0;
                this.executeAttack();
            }
        } else {
            this.attack(dt);
        }
    }

    attack(dt: number): void {
        const unit = this.Owner.unit as UnitMonster;
        this.animateTime = MonsterList[unit.id].atkActionTime / 1000;
        this.repeatTimer += dt;
        const attackSpeed = this.Owner.GetAttributeCurrentValue(GAttrLib.AttackSpeed) / 1000;
        if (this.repeatTimer >= attackSpeed && !unit.moving) {
            this.repeatTimer = 0;
            let target = null;
            if (Math.abs(unit.position.y - FightConfig.Bottom) <= this.Owner.GetAttributeCurrentValue(GAttrLib.AttackRange)) {
                if (!FightPlayerMgr.Instance.player1.asc.HasTag(GTagLib.BuffState_Buff_Invincible)) {
                    target = FightPlayerMgr.Instance.player1.playerUnit;
                } else {
                    target = "invincible";
                }
            } else {
                target = SolidierMgr.Instance.getAttackTarget(unit);
            }
            if (target) {
                Fighting.Instance.fightUI?.playUnitAnimate(unit, 'attack');
                this.isAnimating = true;
                this.animateTimer = 0;
                this.currentTarget = target;
            }
        }
    }

    private executeAttack(): void {
        const unit = this.Owner.unit as UnitMonster;
        const target = this.currentTarget;
        // if (!target) return;

        const unitId = this.Ability.CumsomParams[0][0];
        const unitInfo = UnitLists[unitId];
        const pos = target instanceof UnitSoldier ? { x: target.position.x, y: target.teamPos } : { x: unit.position.x, y: FightConfig.playerNormalPos.y };
        let position = { x: unit.position.x, y: unit.position.y };
        const angle = getAngle(position, pos);
        const scale = 1;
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
            penetrateCount: 0,
            reboundCount: Number.MAX_SAFE_INTEGER,
        };
        const bullet = UnitFactory.createBullet(this.Owner, params);
        this.move(bullet, target);
    }

    move(bullet: UnitBullet, target: UnitType) {
        bullet.moveComponent.addMoveCallBack((dt: number) => {
            if (typeof target === 'string') return;
            if (bullet.position.y <= FireLineMgr.Instance.fireLinePos) {
                if (target instanceof UnitSoldier && target.id == 1010001 && Random.getUniform() < target.asc.GetAttributeCurrentValue(GAttrLib.JiamShi_FanTan)) {
                    // 剑士反弹
                    bullet.position = { x: bullet.position.x, y: target.teamPos };
                    bullet.velocity = {
                        x: -bullet.velocity.x,
                        y: -bullet.velocity.y
                    };
                    bullet.rotation = (bullet.rotation + 180) % 360;
                    bullet.isReboundBySoldiers = true;
                    return;
                }
                bullet.destory();
                if (target instanceof UnitPlayer) {
                    Fighting.Instance.fightUI?.wallAttacked();
                }
                FightEventMgr.Instance.Emit(`${FightEventList.MONSTER_ON_ATTACK}-${this.Owner.unit.id}`, { self: this.Owner.unit, target });
                FightEventMgr.Instance.Emit(`${FightEventList.MONSTER_ON_ATTACK}`, { self: this.Owner.unit, target });
                FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_ENTER}-${bullet.id}`, { self: bullet, target });
            }
        })
    }

    public OnEnableAbility(): void {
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
    }
    public CancelAbility(): void {

    }
    public EndAbility(): void {
    }
}
