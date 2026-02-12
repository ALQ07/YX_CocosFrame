import FightConfig from "../../../Fighting/FightConfig";
import { Random } from "../../../Fighting/Math";
import UnitFactory from "../../../Fighting/UnitFactory";
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { getAngle, getSpeed, UnitParams, UnitType } from "../../../FightUtils";
import { UnitLists } from "../../GASGen/GAbilityUnitLib";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { SkillList } from "../../GASGen/GSkillLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class QRFBNormalAbility extends AbstractAbility {
  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new QRFBNormalAbilitySpec(this, owner);
  }
}

class QRFBNormalAbilitySpec extends AbilitySpec {
  //发射频率
  private singleTime: number = this.Owner.GetAttributeCurrentValue(GAttrLib.QRFB_ShootInterval) / 1000;
  //发射实时剩余cd
  private repeatTimer: number = 0;
  //剩余总时长
  private totalTime: number = 0;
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
    const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
    if (!this.Ability.CumsomParams[0][3]) {
      if (this.totalTime === 0) {
        this.DoCost();
        this.DoCooldown();
      }
    }
    if (!this.isUsed) {
      this.skillUse();
    }
    this.repeatTimer -= dt;
    this.totalTime += dt;
    if (this.repeatTimer <= 0) { //发射条件
      const monsters = MonsterMgr.Instance.getAttackMonsters({ unitId, num: 1, asc: this.Owner, type: 0, oldTargets: [] });
      const pos = monsters[0] ? monsters[0].position : { x: Random.getUniformInt(0, FightConfig.width / 2), y: FightConfig.height / 2 };
      this.repeatTimer = this.repeatTimer + this.singleTime;
      const startArea = Random.getUniformInt(0, 2);
      // 默认底边
      let position = { x: Random.getUniformInt(0, FightConfig.width / 2), y: -FightConfig.height / 2 };
      // 左下区域
      if (startArea == 1) {
        position = { x: Random.getUniformInt(-triggerGeData.unitParams[0], -FightConfig.width / 2), y: Random.getUniformInt(0, -triggerGeData.unitParams[1]) };
      }
      // 右下区域
      if (startArea == 2) {
        position = { x: Random.getUniformInt(triggerGeData.unitParams[0], FightConfig.width / 2), y: Random.getUniformInt(0, -triggerGeData.unitParams[1]) };
      }
      const angle = getAngle(position, pos);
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
    const duration = this.Owner.GetAttributeCurrentValue(GAttrLib.QRFB_Duration) / 1000;
    if (this.totalTime > duration) {
      if (!this.Ability.CumsomParams[0][3]) {
        this.DoCost();
        this.DoCooldown();
      }
      this.TryCancelAbility();
      this.repeatTimer = 0;
      this.totalTime = 0;
      this.isUsed = false;
    }
  }

  public CancelAbility(): void {

  }

  public ActivateAbility(): void {
    this.reSetCooldownTime();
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