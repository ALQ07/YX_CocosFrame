import UnitFactory from "../../../Fighting/UnitFactory";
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

export class YSQRNormalAbility extends AbstractAbility {
  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new YSQRNormalAbilitySpec(this, owner);
  }
}

class YSQRNormalAbilitySpec extends AbilitySpec {
  //发射频率
  private singleTime: number = ConstantList[53].Value2;
  //发射实时剩余cd
  private repeatTimer: number = 0;
  //已发射次数
  private repeatTimes: number = 0;
  //是否使用
  private isUsed: boolean = false;

  protected AbilityTick(dt: number): void {
    this.shoot(dt);
  }

  skillUse() {
    this.isUsed = true;
    const unitId = this.Ability.CumsomParams[0][0];
    const unitInfo = UnitLists[unitId];
    FightEventMgr.Instance.Emit(FightEventList.TRIGGER_SKILL_USE, { self: this.Owner.unit, target: null, extra: { skillId: unitInfo.skillId } });
  }

  //发射气刃
  private shoot(dt: number) {
    const unitId = this.Ability.CumsomParams[0][0];
    const repeatShootCount = this.Owner.GetAttributeCurrentValue(GAttrLib.YSQR_RepeatCount); // 连发数量
    if (this.repeatTimer <= 0 && this.repeatTimes < repeatShootCount) { //发射条件
      const monsters = MonsterMgr.Instance.getAttackMonsters({ unitId, num: 1, asc: this.Owner, type: this.repeatTimes == 0 ? 0 : 1, oldTargets: [] });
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
      const ballisticCount = this.Owner.GetAttributeCurrentValue(GAttrLib.YSQR_GunShootCount); // 弹道数量
      this.repeatTimer = this.repeatTimer + this.singleTime;
      this.repeatTimes++;
      const index = Math.min(this.repeatTimes - 1, monsters.length - 1);
      const monster = monsters[index];
      const monsterPos = { x: monster.position.x, y: monster.position.y };
      let position = FightPlayerMgr.Instance.getCoreByPlayerId(this.Owner.unit.id).position;
      for (let i = 0; i < ballisticCount; i++) {
        const offset = (i % 2 === 0 ? -1 : 1) * Math.ceil(i / 2) * 15;
        const angle = getAngle(position, monsterPos) + offset;
        const scale = 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.YSQR_Volume));
        const unitInfo = UnitLists[unitId];
        const velocity = getSpeed(angle);
        let speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.SpeedAdd));
        if (unitInfo.type) {
          speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.FlySpeedAdd));
        }
        const size = { width: unitInfo.colliderParams[0], height: unitInfo.colliderParams[1] };
        const params: UnitParams = {
          id: unitId,
          name: unitInfo.desc,
          position: position,
          size: size,
          scale: scale,
          velocity: velocity,
          speed: speed,
          rotation: angle,
          penetrateCount: this.Owner.GetAttributeCurrentValue(GAttrLib.Penetration) + this.Owner.GetAttributeCurrentValue(GAttrLib.YSQR_Penetration),
          reboundCount: Number.MAX_SAFE_INTEGER,
        }
        const bullet = UnitFactory.createBullet(this.Owner, params);
      }
    } else {
      this.repeatTimer -= dt;
    }
    if (this.repeatTimes == repeatShootCount) {
      if (this.Ability.CumsomParams[0][3]) {
        this.DoCost();
        this.DoCooldown();
      }
      this.TryCancelAbility();
      this.repeatTimer = 0;
      this.repeatTimes = 0;
      this.isUsed = false;
    }
  }

  public ActivateAbility(): void {
    this.reSetCooldownTime();
  }

  public CancelAbility(): void {

  }

  public EndAbility(): void {
    this.Owner.AttributeAggregators.get(GAttrLib.YSQR_CD).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.YSQR_CD_addp).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
  }

  public OnEnableAbility(): void {
    this.Owner.AttributeAggregators.get(GAttrLib.YSQR_CD).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.YSQR_CD_addp).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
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

  private reSetCooldownTime = () => {
    const unitId = this.Ability.CumsomParams[0][0];
    const skillId = UnitLists[unitId].skillId;
    const skillCDMin = SkillList[skillId].skillCDMin / 1000;
    this.Ability.CooldownTime = Math.max(skillCDMin, this.Owner.GetAttributeCurrentValue(GAttrLib.YSQR_CD) / 1000 * (1 - this.Owner.GetAttributeCurrentValue(GAttrLib.SkillCD_addp) - this.Owner.GetAttributeCurrentValue(GAttrLib.YSQR_CD_addp)));
  }

}