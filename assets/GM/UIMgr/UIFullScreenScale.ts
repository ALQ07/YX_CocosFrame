import { Component, Vec3, _decorator, view } from "cc";
import GM from "../GM";

const { ccclass, property, menu } = _decorator;
/**
 * @author
 * 背景图全屏修正修正
 */
@ccclass
@menu("自定义脚本/UIFullScreenScale")
export class UIFullScreenScale extends Component {

    protected start() {
        const screenInfo = GM.SDKMgr.System.GetScreenInfo();
        const dr = view.getDesignResolutionSize()
        const scale = screenInfo.width / dr.width;
        if (scale > 1) {
            this.node.scale = new Vec3(scale, scale, scale);
        }

    }
}