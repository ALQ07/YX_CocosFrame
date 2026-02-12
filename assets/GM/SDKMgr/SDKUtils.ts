import { sys, view } from "cc";
import { ScreenInfo } from "./SDKDefine";

export namespace SDKUtils {

    /**
     * 把设备的屏幕信息转换成设计分辨率下的信息
     */
    export function ConvertDivice2Design(screenInfo: ScreenInfo): ScreenInfo {
        const designSize = view.getDesignResolutionSize();
        const winSize = view.getVisibleSize();//窗口可视区域大小
        const diviceScreenInfo = screenInfo;//设备安全区域大小
        const diviceScale = Math.min(diviceScreenInfo.width / designSize.width, diviceScreenInfo.height / designSize.height);
        console.log("designSize", designSize.width, designSize.height);
        console.log("winSize", winSize.width, winSize.height);
        console.log("diviceScreenInfo", diviceScreenInfo.width, diviceScreenInfo.height);

        if (sys.platform == sys.Platform.WECHAT_GAME) {
            return {
                width: diviceScreenInfo.width / diviceScale,
                height: diviceScreenInfo.height / diviceScale,
                scale: diviceScale,
                safeTop: diviceScreenInfo.safeTop / diviceScale
            };
        }
        else if (diviceScreenInfo.width / diviceScreenInfo.height > 1300 / 2340) {//或者屏幕偏宽
            const fixScale = diviceScreenInfo.height / 2240;
            return {
                width: 1300,
                height: 2240,
                scale: fixScale,
                safeTop: diviceScreenInfo.safeTop / fixScale
            }
        }
        else {
            return {
                width: diviceScreenInfo.width / diviceScale,
                height: diviceScreenInfo.height / diviceScale,
                scale: diviceScale,
                safeTop: diviceScreenInfo.safeTop / diviceScale
            };
        }
    }
}