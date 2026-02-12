import FightConfig from "../../../Fighting/FightConfig"
import Fighting from "../../../Fighting/Fighting"
import UnitMonster from "../../../Fighting/Units/UnitMonster"
import UnitPlayer from "../../../Fighting/Units/UnitPlayer"
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList"
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr"
import { FightPlayerMgr } from "../../../FightMgr/FightPlayerMgr/FightPlayerMgr"
import { SolidierMgr } from "../../../FightMgr/SoldierMgr/SoldierMgr"
import { GAttrLib } from "../../GASGen/GAttrLib"
import { GEffectLib } from "../../GASGen/GEffectLib"
import { MonsterList } from "../../GASGen/GMonsterLib"
import { GTagLib } from "../../GASGen/GTagLib"
import { TriggerGeList } from "../../GASGen/GTriggerGeLib"
import AbilitySpec from "../../Runtime/Ability/AbilitySpec"
import AbstractAbility from "../../Runtime/Ability/AbstractAbility"
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent"

// 近战怪物攻击
export class ZNearAttackAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new ZNearAttackAbilitySpec(this, owner);
    }
}

class ZNearAttackAbilitySpec extends AbilitySpec {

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
                if (target == "invincible") return;
                this.isAnimating = true;
                this.animateTimer = 0;
                this.currentTarget = target;
            }
        }
    }

    private executeAttack(): void {
        const unit = this.Owner.unit as UnitMonster;
        const target = this.currentTarget;
        if (!target) return;
        if (target instanceof UnitPlayer) {
            Fighting.Instance.fightUI?.wallAttacked();
        }

        FightEventMgr.Instance.Emit(`${FightEventList.MONSTER_ON_ATTACK}-${unit.id}`, { self: unit, target });
        FightEventMgr.Instance.Emit(`${FightEventList.MONSTER_ON_ATTACK}`, { self: unit, target });

        const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
        triggerGeData.data.forEach(arg => {
            let msgdata = { self: unit, target };
            if (arg.options && !arg.options.test(msgdata, this)) return;
            if (arg.trigger === '') {
                this.Owner.ApplyGameplayEffectTo(arg.params[0] ? target.asc : this.Owner, GEffectLib.GameplayEffectMap[arg.geId].SharedInstance, undefined, this.Owner.unit ? { unit: this.Owner.unit } : undefined);
            }
        });
    }

    public OnEnableAbility(): void {

    }

    public ActivateAbility(): void {
    }

    public CancelAbility(): void {
    }

    public EndAbility(): void {
    }
}
