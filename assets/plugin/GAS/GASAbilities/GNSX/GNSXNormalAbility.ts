import Fighting from "../../../Fighting/Fighting"
import UnitBase from "../../../Fighting/UnitBase"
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
import { GEffectLib } from "../../GASGen/GEffectLib"
import { SkillList } from "../../GASGen/GSkillLib"
import { TriggerGeList } from "../../GASGen/GTriggerGeLib"
import AbilitySpec from "../../Runtime/Ability/AbilitySpec"
import AbstractAbility from "../../Runtime/Ability/AbstractAbility"
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent"

export class GNSXNormalAbility extends AbstractAbility {
  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new GNSXNormalAbilitySpec(this, owner);
  }
}

class GNSXNormalAbilitySpec extends AbilitySpec {
  private shootEnd = false;
  private count: number = 0;
  private isUsed = false;
  private stayTime = 0;
  private maxStayTime = 0;

  protected AbilityTick(dt: number): void {
    this.shoot();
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
    this.Ability.CooldownTime = Math.max(skillCDMin, this.Owner.GetAttributeCurrentValue(GAttrLib.GNSX_CD) / 1000 * (1 - this.Owner.GetAttributeCurrentValue(GAttrLib.SkillCD_addp) - this.Owner.GetAttributeCurrentValue(GAttrLib.GNSX_CD_addp)));
  }

  skillUse() {
    this.isUsed = true;
    const unitId = this.Ability.CumsomParams[0][0];
    const unitInfo = UnitLists[unitId];
    FightEventMgr.Instance.Emit(FightEventList.TRIGGER_SKILL_USE, { self: this.Owner.unit, target: null, extra: { skillId: unitInfo.skillId } });
  }

  // 发射高能射线
  shoot() {
    if (this.shootEnd) return;
    const ballisticCount = 1;
    const unitId = this.Ability.CumsomParams[0][0];
    const monsters = MonsterMgr.Instance.getAttackMonsters({ unitId, num: 1, asc: this.Owner, type: 0, oldTargets: [] });
    if (monsters.length === 0) return;
    if (!this.isUsed) {
      this.skillUse();
    }
    for (let i = 0; i < ballisticCount; i++) {
      this.count++;
      const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
      const minAngle = -triggerGeData.unitParams[0] / 2;
      const monster = monsters[Math.min(i, monsters.length - 1)];
      const monsterPos = { x: monster.position.x, y: monster.position.y };
      const core = FightPlayerMgr.Instance.getCoreByPlayerId(this.Owner.unit.id);
      const position = core.position;
      const angle = getAngle(position, monsterPos);
      const scale = 1;
      const sizeScale = { x: 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams) + this.Owner.GetAttributeCurrentValue(GAttrLib.GNSX_WidthRange)), y: 1 };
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
        sizeScale,
        rotation: angle,
        targetPos: monsterPos,
        penetrateCount: Number.MAX_SAFE_INTEGER,
        reboundCount: Number.MAX_SAFE_INTEGER,
      }
      const period = this.Owner.GetAttributeCurrentValue(GAttrLib.GNSX_DamageInterval) / 1000;
      let duration = this.Owner.GetAttributeCurrentValue(GAttrLib.GNSX_OngoingCD) / 1000;
      if (this.Ability.Name == 'SDSX_NormalAbility') {
        duration = this.Owner.GetAttributeCurrentValue(GAttrLib.SDSX_OngoingCD) / 1000 + this.Owner.GetAttributeCurrentValue(GAttrLib.SDSX_OngoingCD_p) / 1000;
        params.rotation = minAngle;
      }
      this.maxStayTime = duration;
      this.stayTime = duration;
      const bullet = UnitFactory.createBullet(this.Owner, params, { duration, period, delate: 0 });
      this.transition(bullet, duration);
      if (this.Ability.Name == 'SDSX_NormalAbility') {
        this.addSwipe(bullet);
      }
    }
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

  private transition(bullet: UnitBase, duration: number) {
    let initialX = bullet.sizeScale.x;
    bullet.moveComponent.addMoveCallBack((dt: number) => {
      duration -= dt;
      if (duration <= 0.2) {
        bullet.sizeScale.x = Math.max(0, initialX * duration / 0.2);
      }
    })
  }

  // 扫荡能力
  private addSwipe(bullet: UnitBase): void {
    const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
    const minAngle = -triggerGeData.unitParams[0] / 2;
    const maxAngle = triggerGeData.unitParams[0] / 2;
    const angleSpeed = triggerGeData.unitParams[1]; // 角速度
    let changedelate = 0; // 当前延迟时间
    const maxDelay = triggerGeData.unitParams[2] / 1000; // 最大边界延迟时间
    bullet.angularVelocity = angleSpeed;
    bullet.moveComponent.addMoveCallBack((dt: number) => {
      if (changedelate > 0) {
        changedelate -= dt;
        return;
      }
      bullet.rotation += bullet.angularVelocity * dt;
      if (bullet.rotation >= maxAngle) {
        bullet.rotation = maxAngle;
        bullet.angularVelocity = -angleSpeed;
        changedelate = maxDelay;
      } else if (bullet.rotation <= minAngle) {
        bullet.rotation = minAngle;
        bullet.angularVelocity = angleSpeed;
        changedelate = maxDelay;
      }
    });
  }

  public OnEnableAbility(): void {
    this.Owner.AttributeAggregators.get(GAttrLib.GNSX_CD).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.GNSX_CD_addp).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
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

    FightEventMgr.Instance.Listen([`${FightEventList.TRIGGER_PERIOD}-${unitId}`], (key, msgdata: any) => {
      const self: UnitBullet = msgdata.self;
      const target: UnitType = msgdata.target;
      if (self.asc !== this.Owner) return;
      MonsterMgr.Instance.monsterList.forEach(monster => {
        if (ColliderMgr.Instance.isColliding(self.colliderComponent.collider, monster.colliderComponent.collider)) {
          self.colliderComponent.onTriggerEnter(monster);
        }
      });
    }, this);

    FightEventMgr.Instance.Listen([`${FightEventList.TRIGGER_TIMEOUT}-${unitId}`], (key, msgdata: any) => {
      const self: UnitBullet = msgdata.self;
      const target: UnitType = msgdata.target;
      if (self.asc !== this.Owner) return;
      this.count--;
      if (this.count === 0 && this.Ability.CumsomParams[0][3]) {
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
    this.Owner.AttributeAggregators.get(GAttrLib.GNSX_CD).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.GNSX_CD_addp).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
  }
}