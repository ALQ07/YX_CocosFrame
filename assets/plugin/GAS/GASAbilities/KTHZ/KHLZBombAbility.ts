import FightConfig from '../../../Fighting/FightConfig';
import Fighting from '../../../Fighting/Fighting';
import UnitBase from '../../../Fighting/UnitBase';
import UnitFactory from '../../../Fighting/UnitFactory';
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

export class KHLZBombAbility extends AbstractAbility {
  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new KHLZBombAbilitySpec(this, owner);
  }
}

class KHLZBombAbilitySpec extends AbilitySpec {
  private singleTime: number = ConstantList[53].Value2;
  private repeatTimer: number = 0;
  private repeatTimes: number = 0;
  private isShoot: boolean = false;
  protected AbilityTick(dt: number): void {
    this.shoot(dt);
  }

  private reSetCooldownTime = () => {
    const unitId = this.Ability.CumsomParams[0][0];
    const skillId = UnitLists[unitId].skillId;
    const skillCDMin = SkillList[skillId].skillCDMin / 1000;
    this.Ability.CooldownTime = Math.max(skillCDMin, this.Owner.GetAttributeCurrentValue(GAttrLib.KTHZ_CD) / 1000 * (1 - this.Owner.GetAttributeCurrentValue(GAttrLib.SkillCD_addp) - this.Owner.GetAttributeCurrentValue(GAttrLib.KTHZ_addp)));
  }

  shoot(dt: number) {
    if (!this.isShoot) return;
    const unitId = this.Ability.CumsomParams[0][0];
    const monsters = MonsterMgr.Instance.getAttackMonsters({ unitId, num: 1, asc: this.Owner, type: 0, oldTargets: [] });
    if (monsters.length == 0) return;
    const bombNum = unitId == 10006 ? 5 : 11;
    if (this.repeatTimer <= 0 && this.repeatTimes < bombNum) {
      this.repeatTimes++;
      this.repeatTimer += this.singleTime;
      const unitInfo = UnitLists[unitId];
      const monster = monsters[0];
      let scale = 1
      scale = scale * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams));
      const position = { x: monster.position.x, y: FightConfig.height / 2 + unitInfo.colliderParams[1] };
      const angle = getAngle(position, monster.position)
      const velocity = getSpeed(angle);
      let speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.SpeedAdd));
      if (unitInfo.type) {
        speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.FlySpeedAdd));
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
        reboundCount: Number.MAX_SAFE_INTEGER,
      }
      const bullet = UnitFactory.createBullet(this.Owner, params, { duration: Number.MAX_SAFE_INTEGER, period: Number.MAX_SAFE_INTEGER, delate: 0 }, false);
      bullet.targetPos = monster.position;
      bullet.target = monster;
      this.addMove(bullet);
    } else {
      this.repeatTimer -= dt;
    }
    if (this.repeatTimes == bombNum) {
      this.isShoot = false;
      this.repeatTimes = 0;
    }
  }

  public OnEnableAbility(): void {
    this.Owner.AttributeAggregators.get(GAttrLib.KTHZ_CD).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.KTHZ_addp).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
    // 前置监听
    const unitId = this.Ability.CumsomParams[0][0];
    const skillId = UnitLists[unitId].skillId;
    this.singleTime = SkillList[skillId].countSpeed / 1000;
    const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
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
        this.isShoot = true;
      }, this);
    });

    // 后续监听
    triggerGeData.data.forEach(arg => {
      FightEventMgr.Instance.Listen([`${arg.trigger}-${unitId}`], (key, msgdata: any) => {
        const self: UnitType = msgdata.self;
        const target: UnitType = msgdata.target;
        if (arg.options && !arg.options.test(msgdata, this)) return;
        this.Owner.ApplyGameplayEffectTo(arg.params[0] ? target.asc : this.Owner, GEffectLib.GameplayEffectMap[arg.geId].SharedInstance, undefined, { unit: self });
      }, this);
    });

    // FightEventMgr.Instance.Listen([`${FightEventList.TRIGGER_MAIM}-${unitId}`], (key, msgdata: any) => {
    //     msgdata.self.destory();
    // }, this)
  }

  // 空投移动到目的地
  addMove(bullet: UnitBase) {
    bullet.moveComponent.addMoveCallBack((dt: number) => {
      const speed = bullet.speed;
      if (bullet.targetPos && getDistance(bullet.targetPos, bullet.position) <= speed * dt) {
        Fighting.Instance.fightUI?.playHitAudio(bullet);
        FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_TARGETPOS}-${bullet.id}`, { self: bullet, target: bullet.target });
        bullet.targetPos = null;
        bullet.destory();
      }
    })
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


