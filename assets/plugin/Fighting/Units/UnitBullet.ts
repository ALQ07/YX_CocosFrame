import { FightEventList } from "../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../FightMgr/FightEventMgr/FightEventMgr";
import { ShowType, UnitParams, UnitType } from "../../FightUtils";
import { UnitLists } from "../../GAS/GASGen/GAbilityUnitLib";
import { GTagLib } from "../../GAS/GASGen/GTagLib";
import GameplayTagSet from "../../GAS/Runtime/Tags/GameplayTagSet";
import Fighting from "../Fighting";
import UnitBase from "../UnitBase";
import UnitMonster from "./UnitMonster";

export default class UnitBullet extends UnitBase {

  public isReboundBySoldiers: boolean = false; // 是否被士兵反弹
  public isDeflect: boolean = false; //是否能被偏移

  constructor(params: UnitParams) {
    super(params);
    const unitInfo = UnitLists[params.id];
    this._boxType = unitInfo.colliderType;
    this._originScale = unitInfo.scale / 100;
  }

  /**
   * 命中目标
   */
  public hitTarget(event: FightEventList | FightEventList[], target: UnitType): boolean {
    // tag免疫
    if (target instanceof UnitMonster) {
      const unitInfo = UnitLists[this.id];
      const tags = unitInfo.immunityTags.map(one => GTagLib.TagMapById[one]);
      if (tags.length > 0 && target.asc.HasAnyTags(new GameplayTagSet(tags))) {
        let canHit = false;
        // 温压弹可以命中火免疫
        if (UnitLists[this.id].skillId == 1001 && this.asc.HasTag(GTagLib.WYD_CanHitFire) && target.asc.HasTag(GTagLib.AttrImmunitytag_FireImmunity)) {
          canHit = true;
        }
        if (!canHit) {
          Fighting.Instance.fightUI?.addText(`免疫`, ShowType.TIP_MONSTER, target.position);
          return false;
        }
      }
    }
    Fighting.Instance.fightUI?.playHitAudio(this);
    if (Array.isArray(event)) {
      event.forEach(one => {
        FightEventMgr.Instance.Emit(`${one}-${this.id}`, { self: this, target: target });
      })
    } else {
      FightEventMgr.Instance.Emit(`${event}-${this.id}`, { self: this, target: target });
    }
    return true;
  }

  destory(): void {
    FightEventMgr.Instance.Emit(`${FightEventList.BULLET_DESTORY}-${this.id}`, { self: this, target: null });
    super.destory();
  }

}