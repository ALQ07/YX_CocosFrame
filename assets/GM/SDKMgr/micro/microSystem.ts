import { ISystem, ScreenInfo } from "../SDKDefine";
import { SDKUtils } from "../SDKUtils";

const micro = window["NativeSDKDelegate"];
export class microSystem implements ISystem {

  cb: Function;
  GetShareData: (type: number) => any;

  constructor() {
    // window["microSystem_OnExit"] = () => {
    //     this.cb();
    // }
  }
  GetNotchHeight(): number {
    return micro.GetNotchHeight();
  }
  SubscribeMessage?(data: any): void {
    throw new Error("Method not implemented.");
  }
  Clipboard?(str: string): void {
    micro.Clipboard(str);
    // throw new Error("Method not implemented.");
  }
  CheckUpdate?(cb: (ret: import("../SDKDefine").eCheckUpdateResult) => void): void {
    //throw new Error("Method not implemented.");
  }
  GetLaunchInfo?(data: any) {
    //throw new Error("Method not implemented.");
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

  RestartGame(autoLogin: boolean = true): void {
    if (!autoLogin) {
      micro.SDKLoginOut();
    }
    window.location.reload();
  }
}