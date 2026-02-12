import FightConfig from "../../../Fighting/FightConfig";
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

// 温压序列
export class CharacterAbility3 extends AbstractAbility {

  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new CharacterAbility3Spec(this, owner);
  }
}

class CharacterAbility3Spec extends AbilitySpec {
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
      const monsters = MonsterMgr.Instance.getAttackMonsters({ unitId, num: this.ballisticCount, asc: this.Owner, type: this.repeatTimes == 0 ? 0 : 1, oldTargets: [] });

      if (monsters.length === 0) return;
      this.repeatTimes++;
      this.repeatTimer = 0;
      for (let i = 0; i < this.ballisticCount; i++) {
        const index = Math.min(i, monsters.length - 1);
        const monster = monsters[index];
        let position = { x: monster.position.x, y: FightPlayerMgr.Instance.getCoreByPlayerId(this.Owner.unit.id).position.y };
        if (this.Ability.Name == "SkinEffect1") {
          position = { x: FightConfig.Left + FightConfig.width / (this.ballisticCount - 1) * i, y: FightPlayerMgr.Instance.getCoreByPlayerId(this.Owner.unit.id).position.y };
        }
        const angle = 0;
        const scale = 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams) + this.Owner.GetAttributeCurrentValue(GAttrLib.WYD_WidthRange));
        const unitInfo = UnitLists[unitId];
        const velocity = getSpeed(angle);
        const speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.FlySpeedAdd));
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
          penetrateCount: this.Owner.GetAttributeCurrentValue(GAttrLib.Penetration),
        }
        const bullet = UnitFactory.createBullet(this.Owner, params);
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