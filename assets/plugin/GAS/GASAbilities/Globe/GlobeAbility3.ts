import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

// 每10s对全场怪物造成生命上限10%伤害
export class GlobeAbility3 extends AbstractAbility {
  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new GlobeAbility3Spec(this, owner);
  }
}

class GlobeAbility3Spec extends AbilitySpec {
  private timer: number = 0;
  private period: number = 0;
  private rate: number = 0;

  protected AbilityTick(dt: number): void {
    this.timer += dt;
    if (this.timer >= this.period) {
      this.timer = 0;
      MonsterMgr.Instance.monsterList.forEach(monster => {
        const maxHp = monster.asc.GetAttributeMaxValue(GAttrLib.HP);
        const delta = maxHp * this.rate;
        const curHp = monster.asc.GetAttributeCurrentValue(GAttrLib.HP);
        monster.asc.AttributeAggregators.get(GAttrLib.HP).ProcessedAttribute.SetBaseValue(curHp - delta)
      })
    }
  }

  public OnEnableAbility(): void {
    const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]]
    this.period = triggerGeData.unitParams[0] / 1000;
    this.rate = triggerGeData.unitParams[1] / 10000;
  }

  public ActivateAbility(): void {
  }

  public CancelAbility(): void {
  }

  public EndAbility(): void {
  }
}
