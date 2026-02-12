import Fighting from "../../../Fighting/Fighting"
import UnitFactory from "../../../Fighting/UnitFactory"
import UnitBullet from "../../../Fighting/Units/UnitBullet"
import { ColliderMgr } from "../../../FightMgr/ColliderMgr/ColliderMgr"
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList"
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr"
import { FightPlayerMgr } from "../../../FightMgr/FightPlayerMgr/FightPlayerMgr"
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr"
import { getAngle, getDistance, getSpeed, UnitParams, UnitType } from "../../../FightUtils"
import { UnitLists } from "../../GASGen/GAbilityUnitLib"
import { GAttrLib } from "../../GASGen/GAttrLib"
import { GEffectLib } from "../../GASGen/GEffectLib"
import { SkillList } from "../../GASGen/GSkillLib"
import { TriggerGeList } from "../../GASGen/GTriggerGeLib"
import AbilitySpec from "../../Runtime/Ability/AbilitySpec"
import AbstractAbility from "../../Runtime/Ability/AbstractAbility"
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent"

export class ZDJGNormalAbility extends AbstractAbility {
  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new ZDJGNormalAbilitySpec(this, owner);
  }
}

class ZDJGNormalAbilitySpec extends AbilitySpec {
  private shootEnd: boolean = false;
  private count: number = 0;
  private stayTime = 0;
  private maxStayTime = 0;
  private isUsed: boolean = false;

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
    this.Ability.CooldownTime = Math.max(skillCDMin, this.Owner.GetAttributeCurrentValue(GAttrLib.ZDJG_CD) / 1000 * (1 - this.Owner.GetAttributeCurrentValue(GAttrLib.SkillCD_addp) - this.Owner.GetAttributeCurrentValue(GAttrLib.ZDJG_CD_addp)));
  }

  skillUse() {
    this.isUsed = true;
    const unitId = this.Ability.CumsomParams[0][0];
    const unitInfo = UnitLists[unitId];
    FightEventMgr.Instance.Emit(FightEventList.TRIGGER_SKILL_USE, { self: this.Owner.unit, target: null, extra: { skillId: unitInfo.skillId } });
  }

  // 发射制导激光
  shoot() {
    if (this.shootEnd) return;
    const ballisticCount = 1;
    const unitId = this.Ability.CumsomParams[0][0];
    const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
    const monsters = MonsterMgr.Instance.getAttackMonsters({ unitId, num: 1, asc: this.Owner, type: 0, oldTargets: [] });
    if (monsters.length === 0) return;
    if (!this.isUsed) {
      this.skillUse();
    }
    for (let i = 0; i < ballisticCount; i++) {
      this.count++;
      const monster = monsters[Math.min(i, monsters.length - 1)];
      const monsterPos = { x: monster.position.x, y: monster.position.y + monster.size.height / 2 };
      const core = FightPlayerMgr.Instance.getCoreByPlayerId(this.Owner.unit.id);
      const position = core.position;
      const angle = getAngle(position, monsterPos);
      const scale = 1;
      const sizeScale = { x: 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams) + this.Owner.GetAttributeCurrentValue(GAttrLib.ZDJG_WidthRange)), y: 1 };
      const unitInfo = UnitLists[unitId];
      const velocity = getSpeed(angle);
      const speed = unitInfo.moveParams[0];
      const height = getDistance(position, monsterPos);
      const size = { width: unitInfo.colliderParams[0], height: unitInfo.colliderParams[1] * height };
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
        target: monster,
        targetPos: monsterPos,
        penetrateCount: Number.MAX_SAFE_INTEGER,
        reboundCount: Number.MAX_SAFE_INTEGER,
      }
      const period = this.Owner.GetAttributeCurrentValue(GAttrLib.ZDJG_DamageInterval) / 1000;
      const duration = this.Owner.GetAttributeCurrentValue(GAttrLib.ZDJG_OngoingCD) / 1000;
      this.maxStayTime = duration;
      this.stayTime = duration;
      const bullet = UnitFactory.createBullet(this.Owner, params, { duration, period, delate: 0, period2: triggerGeData.unitParams[0] / 1000, delate2: 0 }, false);
      this.addFocuse(bullet);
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

  // 制导能力
  private addFocuse(bullet: UnitBullet): void {
    bullet.moveComponent.addMoveCallBack((dt: number) => {
      const unitId = this.Ability.CumsomParams[0][0];
      if (!bullet.target || (bullet.target && !bullet.target.active)) {
        const monsters = MonsterMgr.Instance.getAttackMonsters({ unitId, num: 1, asc: this.Owner, self: bullet, target: bullet.target, targetPos: bullet.targetPos, type: 2, oldTargets: [] });
        if (monsters.length > 0) {
          bullet.target = monsters[0];
        } else {
          bullet.target = null;
        }
      }
      if (bullet.target) {
        const nowTargetPos = { x: bullet.target.position.x, y: bullet.target.position.y + bullet.target.size.height / 2 };
        const distance = getDistance(bullet.targetPos, nowTargetPos);
        const changeSpeed = this.Owner.GetAttributeCurrentValue(GAttrLib.ZDJG_FoundSpeed);
        if (distance < changeSpeed * dt) return;
        const velocity = getSpeed(getAngle(bullet.targetPos, nowTargetPos));
        const temp = {
          x: bullet.targetPos.x + velocity.x * changeSpeed * dt,
          y: bullet.targetPos.y + velocity.y * changeSpeed * dt,
        }
        bullet.targetPos = temp;
        const angel = getAngle(bullet.position, temp);
        const height = getDistance(bullet.position, temp);
        bullet.rotation = angel;
        bullet.size = {
          width: bullet.size.width,
          height: height,
        };
      } else {
        bullet.destory();
        this.count--;
        if (this.count === 0) {
          this.DoCost();
          this.DoCooldown();
          this.TryCancelAbility();
          this.shootEnd = false;
          this.isUsed = false;
          this.stayTime = 0;
          const unitId = this.Ability.CumsomParams[0][0];
          const unitInfo = UnitLists[unitId];
          Fighting.Instance.skillStayProgress[unitInfo.skillId] = this.stayTime / this.maxStayTime;
          return;
        }
      }
    });
  }

  public OnEnableAbility(): void {
    this.Owner.AttributeAggregators.get(GAttrLib.ZDJG_CD).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.ZDJG_CD_addp).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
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
      if (ColliderMgr.Instance.isColliding(self.colliderComponent.collider, self.target.colliderComponent.collider)) {
        self.hitTarget(FightEventList.TRIGGER_MAIM, self.target);
        if (!self.target.isDead) {
          MonsterMgr.Instance.monsterList.forEach(monster => {
            if (monster !== self.target) {
              if (ColliderMgr.Instance.isColliding(self.colliderComponent.collider, monster.colliderComponent.collider)) {
                self.colliderComponent.onTriggerEnter(monster);
              }
            }
          });
        }
      }
    });

    FightEventMgr.Instance.Listen([`${FightEventList.TRIGGER_PERIOD2}-${unitId}`], (key, msgdata: any) => {
      const self: UnitBullet = msgdata.self;
      const target: UnitType = msgdata.target;
      if (self.asc !== this.Owner) return;
      if (ColliderMgr.Instance.isColliding(self.colliderComponent.collider, self.target.colliderComponent.collider)) {
        self.hitTarget(FightEventList.TRIGGER_SPECIAL, self.target);
      }
    });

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
        this.stayTime = 0;
      }
    }, this);
  }
  public ActivateAbility(): void {
    this.reSetCooldownTime();
  }
  public CancelAbility(): void {

  }
  public EndAbility(): void {
    this.Owner.AttributeAggregators.get(GAttrLib.ZDJG_CD).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.ZDJG_CD_addp).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
  }
}