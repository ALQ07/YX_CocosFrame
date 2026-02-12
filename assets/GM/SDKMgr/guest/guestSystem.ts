import GM from "../../GM";
import { ISystem, ScreenInfo } from "../SDKDefine";
import { SDKUtils } from "../SDKUtils";

export class guestSystem implements ISystem {
    GetShareData: (type: number) => any;
    GetNotchHeight(): number {
        return 0;
    }

    SubscribeMessage?(data: any): void {
        // throw new Error("Method not implemented.");
    }
    Clipboard?(str: string): void {
        navigator?.clipboard?.writeText(str);
    }
    CheckUpdate?(cb: (ret: import("../SDKDefine").eCheckUpdateResult) => void): void {
        //throw new Error("Method not implemented.");
    }
    GetLaunchInfo?(): any {
    }

    GotoGame(data: any): void {
        //throw new Error("Method not implemented.");
    }

    public GetScreenInfo(): ScreenInfo {
        let width = window.innerWidth;
        let height = window.innerHeight;
        return SDKUtils.ConvertDivice2Design({
            width: width,
            height: height,
            safeWidth: width,
            safeHeight: height,
            safeTop: 0,
            safeBottom: 0,
        });
    }

    RestartGame(): void {
        location.reload();
    }
}