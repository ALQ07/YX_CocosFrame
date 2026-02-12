import UnitFactory from "../../../Fighting/UnitFactory";
import UnitMonster from "../../../Fighting/Units/UnitMonster";
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { FightPlayerMgr } from "../../../FightMgr/FightPlayerMgr/FightPlayerMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { getAngle, getSpeed, UnitParams, UnitType } from "../../../FightUtils";
import { UnitLists } from "../../GASGen/GAbilityUnitLib";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { ConstantList } from "../../GASGen/GConstantLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { SkillList } from "../../GASGen/GSkillLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class GBDNormalAbility extends AbstractAbility {

  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new GBDNormalAbilitySpec(this, owner);
  }
}

class GBDNormalAbilitySpec extends AbilitySpec {
  private singleTime: number = ConstantList[53].Value2;
  private repeatTimer: number = 0;
  private repeatTimes: number = 0;
  private isUsed: boolean = false;
  private oldTargets: UnitMonster[] = [];

  protected AbilityTick(dt: number): void {
    this.shoot(dt);
  }

  private reSetCooldownTime = () => {
    const unitId = this.Ability.CumsomParams[0][0];
    const skillId = UnitLists[unitId].skillId;
    const skillCDMin = SkillList[skillId].skillCDMin / 1000;
    this.Ability.CooldownTime = Math.max(skillCDMin, this.Owner.GetAttributeCurrentValue(GAttrLib.GBD_CD) / 1000 * (1 - this.Owner.GetAttributeCurrentValue(GAttrLib.SkillCD_addp) - this.Owner.GetAttributeCurrentValue(GAttrLib.GBD_CD_addp)));
  }

  skillUse() {
    this.isUsed = true;
    const unitId = this.Ability.CumsomParams[0][0];
    const unitInfo = UnitLists[unitId];
    FightEventMgr.Instance.Emit(FightEventList.TRIGGER_SKILL_USE, { self: this.Owner.unit, target: null, extra: { skillId: unitInfo.skillId } });
  }

  // 发射GBD
  shoot(dt: number) {
    const unitId = this.Ability.CumsomParams[0][0];
    const repeatShootCount = this.Owner.GetAttributeCurrentValue(GAttrLib.GBD_RepeatCount);
    if (this.repeatTimer <= 0 && this.repeatTimes < repeatShootCount) {
      const monsters = MonsterMgr.Instance.getAttackMonsters({ unitId, num: 1, asc: this.Owner, type: this.repeatTimes == 0 ? 0 : 1, oldTargets: this.oldTargets });
      if (monsters.length === 0) return;
      if (!this.Ability.CumsomParams[0][3]) {
        if (this.repeatTimes === 0) {
          this.DoCost();
          this.DoCooldown();
        }
      }
      if (!this.isUsed) {
        this.skillUse();
      }
      this.repeatTimer = this.repeatTimer + this.singleTime;
      this.repeatTimes++;
      const monster = monsters[0];
      this.oldTargets.push(monster);
      const monsterPos = { x: monster.position.x, y: monster.position.y };
      const ballisticCount = this.Owner.GetAttributeCurrentValue(GAttrLib.GBD_GunShootCount);
      for (let j = 0; j < ballisticCount; j++) {
        const offset = (j % 2 === 0 ? -1 : 1) * Math.ceil(j / 2) * 10;
        const pos = { x: monsterPos.x + offset, y: monsterPos.y };
        let position = FightPlayerMgr.Instance.getCoreByPlayerId(this.Owner.unit.id).position;
        const angle = getAngle(position, pos) + offset;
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
          penetrateCount: this.Owner.GetAttributeCurrentValue(GAttrLib.Penetration) + this.Owner.GetAttributeCurrentValue(GAttrLib.GBD_Penetration),
          returnCount: this.Owner.GetAttributeCurrentValue(GAttrLib.GBD_BackTimes),
        }
        const bullet = UnitFactory.createBullet(this.Owner, params);
      }
    } else {
      this.repeatTimer -= dt;
    }
    if (this.repeatTimes === repeatShootCount) {
      if (this.Ability.CumsomParams[0][3]) {
        this.DoCost();
        this.DoCooldown();
      }
      this.TryCancelAbility();
      this.repeatTimes = 0;
      this.repeatTimer = 0;
      this.oldTargets = [];
      this.isUsed = false;
    }
  }

  public OnEnableAbility(): void {
    this.Owner.AttributeAggregators.get(GAttrLib.GBD_CD).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.GBD_CD_addp).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
    // 后续监听
    const unitId = this.Ability.CumsomParams[0][0];
    const skillId = UnitLists[unitId].skillId;
    this.singleTime = SkillList[skillId].countSpeed / 1000;
    const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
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
    this.reSetCooldownTime();
  }

  public CancelAbility(): void {

  }
  public EndAbility(): void {
    this.Owner.AttributeAggregators.get(GAttrLib.GBD_CD).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.GBD_CD_addp).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
  }
}