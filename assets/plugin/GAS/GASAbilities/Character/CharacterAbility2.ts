import UnitFactory from "../../../Fighting/UnitFactory";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { FightPlayerMgr } from "../../../FightMgr/FightPlayerMgr/FightPlayerMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { getSpeed, UnitParams, UnitType } from "../../../FightUtils";
import { UnitLists } from "../../GASGen/GAbilityUnitLib";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

// 暴风雪/冰风暴
export class CharacterAbility2 extends AbstractAbility {

  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new CharacterAbility2Spec(this, owner);
  }
}

class CharacterAbility2Spec extends AbilitySpec {
  private singleTime: number = 0;
  private repeatTimer: number = 0;
  private repeatTimes: number = 0;
  private repeatCount: number = 0;
  private ballisticCount: number = 0;
  private penetrateCount: number = 0;
  private isShoot: boolean = false;
  private timer: number = 0;

  protected AbilityTick(dt: number): void {
    const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
    if (triggerGeData.unitParams[4]) {
      this.timer += dt;
      if (this.timer >= triggerGeData.unitParams[4] / 1000) {
        this.timer = 0;
        this.isShoot = true;
      }
    }
    if (!this.isShoot) return;
    this.shoot(dt);
  }

  shoot(dt: number) {
    const unitId = this.Ability.CumsomParams[0][0];
    this.repeatTimer += dt;
    if (this.repeatTimer >= this.singleTime && this.repeatTimes < this.repeatCount) {
      const monsters = MonsterMgr.Instance.getAttackMonsters({ unitId, num: 1, asc: this.Owner, type: this.repeatTimes == 0 ? 0 : 1, oldTargets: [] });
      if (monsters.length === 0) return;
      this.repeatTimes++;
      this.repeatTimer = 0;
      const index = Math.min(this.repeatTimes - 1, monsters.length - 1);
      const monster = monsters[index];
      let position = { x: monster.position.x, y: FightPlayerMgr.Instance.getCoreByPlayerId(this.Owner.unit.id).position.y };
      const angle = 0;
      const scale = 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams) + this.Owner.GetAttributeCurrentValue(GAttrLib.GBD_WidthRange));
      const unitInfo = UnitLists[unitId];
      const velocity_add = this.Owner.GetAttributeCurrentValue(GAttrLib.GBD_FlySpeed_addp);
      const velocity = getSpeed(angle);
      let speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.SpeedAdd) + this.Owner.GetAttributeCurrentValue(GAttrLib.GBD_FlySpeed_addp));
      if (unitInfo.type) {
        speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.FlySpeedAdd) + this.Owner.GetAttributeCurrentValue(GAttrLib.GBD_FlySpeed_addp));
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
        penetrateCount: this.Owner.GetAttributeCurrentValue(GAttrLib.Penetration) + this.penetrateCount,
        returnCount: this.Owner.GetAttributeCurrentValue(GAttrLib.GBD_BackTimes),
      }
      const bullet = UnitFactory.createBullet(this.Owner, params);
    }
    if (this.repeatTimes >= this.repeatCount) {
      this.repeatTimes = 0;
      this.repeatTimer = 0;
      this.isShoot = false;
    }
  }

  public OnEnableAbility(): void {
    const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
    this.repeatCount = triggerGeData.unitParams[0] > 100 ? this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[0]) : triggerGeData.unitParams[0];
    this.ballisticCount = triggerGeData.unitParams[1] > 100 ? this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[1]) : triggerGeData.unitParams[1];
    this.penetrateCount = triggerGeData.unitParams[2] > 100 ? this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[2]) : triggerGeData.unitParams[2];
    this.singleTime = triggerGeData.unitParams[3] / 1000;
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
        if (triggerGeData.data.find(one => GEffectLib.GameplayEffectMap[one.geId].GetDisplayName() == msgdata.geName)) return;
        const self: UnitType = msgdata.self;
        const target: UnitType = msgdata.target;
        if (!triggerGeData.forceOptions[index].test(msgdata, this)) return;
        triggerGeData.data.forEach(arg => {
          if (!this.isShoot) {
            this.isShoot = true;
          }
        });
      }, this);
    });

    // 后续监听
    const unitId = this.Ability.CumsomParams[0][0];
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