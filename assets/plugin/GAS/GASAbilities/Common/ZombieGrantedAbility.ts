import UnitMonster from "../../../Fighting/Units/UnitMonster";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { UnitType } from "../../../FightUtils";
import { GAbilityLib } from "../../GASGen/GAbilityLib";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { GTagLib } from "../../GASGen/GTagLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

// 赋予僵尸能力
export class ZombieGrantedAbility extends AbstractAbility {
  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new ZombieGrantedAbilitySpec(this, owner);
  }
}

class ZombieGrantedAbilitySpec extends AbilitySpec {
  protected AbilityTick(dt: number): void {
  }

  public ActivateAbility(): void {

  }

  public OnEnableAbility(): void {
    const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
    triggerGeData.forceTrigger.forEach((trigger, index) => {
      const triggerList = [];
      if (triggerGeData.forceTarget.length > 0) {
        triggerGeData.forceTarget.forEach(target => {
          triggerList.push(`${trigger}-${target}`);
        });
      } else {
        triggerList.push(trigger);
      }
      FightEventMgr.Instance.Listen(triggerList, (key, msgdata: any) => {
        const self: UnitType = msgdata.self;
        const monster: UnitMonster = msgdata.target;
        if (!triggerGeData.forceOptions[index].test(msgdata, this)) return;
        const monsters = triggerGeData.unitParams[0] ? MonsterMgr.Instance.getAreaMonsters(monster.position, triggerGeData.unitParams[0]) : [monster];
        triggerGeData.data.forEach(arg => {
          if (arg.trigger === '') {
            // this.Owner.ApplyGameplayEffectTo(arg.params[0] ? target.asc : this.Owner, GEffectLib.GameplayEffectMap[arg.geId].SharedInstance, undefined, self ? { unit: self } : undefined);
            for (const target of monsters) {
              if (triggerGeData.unitParams[1] == 1) {
                // 修改属性
                let value = target.asc.GetAttributeCurrentValue(triggerGeData.unitParams[2]);
                const sign = triggerGeData.unitParams[3] == 0 ? 1 : -1;
                const valueType = GAttrLib.getAttributeById(triggerGeData.unitParams[2]).valueType;
                value += sign * (triggerGeData.unitParams[5] ? this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[4]) : (valueType == 2 ? triggerGeData.unitParams[4] / 10000 : triggerGeData.unitParams[4]));
                value = valueType == 2 ? value *= 10000 : value;
                target.asc.AttributeAggregators.get(triggerGeData.unitParams[2]).base.SetBaseValue(value);
              }
              if (triggerGeData.unitParams[1] == 2) {
                // 赋予能力
                const info = GAbilityLib.AbilityMapById[triggerGeData.unitParams[2]].Asset
                const ability = new (info.AbilityType())(info) as AbstractAbility;
                target.asc.GrantAbility(ability);
              }
              if (triggerGeData.unitParams[1] == 3) {
                // 添加tag
                const tags = triggerGeData.unitParams.slice(2).map(tag => GTagLib.TagMapById[tag]);
                target.asc.AddFixedTags(tags);
              }
            }
          }
        });
      }, this);
    });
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