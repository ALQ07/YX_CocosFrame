import { sys } from "cc";
import { ePlayADResult, IAD } from "../SDKDefine";

const micro = window["NativeSDKDelegate"];
export class microAD implements IAD {

  constructor() {
  }

  ShowBanner(): void {
    micro.ShowBannerAD();
  }
  HideBanner(): void {
    micro.HideBannerAD();
  }
  IsShowBanner(): boolean {
    return false;
  }

  IsSupportAD(): boolean {
    return true;
  }

  PlayRewardVideo(data: any, cb?: (adUnId: string, retCode: ePlayADResult) => void): void {
    if (this.IsSupportAD()) {
      const funcName = "MetekADCallback" + sys.now();
      const self = this;
      window[funcName] = function (arg) {
        if (0 == arg) {
          cb('micro', ePlayADResult.EndPlay);
        }
      }
      micro.PlayAD(funcName);
    }
    else {
      //ToastUI.Show("广告暂未开放");
      cb && cb('micro', ePlayADResult.EndPlay);
    }
  }
}