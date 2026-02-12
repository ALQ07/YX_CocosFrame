import Fighting from "../../../Fighting/Fighting"
import UnitFactory from "../../../Fighting/UnitFactory"
import UnitBullet from "../../../Fighting/Units/UnitBullet"
import { ColliderMgr } from "../../../FightMgr/ColliderMgr/ColliderMgr"
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList"
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr"
import { FightPlayerMgr } from "../../../FightMgr/FightPlayerMgr/FightPlayerMgr"
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr"
import { getAngle, getSpeed, UnitParams, UnitType } from "../../../FightUtils"
import { UnitLists } from "../../GASGen/GAbilityUnitLib"
import { GAttrLib } from "../../GASGen/GAttrLib"
import { ConstantList } from "../../GASGen/GConstantLib"
import { GEffectLib } from "../../GASGen/GEffectLib"
import { SkillList } from "../../GASGen/GSkillLib"
import { TriggerGeList } from "../../GASGen/GTriggerGeLib"
import AbilitySpec from "../../Runtime/Ability/AbilitySpec"
import AbstractAbility from "../../Runtime/Ability/AbstractAbility"
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent"

export class WRJNormalAbility extends AbstractAbility {
  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new WRJNormalAbilitySpec(this, owner);
  }
}

class WRJNormalAbilitySpec extends AbilitySpec {
  private shootEnd: boolean = false;
  private singleTime: number = ConstantList[53].Value2;
  private repeatTimer: number = 0;
  private repeatTimes: number = 0;
  private count: number = 0; // 计数发射次数
  private stayTime = 0;
  private maxStayTime = 0;
  private isUsed: boolean = false;

  protected AbilityTick(dt: number): void {
    this.shoot(dt);
    if (this.stayTime > 0 && this.Owner === FightPlayerMgr.Instance.getPlayerAscByPlayerId(Fighting.Instance.playerId)) {
      this.stayTime = Math.max(0, this.stayTime - dt);
      const unitId = this.Ability.CumsomParams[0][0];
      const unitInfo = UnitLists[unitId];
      Fighting.Instance.skillStayProgress[unitInfo.skillId] = this.stayTime / this.maxStayTime;
    }
  }

  private reSetCooldownTime = () => {
    const unitId = this.Ability.CumsomParams[0][0];
    const skillId = UnitLists[unitId].skillId;
    const skillCDMin = SkillList[skillId].skillCDMin / 1000;
    this.Ability.CooldownTime = Math.max(skillCDMin, this.Owner.GetAttributeCurrentValue(GAttrLib.WRJCJ_CD) / 1000 * (1 - this.Owner.GetAttributeCurrentValue(GAttrLib.SkillCD_addp) - this.Owner.GetAttributeCurrentValue(GAttrLib.WRJCJ_CD_addp)));
  }

  skillUse() {
    this.isUsed = true;
    const unitId = this.Ability.CumsomParams[0][0];
    const unitInfo = UnitLists[unitId];
    FightEventMgr.Instance.Emit(FightEventList.TRIGGER_SKILL_USE, { self: this.Owner.unit, target: null, extra: { skillId: unitInfo.skillId } });
  }

  // 发射
  shoot(dt: number) {
    if (this.shootEnd) return;
    const unitId = this.Ability.CumsomParams[0][0];
    const repeatWRJCount = this.Owner.GetAttributeCurrentValue(GAttrLib.WRJCJ_amount);
    if (this.repeatTimer <= 0 && this.repeatTimes < repeatWRJCount) {
      const monsters = MonsterMgr.Instance.getAttackMonsters({ unitId, num: 1, asc: this.Owner, type: this.repeatTimes == 0 ? 0 : 1, oldTargets: [] });
      if (monsters.length === 0) return;
      if (!this.isUsed) {
        this.skillUse();
      }
      this.repeatTimer = this.repeatTimer + this.singleTime;
      this.repeatTimes++;
      this.count++;
      const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
      const monster = monsters[0];
      const monsterPos = { x: monster.position.x, y: monster.position.y };
      const position = monsterPos;
      const angle = monsters[1] ? getAngle(position, monsters[1].position) : -90;
      const scale = 1 + this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[0]) + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams);
      const unitInfo = UnitLists[unitId];
      const velocity = getSpeed(angle);
      let speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.SpeedAdd) + this.Owner.GetAttributeCurrentValue(GAttrLib.WRJCJ_MoveSpeed_addp));
      if (unitInfo.type) {
        speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.FlySpeedAdd) + this.Owner.GetAttributeCurrentValue(GAttrLib.WRJCJ_MoveSpeed_addp));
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
        penetrateCount: Number.MAX_SAFE_INTEGER,
        reboundCount: 999,
      }
      const duration = this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[1]) / 1000;
      this.maxStayTime = duration;
      this.stayTime = duration;
      const period = triggerGeData.unitParams[2] / 1000;
      const delate = triggerGeData.unitParams[3] / 1000;
      const bullet = UnitFactory.createBullet(this.Owner, params, { duration, period, delate }, false);
      this.reboundAddSpeed(bullet);
    } else {
      this.repeatTimer -= dt;
    }
    if (this.repeatTimes === repeatWRJCount) {
      this.repeatTimes = 0;
      this.repeatTimer = 0;
      this.shootEnd = true;
      if (!this.Ability.CumsomParams[0][3]) {
        this.DoCost();
        this.DoCooldown();
        this.TryCancelAbility();
        this.shootEnd = false;
        this.count = 0;
        this.isUsed = false;
      }
    }

  }

  private reboundAddSpeed(bullet: UnitBullet) {
    bullet.moveComponent.addMoveCallBack(() => {
      bullet.speedAdd = this.Owner.GetAttributeCurrentValue(GAttrLib.WRJCJ_speed_p) * bullet.moveComponent.reboundCount;
    });
  }

  public OnEnableAbility(): void {
    this.Owner.AttributeAggregators.get(GAttrLib.WRJCJ_CD).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.WRJCJ_CD_addp).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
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

    FightEventMgr.Instance.Listen([`${FightEventList.TRIGGER_PERIOD}-${unitId}`], (key, msgdata: any) => {
      const self: UnitBullet = msgdata.self;
      const target: UnitType = msgdata.target;
      if (self.asc !== this.Owner) return;
      let count = 0;
      MonsterMgr.Instance.monsterList.forEach(monster => {
        if (ColliderMgr.Instance.isColliding(self.colliderComponent.collider, monster.colliderComponent.collider)) {
          self.colliderComponent.onTriggerEnter(monster);
          count += 1;
        }
      });
      if (count === 0) {
        self.speedScale = 1;
      }
      if (count === 1) {
        self.speedScale = 0.9;
      }
      if (count === 2) {
        self.speedScale = 0.8;
      }
      if (count >= 3) {
        self.speedScale = 0.7;
      }

    }, this);

    FightEventMgr.Instance.Listen([`${FightEventList.TRIGGER_TIMEOUT}-${unitId}`], (key, msgdata: any) => {
      const self: UnitBullet = msgdata.self;
      const target: UnitType = msgdata.target;
      if (self.asc !== this.Owner) return;
      this.count--;
      if (this.count == 0 && this.Ability.CumsomParams[0][3]) {
        this.DoCost();
        this.DoCooldown();
        this.TryCancelAbility();
        this.shootEnd = false;
        this.isUsed = false;
      }
    }, this);
  }
  public ActivateAbility(): void {
    this.reSetCooldownTime();
  }
  public CancelAbility(): void {

  }
  public EndAbility(): void {
    this.Owner.AttributeAggregators.get(GAttrLib.WRJCJ_CD).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.WRJCJ_CD_addp).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
  }
}