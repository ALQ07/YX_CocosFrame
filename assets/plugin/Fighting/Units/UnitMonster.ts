import { FightEventList } from "../../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../../FightMgr/FightEventMgr/FightEventMgr";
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
  public waveId: number = 0;
  public wave: number = 0;
  private _moving: boolean = false;
  private _hatred: number = 0;
  private _hatredFactor: number = 0;
  public motion: boolean = true;

  constructor(params: UnitParams) {
    super(params);
    const monsterInfo = MonsterList[params.id];
    Fighting.Instance.appearedMonsters.add(params.id);
    this._originScale = monsterInfo.scale / 100;
    this.waveId = params.waveId;
    this.wave = params.wave;
    this._hatred = params.hatred;
    this._hatredFactor = params.hatredFactor;
  }

  public get hatred(): number {
    return this._hatred;
  }

  public get hatredFactor(): number {
    return this._hatredFactor;
  }

  public get moving(): boolean {
    return this._moving;
  }

  public get isDead(): boolean {
    const hp = this.asc.GetAttributeCurrentValue(GAttrLib.HP);
    return hp <= 0;
  }

  private setMoving(value: boolean) {
    if (value && !this._moving) {
      Fighting.Instance.fightUI?.playUnitAnimate(this, 'walk', true);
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
    if (this.isDead && this._active) {
      Fighting.Instance.dropExp(this.asc.GetAttributeCurrentValue(GAttrLib.MonsterExp), { ...this.position });
      FightEventMgr.Instance.Emit(FightEventList.MONSTER_DEAD, { monsterId: this.id });
      Fighting.Instance.deathMonsters.add(this.id);
      this.destory();
    }
  }
}