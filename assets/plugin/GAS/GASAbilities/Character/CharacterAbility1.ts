import UnitFactory from "../../../Fighting/UnitFactory";
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { UnitParams, UnitType } from "../../../FightUtils";
import { UnitLists } from "../../GASGen/GAbilityUnitLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

// 雷霆万钧
export class CharacterAbility1 extends AbstractAbility {

  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new CharacterAbility1Spec(this, owner);
  }
}

class CharacterAbility1Spec extends AbilitySpec {
  private singleTime: number = 0;
  private repeatTimer: number = 0;
  private repeatTimes: number = 0;
  private repeatCount: number = 0;
  private ballisticCount: number = 0;
  private isShoot: boolean = false;
  private timer: number = 0;

  protected AbilityTick(dt: number): void {
    const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
    if (triggerGeData.unitParams[3]) {
      this.timer += dt;
      if (this.timer >= triggerGeData.unitParams[3] / 1000) {
        this.isShoot = true;
        this.timer = 0;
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
      for (let i = 0; i < this.ballisticCount; i++) {
        const index = Math.min(this.repeatTimes - 1, monsters.length - 1);
        const monster = monsters[index];
        const pos = { x: monster.position.x, y: monster.position.y };
        const angle = 0;
        const scale = 1;
        const unitInfo = UnitLists[unitId];
        const velocity = { x: 0, y: 0 };
        const speed = unitInfo.moveParams[0];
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
          penetrateCount: Number.MAX_SAFE_INTEGER,
          reboundCount: Number.MAX_SAFE_INTEGER,
        }
        const bullet = UnitFactory.createBullet(this.Owner, params, { duration: 0.5, period: Number.MAX_SAFE_INTEGER, delate: 0 }, false);
        // FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_ENTER}-${bullet.id}`, { self: bullet, target: monster });
        bullet.hitTarget(FightEventList.TRIGGER_ENTER, monster);
      }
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
    this.singleTime = triggerGeData.unitParams[2] / 1000;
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