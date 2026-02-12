import Fighting from "../../../Fighting/Fighting";
import UnitSoldier from "../../../Fighting/Units/UnitSoldier";
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { FightPlayerMgr } from "../../../FightMgr/FightPlayerMgr/FightPlayerMgr";
import { SolidierMgr } from "../../../FightMgr/SoldierMgr/SoldierMgr";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { MonsterList } from "../../GASGen/GMonsterLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class PriestAttackAbility extends AbstractAbility {
  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new PriestAttackAbilitySpec(this, owner);
  }
}

class PriestAttackAbilitySpec extends AbilitySpec {
  private repeatTimer: number = 0;
  private attackDelayTimer: number = 0;
  private isBeginAtk: boolean = false;
  private attackTarget: UnitSoldier = null;

  protected AbilityTick(dt: number): void {
    this.attack(dt);
  }

  public ActivateAbility(): void {
  }

  attack(dt: number) {
    this.repeatTimer += dt;
    const playerAsc = FightPlayerMgr.Instance.getPlayerAscByPlayerId(Fighting.Instance.playerId);
    const unit = this.Owner.unit as UnitSoldier;
    const attackSpeedMultiplier = 1 + playerAsc.GetAttributeCurrentValue(GAttrLib.MuShi_ATKSpeed);
    const attackSpeed = 1 / (this.Owner.GetAttributeCurrentValue(GAttrLib.AttackSpeed) / 1000 * attackSpeedMultiplier);
    let spineDelay = MonsterList[unit.id].atkActionTime / 1000 / attackSpeedMultiplier;
    spineDelay = Math.min(attackSpeed, spineDelay);
    if (this.repeatTimer >= attackSpeed && !unit.moving) {
      if (!this.attackTarget || !this.attackTarget.active) {
        this.attackTarget = SolidierMgr.Instance.getCureTarget();
      }
      if (!this.attackTarget) return;
      this.attackTarget.onCure++;
      this.repeatTimer = 0;
      this.attackDelayTimer = 0;
      this.isBeginAtk = true;
      Fighting.Instance.fightUI?.playUnitAnimate(unit, 'attack1');
      Fighting.Instance.fightUI?.playCureAnimate(unit, this.attackTarget, spineDelay);
    }
    if (this.attackDelayTimer <= spineDelay && this.isBeginAtk) {
      this.attackDelayTimer += dt;
      if (this.attackDelayTimer >= spineDelay) {
        this.isBeginAtk = false;
        this.attackDelayTimer = 0;
        if (!this.attackTarget || !this.attackTarget.active) return;
        FightEventMgr.Instance.Emit(`${FightEventList.SOLDIER_CURE}-${unit.id}`, { self: this, target: this.attackTarget });
        Fighting.Instance?.fightUI.playBuffAnimate(this.attackTarget);
        const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
        triggerGeData.data.forEach(arg => {
          if (arg.trigger === '') {
            this.Owner.ApplyGameplayEffectTo(arg.params[0] ? this.attackTarget.asc : this.Owner, GEffectLib.GameplayEffectMap[arg.geId].SharedInstance, undefined, this.Owner.unit ? { unit: this.Owner.unit } : undefined);
            this.attackTarget.onCure--;
            this.attackTarget = null;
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