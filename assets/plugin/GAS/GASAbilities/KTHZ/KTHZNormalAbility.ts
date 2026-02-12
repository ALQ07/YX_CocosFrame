import FightConfig from '../../../Fighting/FightConfig';
import Fighting from '../../../Fighting/Fighting';
import UnitBase from '../../../Fighting/UnitBase';
import UnitFactory from '../../../Fighting/UnitFactory';
import UnitMonster from '../../../Fighting/Units/UnitMonster';
import { FightEventList } from '../../../FightMgr/FightEventMgr/FightEventList';
import FightEventMgr from '../../../FightMgr/FightEventMgr/FightEventMgr';
import { MonsterMgr } from '../../../FightMgr/MonsterMgr/MonsterMgr';
import { getAngle, getDistance, getSpeed, UnitParams, UnitType } from '../../../FightUtils';
import { UnitLists } from '../../GASGen/GAbilityUnitLib';
import { GAttrLib } from '../../GASGen/GAttrLib';
import { ConstantList } from '../../GASGen/GConstantLib';
import { GEffectLib } from '../../GASGen/GEffectLib';
import { SkillList } from '../../GASGen/GSkillLib';
import { TriggerGeList } from '../../GASGen/GTriggerGeLib';
import AbilitySpec from '../../Runtime/Ability/AbilitySpec';
import AbstractAbility from '../../Runtime/Ability/AbstractAbility';
import AbilitySystemComponent from '../../Runtime/Component/AbilitySystemComponent';

export class KTHZNormalAbility extends AbstractAbility {
  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new KTHZNormalAbilitySpec(this, owner);
  }
}

class KTHZNormalAbilitySpec extends AbilitySpec {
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
    this.Ability.CooldownTime = Math.max(skillCDMin, this.Owner.GetAttributeCurrentValue(GAttrLib.KTHZ_CD) / 1000 * (1 - this.Owner.GetAttributeCurrentValue(GAttrLib.SkillCD_addp) - this.Owner.GetAttributeCurrentValue(GAttrLib.KTHZ_addp)));
  }

  skillUse() {
    this.isUsed = true;
    const unitId = this.Ability.CumsomParams[0][0];
    const unitInfo = UnitLists[unitId];
    FightEventMgr.Instance.Emit(FightEventList.TRIGGER_SKILL_USE, { self: this.Owner.unit, target: null, extra: { skillId: unitInfo.skillId } });
  }

  shoot(dt: number) {
    const unitId = this.Ability.CumsomParams[0][0];
    const repeatZJCCount = this.Owner.GetAttributeCurrentValue(GAttrLib.KTHZ_RepeatCount);
    if (this.repeatTimer <= 0 && this.repeatTimes < repeatZJCCount) {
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
      const monsterPos = { x: monster.position.x, y: monster.position.y - 50 };
      let position = { x: monsterPos.x, y: FightConfig.height / 2 };
      const angle = getAngle(position, monsterPos);
      const scale = 1 * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams));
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
        groupIndex: [this.repeatTimes, repeatZJCCount],
        position,
        velocity,
        speed,
        size,
        scale,
        rotation: angle,
        target: monster,
        targetPos: monsterPos,
        penetrateCount: Number.MAX_SAFE_INTEGER,
        reboundCount: Number.MAX_SAFE_INTEGER,
      }
      const plane = UnitFactory.createBullet(this.Owner, params, { duration: Number.MAX_SAFE_INTEGER, period: 0.1, delate: 0 }, false);
      this.addMove(plane);
    } else {
      this.repeatTimer -= dt;
    }
    if (this.repeatTimes === repeatZJCCount) {
      if (this.Ability.CumsomParams[0][3]) {
        this.DoCost();
        this.DoCooldown();
      }
      this.TryCancelAbility();
      this.repeatTimes = 0;
      this.repeatTimer = 0;
      this.isUsed = false;
      this.oldTargets = [];
    }
  }

  // 空投移动到目的地
  addMove(bullet: UnitBase) {
    bullet.moveComponent.addMoveCallBack((dt: number) => {
      const speed = bullet.speed;
      if (bullet.active && bullet.targetPos && getDistance(bullet.position, bullet.targetPos) <= dt * speed) {
        Fighting.Instance.fightUI?.playHitAudio(bullet);
        FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_TARGETPOS}-${bullet.id}`, { self: bullet, target: bullet.target });
        bullet.targetPos = null;
        bullet.target = null;
        bullet.destory();
      }
    })
  }

  public OnEnableAbility(): void {
    this.Owner.AttributeAggregators.get(GAttrLib.KTHZ_CD).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.KTHZ_addp).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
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
    this.Owner.AttributeAggregators.get(GAttrLib.KTHZ_CD).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.KTHZ_addp).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
  }
}


