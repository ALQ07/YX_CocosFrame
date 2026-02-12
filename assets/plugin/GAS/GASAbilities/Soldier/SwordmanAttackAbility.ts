import Fighting from "../../../Fighting/Fighting";
import UnitSoldier from "../../../Fighting/Units/UnitSoldier";
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { FightPlayerMgr } from "../../../FightMgr/FightPlayerMgr/FightPlayerMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { MonsterList } from "../../GASGen/GMonsterLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class SwordmanAttackAbility extends AbstractAbility {
  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new SwordmanAttackAbilitySpec(this, owner);
  }
}

enum SoldierType {
  Swordman = 1010001, // 剑士
  Archer = 1010002,   // 弓箭手
  Priest = 1010003,   // 牧师
  Master = 1010004   // 法师
}

class SwordmanAttackAbilitySpec extends AbilitySpec {
  private repeatTimer: number = 0;
  private attackDelayTimer: number = 0;
  private isBeginAtk: boolean = false;

  protected AbilityTick(dt: number): void {
    this.attack(dt);
  }

  public ActivateAbility(): void {
  }

  attack(dt: number) {
    this.repeatTimer += dt;
    const unit = this.Owner.unit as UnitSoldier;
    const playerAsc = FightPlayerMgr.Instance.getPlayerAscByPlayerId(Fighting.Instance.playerId);
    const attackSpeedMultiplier = 1 + playerAsc.GetAttributeCurrentValue(GAttrLib.JianShi_ATKSpeed);
    const attackSpeed = 1 / (this.Owner.GetAttributeCurrentValue(GAttrLib.AttackSpeed) / 1000 * attackSpeedMultiplier);
    let spineDelay = MonsterList[unit.id].atkActionTime / 1000 / attackSpeedMultiplier;
    spineDelay = Math.min(attackSpeed, spineDelay);
    const monster = MonsterMgr.Instance.getSoldierTarget(unit);
    if (this.repeatTimer >= attackSpeed && monster && !unit.moving) {
      this.repeatTimer = 0;
      this.isBeginAtk = true;
      Fighting.Instance.fightUI?.playUnitAnimate(unit, 'attack1');
    }
    if (this.attackDelayTimer <= spineDelay && this.isBeginAtk) {
      this.attackDelayTimer += dt;
      if (this.attackDelayTimer >= spineDelay) {
        this.isBeginAtk = false;
        this.attackDelayTimer = 0;
        if (!monster) return;
        FightEventMgr.Instance.Emit(`${FightEventList.SOLDIER_ATTACK}-${unit.id}`, { self: this.Owner.unit, target: monster });
        const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
        triggerGeData.data.forEach(arg => {
          if (arg.trigger === '') {
            this.Owner.ApplyGameplayEffectTo(arg.params[0] ? monster.asc : this.Owner, GEffectLib.GameplayEffectMap[arg.geId].SharedInstance, undefined, this.Owner.unit ? { unit: this.Owner.unit } : undefined);
          }
        });
      }
    }
  }

  public OnEnableAbility(): void {

  }

  public CancelAbility(): void {
    this.onDisable();
  }

  public EndAbility(): void {
    this.onDisable();
  }

  onDisable() {
  }
}