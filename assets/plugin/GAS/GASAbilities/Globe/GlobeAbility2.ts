import FightConfig from "../../../Fighting/FightConfig"
import { Random } from "../../../Fighting/Math"
import UnitBase from "../../../Fighting/UnitBase"
import UnitFactory from "../../../Fighting/UnitFactory"
import UnitBullet from "../../../Fighting/Units/UnitBullet"
import UnitMonster from "../../../Fighting/Units/UnitMonster"
import { ColliderMgr } from "../../../FightMgr/ColliderMgr/ColliderMgr"
import { FightEventList } from "../../../FightMgr/FightEventMgr/FightEventList"
import FightEventMgr from "../../../FightMgr/FightEventMgr/FightEventMgr"
import { MonsterMgr } from "../../../FightMgr/MonsterMgr/MonsterMgr"
import { getAngle, getDistance, getSpeed, UnitParams, UnitType } from "../../../FightUtils"
import { UnitLists } from "../../GASGen/GAbilityUnitLib"
import { GAttrLib } from "../../GASGen/GAttrLib"
import { GEffectLib } from "../../GASGen/GEffectLib"
import { TriggerGeList } from "../../GASGen/GTriggerGeLib"
import AbilitySpec from "../../Runtime/Ability/AbilitySpec"
import AbstractAbility from "../../Runtime/Ability/AbstractAbility"
import AbilitySystemComponent from "../../Runtime/Component/AbilitySystemComponent"

// 永久存在的旋风加农
export class GlobeAbility2 extends AbstractAbility {
  public CreateSpec(owner: AbilitySystemComponent): AbilitySpec {
    return new GlobeAbility2Spec(this, owner);
  }
}

class GlobeAbility2Spec extends AbilitySpec {

  private isShoot: boolean = false;

  protected AbilityTick(dt: number): void {
    if (this.isShoot) return;
    this.shoot();
  }

  // 发射旋风加农
  shoot() {
    const unitId = this.Ability.CumsomParams[0][0];
    const triggerGeData = TriggerGeList[this.Ability.CumsomParams[0][1]];
    const monsters = MonsterMgr.Instance.getAttackMonsters({ unitId, num: 1, asc: this.Owner, type: 0, oldTargets: [] });
    if (monsters.length === 0) return;
    const monster = monsters[0];
    const monsterPos = { x: monster.position.x, y: monster.position.y };
    const angle = 0;
    const position = monsterPos;
    let scale = 1 + this.Owner.GetAttributeCurrentValue(GAttrLib.ColliderAmplifyParams);
    scale += triggerGeData.unitParams[0] ? this.Owner.GetAttributeCurrentValue(triggerGeData.unitParams[0]) : 0;
    const unitInfo = UnitLists[unitId];
    const velocity = getSpeed(angle);
    const speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.SpeedAdd) + this.Owner.GetAttributeCurrentValue(GAttrLib.XFJN_MoveSpeed_addp));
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
    const duration = Number.MAX_SAFE_INTEGER;
    const period = this.Owner.GetAttributeCurrentValue(GAttrLib.XFJN_DamageInterval) / 1000;
    const cyclone = UnitFactory.createBullet(this.Owner, params, { duration, period, delate: 0 });
    this.addMove(cyclone);
    this.isShoot = true;
  }

  // 旋风加农的移动路径
  private addMove(cyclone: UnitBullet) {
    const unitId = this.Ability.CumsomParams[0][0];
    const unitInfo = UnitLists[unitId];
    const speed = unitInfo.moveParams[0] * (1 + this.Owner.GetAttributeCurrentValue(GAttrLib.SpeedAdd) + this.Owner.GetAttributeCurrentValue(GAttrLib.XFJN_MoveSpeed_addp));
    let target: UnitBase = null;
    cyclone.moveComponent.addMoveCallBack((dt: number) => {
      if (!cyclone.target) {
        const monsters = MonsterMgr.Instance.getAttackMonsters({ unitId, num: 1, asc: this.Owner, type: 0, oldTargets: [] });
        cyclone.target = monsters[0];
        if (!cyclone.target) {
          cyclone.target = {
            position: {
              x: Random.getUniformInt(-FightConfig.width / 2, FightConfig.width / 2),
              y: Random.getUniformInt(-FightConfig.height / 2, FightConfig.height / 2)
            }
          } as UnitMonster
        }
      }
      const rotation = getAngle(cyclone.position, cyclone.target.position);
      cyclone.velocity = getSpeed(rotation);
      if (getDistance(cyclone.position, cyclone.target.position) <= dt * speed) {
        cyclone.target = null;
      }
    })
  }

  public OnEnableAbility(): void {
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
    }, this);
  }
  public ActivateAbility(): void {

  }
  public CancelAbility(): void {

  }
  public EndAbility(): void {
  }
}