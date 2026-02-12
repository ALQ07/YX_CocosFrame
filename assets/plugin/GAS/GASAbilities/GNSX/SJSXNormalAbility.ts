import UnitFactory from "../../../Fighting/UnitFactory"
import { ColliderMgr } from "../../../FightMgr/ColliderMgr/ColliderMgr"
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList"
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr"
import { FightPlayerMgr } from "../../../FightMgr/FightPlayerMgr/FightPlayerMgr"
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr"
import { getAngle, getSpeed, UnitParams, UnitType } from "../../../FightUtils"
import { UnitLists } from "../../GASGen/GAbilityUnitLib"
import { GAttrLib } from "../../GASGen/GAttrLib"
import { GEffectLib } from "../../GASGen/GEffectLib"
import { SkillList } from "../../GASGen/GSkillLib"
import { TriggerGeList } from "../../GASGen/GTriggerGeLib"
import AbilitySpec from "../../Runtime/Ability/AbilitySpec"
import AbstractAbility from "../../Runtime/Ability/AbstractAbility"
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent"

export class SJSXNormalAbility extends AbstractAbility {
  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new SJSXNormalAbilitySpec(this, owner);
  }
}

class SJSXNormalAbilitySpec extends AbilitySpec {
  private singleTime: number = this.Owner.GetAttributeCurrentValue(GAttrLib.SJSX_AppearInterval) / 1000; // 间隔时间
  private delate: number = 0.3;   // 延迟
  private repeatTimer: number = 0.3;  // 间隔时长
  private totalTime: number = 0;  // 总时间
  private showtime: number = 0.1; // 显示时间
  private isUsed = false;

  protected AbilityTick(dt: number): void {
    this.shoot(dt);
  }

  private reSetCooldownTime = () => {
    const unitId = this.Ability.CumsomParams[0][0];
    const skillId = UnitLists[unitId].skillId;
    const skillCDMin = SkillList[skillId].skillCDMin / 1000;
    this.Ability.CooldownTime = Math.max(skillCDMin, this.Owner.GetAttributeCurrentValue(GAttrLib.GNSX_CD) / 1000 * (1 - this.Owner.GetAttributeCurrentValue(GAttrLib.SkillCD_addp) - this.Owner.GetAttributeCurrentValue(GAttrLib.GNSX_CD_addp)));
  }

  skillUse() {
    this.isUsed = true;
    const unitId = this.Ability.CumsomParams[0][0];
    const unitInfo = UnitLists[unitId];
    FightEventMgr.Instance.Emit(FightEventList.TRIGGER_SKILL_USE, { self: this.Owner.unit, target: null, extra: { skillId: unitInfo.skillId } });
  }

  // 发射闪击射线
  shoot(dt: number) {
    const unitId = this.Ability.CumsomParams[0][0];
    this.totalTime += dt;
    if (this.repeatTimer <= 0) {
      const ballisticCount = 2;
      const monsters = MonsterMgr.Instance.getAttackMonsters({ unitId, num: ballisticCount, asc: this.Owner, type: 0, oldTargets: [] });
      if (monsters.length === 0) return;
      if (this.totalTime === 0) {
        if (!this.Ability.CumsomParams[0][3]) {
          this.DoCost();
          this.DoCooldown();
        }
      }
      if (!this.isUsed) {
        this.skillUse();
      }
      this.repeatTimer = this.repeatTimer + this.singleTime;
      for (let i = 0; i < ballisticCount; i++) {
        const monster = monsters[i] ? monsters[i] : monsters[monsters.length - 1];
        const monsterPos = { x: monster.position.x, y: monster.position.y };
        const core = FightPlayerMgr.Instance.getCoreByPlayerId(this.Owner.unit.id);
        const position = core.position;
        const angle = getAngle(position, monsterPos);
        const scale = 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams));
        const unitInfo = UnitLists[unitId];
        const velocity = getSpeed(angle);
        const speed = unitInfo.moveParams[0];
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
          reboundCount: Number.MAX_SAFE_INTEGER,
        }
        const period = Number.MAX_SAFE_INTEGER;
        const duration = this.showtime;
        const delate = 0;
        const bullet = UnitFactory.createBullet(this.Owner, params, { duration, period, delate });
        this.addHit(bullet);
      }
    } else {
      this.repeatTimer -= dt;
    }
    const dr = this.Owner.GetAttributeCurrentValue(GAttrLib.GNSX_OngoingCD) / 1000;
    if (this.totalTime > dr) {
      if (!this.Ability.CumsomParams[0][3]) {
        this.DoCost();
        this.DoCooldown();
      }
      this.TryCancelAbility();
      this.totalTime = 0;
      this.repeatTimer = this.delate;
      this.isUsed = false;
    }
  }

  // 命中能力
  private addHit(bullet: UnitType): void {
    MonsterMgr.Instance.monsterList.forEach(monster => {
      if (ColliderMgr.Instance.isColliding(bullet.colliderComponent.collider, monster.colliderComponent.collider)) {
        bullet.colliderComponent.onTriggerEnter(monster);
        monster.colliderComponent.onTriggerEnter(bullet);
      }
    });
  }

  public OnEnableAbility(): void {
    this.Owner.AttributeAggregators.get(GAttrLib.GNSX_CD).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.GNSX_CD_addp).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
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
    this.Owner.AttributeAggregators.get(GAttrLib.GNSX_CD).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.GNSX_CD_addp).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
  }
}