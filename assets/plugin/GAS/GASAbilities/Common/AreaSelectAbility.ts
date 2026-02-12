import UnitFactory from "../../../Fighting/UnitFactory";
import UnitMonster from "../../../Fighting/Units/UnitMonster";
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { UnitParams, UnitType } from "../../../FightUtils";
import { UnitLists } from "../../GASGen/GAbilityUnitLib";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class AreaSelectAbility extends AbstractAbility {
  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new AreaSelectAbilitySpec(this, owner);
  }
}

class AreaSelectAbilitySpec extends AbilitySpec {
  private _list: { time: number, cb: Function }[] = [];
  protected AbilityTick(dt: number): void {
    this._list.forEach((item) => {
      item.time -= dt;
      if (item.time <= 0) {
        item.cb();
        this._list.splice(this._list.indexOf(item), 1);
      }
    });
  }

  public ActivateAbility(): void {
  }

  public OnEnableAbility(): void {
    // 前置监听
    const unitId = this.Ability.CumsomParams[0][0];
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
        const target: UnitMonster = msgdata.target;
        if (!triggerGeData.forceOptions[index].test(msgdata, this)) return;
        this._list.push({
          time: triggerGeData.unitParams[2] ? triggerGeData.unitParams[2] / 1000 : 0.2, cb: () => {
            let monster = target;
            if (triggerGeData.unitParams[1]) {
              const monsters = MonsterMgr.Instance.getAttackMonsters({ unitId, num: 1, asc: this.Owner, type: 0, oldTargets: [], target });
              monster = monsters[0];
            }
            if (!monster || !monster.active) return;
            const pos = { x: monster.position.x, y: monster.position.y };
            const angle = 0;
            let scale = 1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams);
            scale += triggerGeData.unitParams[0] ? this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[0]) : 0;
            const unitInfo = UnitLists[unitId];
            const velocity = { x: 0, y: 0 };
            let speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.SpeedAdd));
            if (unitInfo.type) {
              speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.FlySpeedAdd));
            }
            const size = { width: unitInfo.colliderParams[0], height: unitInfo.colliderParams[1] };
            const params: UnitParams = {
              id: unitId,
              name: unitInfo.desc,
              position: pos,
              velocity,
              speed,
              size,
              scale,
              rotation: angle,
            }
            const bullet = UnitFactory.createBullet(this.Owner, params, { duration: 0.5, period: Number.MAX_SAFE_INTEGER, delate: 0 }, false);
            // FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_ENTER}-${bullet.id}`, { self: bullet, target: monster });
            bullet.hitTarget(FightEventList.TRIGGER_ENTER, monster);
          }
        });
      }, this);
    });

    //后续监听
    triggerGeData.data.forEach(arg => {
      FightEventMgr.Instance.Listen([`${arg.trigger}-${unitId}`], (key, msgdata: any) => {
        const self: UnitType = msgdata.self;
        const target: UnitType = msgdata.target;
        if (arg.options && !arg.options.test(msgdata, this)) return;
        this.Owner.ApplyGameplayEffectTo(arg.params[0] ? target.asc : this.Owner, GEffectLib.GameplayEffectMap[arg.geId].SharedInstance, undefined, self ? { unit: self } : undefined);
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