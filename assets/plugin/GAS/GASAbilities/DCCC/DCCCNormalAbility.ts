import UnitFactory from "../../../Fighting/UnitFactory";
import UnitMonster from "../../../Fighting/Units/UnitMonster";
import { ColliderMgr } from "../../../FightMgr/ColliderMgr/ColliderMgr";
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr";
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr";
import { UnitParams, UnitType } from "../../../FightUtils";
import { UnitLists } from "../../GASGen/GAbilityUnitLib";
import { GAttrLib } from "../../GASGen/GAttrLib";
import { ConstantList } from "../../GASGen/GConstantLib";
import { GEffectLib } from "../../GASGen/GEffectLib";
import { SkillList } from "../../GASGen/GSkillLib";
import { TriggerGeList } from "../../GASGen/GTriggerGeLib";
import AbilitySpec from "../../Runtime/Ability/AbilitySpec";
import AbstractAbility from "../../Runtime/Ability/AbstractAbility";
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent";

export class DCCCNormalAbility extends AbstractAbility {

  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new DCCCNormalAbilitySpec(this, owner);
  }
}

class DCCCNormalAbilitySpec extends AbilitySpec {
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
    this.Ability.CooldownTime = Math.max(skillCDMin, this.Owner.GetAttributeCurrentValue(GAttrLib.DCCC_CD) / 1000 * (1 - this.Owner.GetAttributeCurrentValue(GAttrLib.SkillCD_addp) - this.Owner.GetAttributeCurrentValue(GAttrLib.DCCC_CD_addp)));
  }

  skillUse() {
    this.isUsed = true;
    const unitId = this.Ability.CumsomParams[0][0];
    const unitInfo = UnitLists[unitId];
    FightEventMgr.Instance.Emit(FightEventList.TRIGGER_SKILL_USE, { self: this.Owner.unit, target: null, extra: { skillId: unitInfo.skillId } });
  }

  // 生成电磁穿刺
  shoot(dt: number) {
    const repeatShootCount = this.Owner.GetAttributeCurrentValue(GAttrLib.DCCC_RepeatCount);
    const unitId = this.Ability.CumsomParams[0][0];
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
      const pos = { x: monster.position.x, y: monster.position.y };
      const angle = 0;
      const scale = 1;
      const unitInfo = UnitLists[unitId];
      const velocity = { x: 0, y: 0 };
      const speed = unitInfo.moveParams[0];
      const size = { width: unitInfo.colliderParams[0], height: unitInfo.colliderParams[1] };
      const params: UnitParams = {
        id: unitId,
        name: unitInfo.desc,
        position: pos,
        velocity,
        speed,
        size,
        scale,
        rotation: angle,
        penetrateCount: Number.MAX_SAFE_INTEGER,
        reboundCount: Number.MAX_SAFE_INTEGER,
      }
      const bullet = UnitFactory.createBullet(this.Owner, params, { duration: 0.5, period: Number.MAX_SAFE_INTEGER, delate: 0 }, false);
      // FightEventMgr.Instance.Emit(`${FightEventList.TRIGGER_ENTER}-${bullet.id}`, { self: bullet, target: monster });
      // const rangeMonsters = MonsterMgr.Instance.getAreaMonsters(monster.position, 100);
      // rangeMonsters.forEach(mon => bullet.hitTarget(FightEventList.TRIGGER_ENTER, mon));
      MonsterMgr.Instance.monsterList.forEach(mon => {
        if (ColliderMgr.Instance.isColliding(bullet.colliderComponent.collider, mon.colliderComponent.collider)) {
          bullet.colliderComponent.onTriggerEnter(mon);
        }
      });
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
      this.isUsed = false;
      this.oldTargets = [];
    }
  }

  public OnEnableAbility(): void {
    this.Owner.AttributeAggregators.get(GAttrLib.DCCC_CD).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.DCCC_CD_addp).base.RegisterPostCurrentValueChange(this.reSetCooldownTime);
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
    this.Owner.AttributeAggregators.get(GAttrLib.DCCC_CD).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.SkillCD_addp).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
    this.Owner.AttributeAggregators.get(GAttrLib.DCCC_CD_addp).base.UnregisterPostCurrentValueChange(this.reSetCooldownTime);
  }
}