import { FightEventList } from "../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../FightMgr/FightEventMgr/FightEventMgr";
import { UnitParams, UnitType } from "../../FightUtils";
import { UnitLists } from "../../GAS/GASGen/GAbilityUnitLib";
import { GTagLib } from "../../GAS/GASGen/GTagLib";
import GameplayTagSet from "../../GAS/Runtime/Tags/GameplayTagSet";
import Fighting from "../Fighting";
import UnitBase from "../UnitBase";
import UnitMonster from "./UnitMonster";

export default class UnitBullet extends UnitBase {

    public isReboundBySoldiers: boolean = false; // 是否被士兵反弹

    constructor(params: UnitParams) {
        super(params);
        const unitInfo = UnitLists[params.id];
        this._boxType = unitInfo.colliderType;
        this._originScale = unitInfo.scale / 100;
    }

    /**
     * 命中目标
     */
    public hitTarget(event: FightEventList, target: UnitType): void {
        // tag免疫
        if (target instanceof UnitMonster && event != FightEventList.TRIGGER_FIRST) {
            const unitInfo = UnitLists[this.id];
            const tags = unitInfo.immunityTags.map(one => GTagLib.TagMapById[one]);
            if (tags.length > 0 && target.asc.HasAnyTags(new GameplayTagSet(tags))) {
                Fighting.Instance.fightUI?.addText(`免疫`, target.position);
                return;
            }
        }
        Fighting.Instance.fightUI?.playHitAudio(this);
        FightEventMgr.Instance.Emit(`${event}-${this.id}`, { self: this, target: target });
    }

    destory(): void {
        FightEventMgr.Instance.Emit(`${FightEventList.BULLET_DESTORY}-${this.id}`, { self: this, target: null });
        super.destory();
    }

}