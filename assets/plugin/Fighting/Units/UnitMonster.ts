import { FireLineMgr } from "../../FightMgr/FireLineMgr/FireLineMgr";
import { BoxType, UnitParams } from "../../FightUtils";
import { GAttrLib } from "../../GAS/GASGen/GAttrLib";
import { MonsterList } from "../../GAS/GASGen/GMonsterLib";
import { GTagLib } from "../../GAS/GASGen/GTagLib";
import FightConfig from "../FightConfig";
import Fighting from "../Fighting";
import UnitBase from "../UnitBase";

export default class UnitMonster extends UnitBase {
  protected _boxType: BoxType = BoxType.Rectangle;
  private repeatTimer: number = 0;
  public waveId: number = 0;
  public wave: number = 0;
  private _moving: boolean = false;

  constructor(params: UnitParams) {
    super(params);
    const monsterInfo = MonsterList[params.id];
    this._originScale = monsterInfo.scale / 100;
    this.waveId = params.waveId;
    this.wave = params.wave;
  }

  public get moving(): boolean {
    return this._moving;
  }

  private setMoving(value: boolean) {
    if (value && !this._moving) {
      Fighting.Instance.fightUI?.playUnitAnimate(this, 'move', true);
    }
    if (!value && this._moving) {
      Fighting.Instance.fightUI?.playUnitAnimate(this, 'idle', true);
    }
    this._moving = value;
  }

  private canAction(): boolean {
    if (!this.asc) return true;
    return !this.asc.GameplayTagAggregator.HasAnyTags([
      GTagLib.BuffState_DeBuff_Bingdong,
      GTagLib.BuffState_DeBuff_Mabi,
      GTagLib.BuffState_DeBuff_XuanYun,
      GTagLib.BuffState_DeBuff_ShenDuDongJie,
    ]);
  }

  public update(dt: number): void {
    super.update(dt);
    if (this.canAction()) {
      Fighting.Instance.fightUI?.resumeAction(this);
      const minY = (FireLineMgr.Instance.state && this.position.y >= FireLineMgr.Instance.fireLinePos ? FireLineMgr.Instance.fireLinePos : FightConfig.Bottom) + this.asc.GetAttributeCurrentValue(GAttrLib.AttackRange);
      this.setMoving(this.position.y !== minY);
    } else {
      Fighting.Instance.fightUI?.stopAction(this);
    }
    const hp = this.asc.GetAttributeCurrentValue(GAttrLib.HP);
    const maxHp = this.asc.GetAttributeAttributeValue(GAttrLib.HP).MaxValue;
    Fighting.Instance.fightUI?.updateUnitHp(this, hp, maxHp);
    if (hp <= 0 && this._active) {
      this.destory();
    }
  }
}