import FightConfig from "../../../Fighting/FightConfig";
import Fighting from "../../../Fighting/Fighting";
import UnitFactory from "../../../Fighting/UnitFactory";
import UnitSoldier from "../../../Fighting/Units/UnitSoldier";
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { SolidierMgr } from "../../../FightMgr/SoldierMgr/SoldierMgr";
import { getAngle, getSpeed, UnitParams, UnitType } from "../../../FightUtils";
import { UnitLists } from "../../GASGen/GAbilityUnitLib";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class PriestAttackAbility extends AbstractAbility {
    public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
        return new PriestAttackAbilitySpec(this, owner);
    }
}

enum SoldierType {
    Swordman = 1010001, // 剑士
    Archer = 1010002,   // 弓箭手
    Priest = 1010003,   // 牧师
    Master = 1010004   // 法师
}

class PriestAttackAbilitySpec extends AbilitySpec {
    private repeatTimer: number = 0;

    protected AbilityTick(dt: number): void {
        this.attack(dt);
    }

    public ActivateAbility(): void {
    }

    attack(dt: number) {
        this.repeatTimer += dt;
        const unit = this.Owner.unit as UnitSoldier;
        const attackSpeed = 1 / (this.Owner.GetAttributeCurrentValue(GAttrLib.AttackSpeed) / 1000 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.MuShi_ATKSpeed)));
        const target = SolidierMgr.Instance.getCureTarget();
        if (this.repeatTimer >= attackSpeed && target && !unit.moving) {
            this.repeatTimer = 0;
            Fighting.Instance.fightUI?.playUnitAnimate(unit, 'Attack');
            FightEventMgr.Instance.Emit(`${FightEventList.SOLDIER_CURE}-${unit.id}`, { self: this, target })
            Fighting.Instance?.fightUI.playBuffAnimate(target);
            const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
            triggerGeData.data.forEach(arg => {
                if (arg.trigger === '') {
                    this.Owner.ApplyGameplayEffectTo(arg.params[0] ? target.asc : this.Owner, GEffectLib.GameplayEffectMap[arg.geId].SharedInstance, undefined, this.Owner.unit ? { unit: this.Owner.unit } : undefined);
                }
            });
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