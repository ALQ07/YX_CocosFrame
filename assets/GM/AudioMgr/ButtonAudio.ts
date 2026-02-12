import { AudioClip, Button, Component, _decorator } from "cc";
import GM from "../GM";

const { ccclass, property } = _decorator;

@ccclass('ButtonAudio')
export class ButtonAudio extends Component {
    @property(AudioClip)
    public audio: AudioClip = null;
    // LIFE-CYCLE CALLBACKS:
    onLoad() {
        /* if (this.getComponent(Button)) {
            this.node.on('click', this.onClick, this);
        }
        else {
            //没有组件。自动添加组件
            this.node.addComponent(Button);
            this.node.on('click', this.onClick, this);
        } */
    }
    start() {
    }
    update(dt) {
    }
    onClick() {
        /*  if (this.audio) {
             GM.AudioMgr.playOneShot(this.audio);
         }
         else {
             //没有主动添加，就默认点击按钮音效
              //GM.AudioMgr.playOneShot(GM.AudioMgr.AudioData.BUTTONCLICK);
         } */
    }
}