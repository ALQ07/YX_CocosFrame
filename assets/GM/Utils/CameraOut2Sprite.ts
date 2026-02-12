// Learn TypeScript:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/typescript.html
//  - [English] http://www.cocos2d-x.org/docs/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/reference/attributes.html
//  - [English] http://www.cocos2d-x.org/docs/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/life-cycle-callbacks.html
//  - [English] http://www.cocos2d-x.org/docs/creator/manual/en/scripting/life-cycle-callbacks.html

import { Camera, Component, RenderTexture, Sprite, SpriteFrame, view, _decorator } from "cc";

const { ccclass, property, menu, requireComponent } = _decorator;

@ccclass
@requireComponent(Camera)
@menu("自定义脚本/CameraOut2Sprite")
export default class CameraOut2Sprite extends Component {

  @property(Sprite)
  outSprite: Sprite = null;

  // LIFE-CYCLE CALLBACKS:

  // onLoad () {}
  rt: RenderTexture = null;

  start() {
    this.rt = new RenderTexture();
    this.rt.resize(view.getDesignResolutionSize().width, view.getDesignResolutionSize().height);
    this.outSprite.spriteFrame = new SpriteFrame();
    let c = this.getComponent(Camera);
    c.targetTexture = this.rt;

    // c.render(null);
    this.outSprite.spriteFrame.texture = this.rt;

  }
}
