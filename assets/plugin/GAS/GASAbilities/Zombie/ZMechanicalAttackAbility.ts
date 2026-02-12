import FightConfig from "../../../Fighting/FightConfig"
import Fighting from "../../../Fighting/Fighting"
import UnitMonster from "../../../Fighting/Units/UnitMonster"
import UnitPlayer from "../../../Fighting/Units/UnitPlayer"
import UnitSoldier from "../../../Fighting/Units/UnitSoldier"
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

// 机械开垦者(无敌版)攻击能力
export class ZMechanicalAttackAbility extends AbstractAbility {
  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new ZMechanicalAttackAbilitySpec(this, owner);
  }
}

class ZMechanicalAttackAbilitySpec extends AbilitySpec {

  private repeatTimer: number = 0;
  private isAnimating: boolean = false;
  private animateTimer: number = 0;
  private currentTarget: any = null;
  private animateTime: number = 0;
  private deadTimer: number = 0;
  private isAttack: boolean = false;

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
    if (this.isAttack) {
      this.deadTimer += dt;
      if (this.deadTimer >= 1) {
        this.isAttack = false;
        this.deadTimer = 0;
        const unit = this.Owner.unit as UnitMonster;
        unit.destory();
      }
    }
  }

  attack(dt: number): void {
    const unit = this.Owner.unit as UnitMonster;
    this.animateTime = MonsterList[unit.id].atkActionTime / 1000;
    this.repeatTimer += dt;
    const attackSpeed = 1 / (this.Owner.GetAttributeCurrentValue(GAttrLib.AttackSpeed) / 1000);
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
        Fighting.Instance.fightUI?.playUnitAnimate(unit, 'attack1');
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
    this.isAttack = true;
    if (target instanceof UnitPlayer) {
      Fighting.Instance.fightUI?.playHitShakeAnimation(0.2, 4);
      if (target.asc.GetAttributeCurrentValue(GAttrLib.WallImmunityTimes) <= 0) {
        let maxHp = target.asc.GetAttributeAttributeValue(GAttrLib.WallHP).MaxValue;
        target.asc.AttributeAggregators.get(GAttrLib.WallHP).base.SetMaxValue(maxHp - 3000);
      }
    }

    FightEventMgr.Instance.Emit(`${FightEventList.MONSTER_ON_ATTACK}-${unit.id}`, { self: unit, target });
    FightEventMgr.Instance.Emit(`${FightEventList.MONSTER_ON_ATTACK}`, { self: unit, target });

    if (target instanceof UnitSoldier) {
      let soldiers = [];
      if (this.isAlive(SolidierMgr.Instance.team1)) {
        soldiers = [...SolidierMgr.Instance.team1, ...SolidierMgr.Instance.team2];
      } else if (this.isAlive(SolidierMgr.Instance.team2)) {
        soldiers = [...SolidierMgr.Instance.team2, ...SolidierMgr.Instance.team3];
      } else if (this.isAlive(SolidierMgr.Instance.team3)) {
        soldiers = [...SolidierMgr.Instance.team3];
      }
      soldiers.forEach(soldier => {
        if (soldier) {
          this.Owner.ApplyGameplayEffectTo(soldier.asc, GEffectLib.MonsterAttack4.SharedInstance, undefined, this.Owner.unit ? { unit: this.Owner.unit } : undefined);
        }
      });
    }

    const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
    triggerGeData.data.forEach(arg => {
      let msgdata = { self: unit, target };
      if (arg.options && !arg.options.test(msgdata, this)) return;
      if (arg.trigger === '') {
        this.Owner.ApplyGameplayEffectTo(arg.params[0] ? target.asc : this.Owner, GEffectLib.GameplayEffectMap[arg.geId].SharedInstance, undefined, this.Owner.unit ? { unit: this.Owner.unit } : undefined);
      }
    });
  }

  isAlive(teams: UnitSoldier[]) {
    for (let i of teams) {
      if (i) return true;
    }
    return false;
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
