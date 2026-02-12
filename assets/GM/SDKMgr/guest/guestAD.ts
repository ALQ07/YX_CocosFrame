import { IAD, ePlayADResult } from "../SDKDefine";

export class guestAD implements IAD {

  IsSupportAD(): boolean {
    return false;
  }

  ShowBanner(): void {
    //throw new Error("Method not implemented.");
  }
  HideBanner(): void {
    //throw new Error("Method not implemented.");
  }
  IsShowBanner(): boolean {
    return false;
  }

  PlayRewardVideo(data: any, cb?: (adUnid: string, retCode: ePlayADResult) => void): void {
    if (this.IsSupportAD()) {

    }
    else {
      cb && cb('guest', ePlayADResult.EndPlay);
    }
  }

}