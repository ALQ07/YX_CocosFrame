import { _decorator, CCFloat, CCInteger, Color, Component, Label, tween, v3 } from 'cc';
import Utils from 'db://assets/GM/Utils/Utils';
import { Trigfill } from 'db://assets/plugin/Fighting/Math';
import { ShowType } from 'db://assets/plugin/FightUtils';
import NodePool from './NodePool';
const { ccclass, property } = _decorator;

@ccclass('FightTxt')
export class FightTxt extends Component {
  @property(Color)
  private normalColor: Color = null;
  @property(Color)
  private normalOutlineColor: Color = null;
  @property(CCInteger)
  private normalSize: number = 0;
  @property(CCFloat)
  private normalOutlineWidth: number = 0;
  @property(Color)
  private critColor: Color = null;
  @property(Color)
  private critOutlineColor: Color = null;
  @property(CCInteger)
  private critSize: number = 0;
  @property(CCFloat)
  private critOutlineWidth: number = 0;
  @property(Color)
  private recoverColor: Color = null;
  @property(Color)
  private recoverOutlineColor: Color = null;
  @property(CCInteger)
  private recoverSize: number = 0;
  @property(CCFloat)
  private recoverOutlineWidth: number = 0;
  @property(Color)
  private soldierDamageColor: Color = null;
  @property(Color)
  private soldierDamageOutlineColor: Color = null;
  @property(CCInteger)
  private soldierDamageSize: number = 0;
  @property(CCFloat)
  private soldierDamageOutlineWidth: number = 0;
  @property(Color)
  private wallDamageColor: Color = null;
  @property(Color)
  private wallDamageOutlineColor: Color = null;
  @property(CCInteger)
  private wallDamageSize: number = 0;
  @property(CCFloat)
  private wallDamageOutlineWidth: number = 0;
  @property(Color)
  private tipColor: Color = null;
  @property(Color)
  private tipOutlineColor: Color = null;
  @property(CCFloat)
  private tipOutlineWidth: number = 0;
  @property(CCInteger)
  private tipSize: number = 0;

  public init(txt: string, showType: ShowType, pos: { x: number, y: number }, data?: any) {
    let color = this.normalColor;
    let size = this.normalSize;
    let outlineColor = this.normalOutlineColor;
    let outLineWidth = this.normalOutlineWidth;
    if (showType === ShowType.TIP_MONSTER || showType === ShowType.TIP_SOLDIER || showType === ShowType.TIP_WALL) {
      color = this.tipColor;
      size = this.tipSize;
      outlineColor = this.tipOutlineColor;
      outLineWidth = this.tipOutlineWidth;
    } else {
      if (showType === ShowType.DAMAGE_MONSTER) {
        color = data?.isCrit ? this.critColor : this.normalColor;
        size = data?.isCrit ? this.critSize : this.normalSize;
        outlineColor = data?.isCrit ? this.critOutlineColor : this.normalOutlineColor;
        outLineWidth = data?.isCrit ? this.critOutlineWidth : this.normalOutlineWidth;
      }
      if (showType === ShowType.DAMAGE_SOLDIER) {
        color = this.soldierDamageColor;
        size = this.soldierDamageSize;
        outlineColor = this.soldierDamageOutlineColor;
        outLineWidth = this.soldierDamageOutlineWidth;
      }
      if (showType === ShowType.DAMAGE_WALL) {
        color = this.wallDamageColor;
        size = this.wallDamageSize;
        outlineColor = this.wallDamageOutlineColor;
        outLineWidth = this.wallDamageOutlineWidth;
      }
      //如果是数字
      let value = parseInt(txt);
      if (!isNaN(value)) {
        if (value < 0) {
          value = -value;
          color = this.recoverColor;
          size = this.recoverSize;
          outlineColor = this.recoverOutlineColor;
          outLineWidth = this.recoverOutlineWidth;
          txt = `+${value}`;
        } else {
          txt = `${value}`;
        }
      }
      if (data && data.stackCount >= 1) {
        this.node.getChildByPath('stackCount').active = true;
        this.node.getChildByPath('stackCount').getComponent(Label).string = `x${data.stackCount}`;
      }
      if (data && data.isDeadly) {
        txt = `致死射击 ${txt}`
      }
    }
    this.node.setPosition(pos.x, pos.y);
    this.node.getComponent(Label).string = txt;
    this.node.getComponent(Label).fontSize = size;
    this.node.getComponent(Label).color = color;
    this.node.getComponent(Label).outlineColor = outlineColor;
    this.node.getComponent(Label).outlineWidth = outLineWidth;
    this.node.active = true;
    if (showType !== ShowType.DAMAGE_WALL && showType !== ShowType.TIP_WALL) {
      const len = Utils.randomInt(40, 80);
      const angle = Utils.randomInt(0, 360) / 180 * Math.PI;
      if (data?.isCrit) {
        tween(this.node).set({ scale: v3(1, 1, 1), position: v3(pos.x + len * Trigfill.sin(angle), pos.y + len * Trigfill.cos(angle), 0) })
          .delay(0.433)
          .by(0.066, { scale: v3(-0.3, -0.3, 0) }).call(() => {
            NodePool.Instance.recycleTextNode(this.node);
          }).start();
      } else {
        tween(this.node).set({ scale: v3(1, 1, 1) })
          .by(0.4, { position: v3(len * Trigfill.sin(angle), len * Trigfill.cos(angle), 0) }, { easing: 'quartOut' })
          .by(0.066, { scale: v3(-0.3, -0.3, 0) }).call(() => {
            NodePool.Instance.recycleTextNode(this.node);
          }).start();
      }
    } else {
      tween(this.node).set({ scale: v3(1, 1, 1) })
        .by(0.4, { position: v3(0, 80, 0) }, { easing: 'quartOut' })
        .by(0.066, { scale: v3(-0.3, -0.3, 0) }).call(() => {
          NodePool.Instance.recycleTextNode(this.node);
        }).start();
    }
  }
}