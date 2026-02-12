

// Learn TypeScript:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/typescript.html
//  - [English] http://www.cocos2d-x.org/docs/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/reference/attributes.html
//  - [English] http://www.cocos2d-x.org/docs/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/life-cycle-callbacks.html
//  - [English] http://www.cocos2d-x.org/docs/creator/manual/en/scripting/life-cycle-callbacks.html

import { _decorator, Component, Label, macro } from "cc";

const { ccclass, property, menu } = _decorator;

@ccclass
@menu("自定义脚本/倒计时Countdown")
export default class Countdown extends Component {

  @property(Label)
  secondLabel: Label = null;
  // LIFE-CYCLE CALLBACKS:

  // onLoad () {}

  private second: number = null;
  private cb: Function = null;
  private format: Function = null;

  SetData(second: number, callback?: Function, format?: (second: number) => string) {
    this.cb = callback;
    this.second = second;
    this.format = format;
    this.node.active = false;
    this.unschedule(this.CountDownTimer);
  }

  Begin() {
    this.node.active = true;
    this.schedule(this.CountDownTimer, 1, macro.REPEAT_FOREVER);
    this.RefreshUI();
  }

  private End() {
    this.unschedule(this.CountDownTimer);
    this.node.active = false;
    this.cb && this.cb();
  }

  private CountDownTimer(dt: number) {
    this.second -= 1;
    if (this.second > 0) {
      this.RefreshUI();
    }
    else {

      this.End();
    }
  }

  private RefreshUI() {
    let intSecond = Math.round(this.second);
    if (this.format) {
      this.secondLabel.string = this.format(intSecond);
    }
    else {
      this.secondLabel.string = intSecond.toString();
    }

  }
  // update (dt) {}
}
