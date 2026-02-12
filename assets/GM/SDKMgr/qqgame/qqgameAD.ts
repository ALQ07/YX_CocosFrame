import GM from "../../GM";
import { eChannel } from "../SDKDefine";
import { wxgameAD } from "../wxgame/wxgameAD";



const wx = window["qq"]
export class qqgameAD extends wxgameAD {

  constructor() {
    super();

    if (GM.ConfigMgr.GetChannel() == eChannel.qqgame) {
      this.rewardAdID = "bf49334a02ddafd0f97a8a9986cd7ee2";
      this.bannerAdID = "59495c54725e6121e75e1ed27d606c8a";
      this.rewardedVideoAD = wx.createRewardedVideoAd({ adUnitId: this.rewardAdID });
      this.rewardedVideoAD.onError((err) => {
        console.log("reward广告加载失败!" + err);
      });

      if (!this.rewardedVideoAD) {
        wx.showModal({
          title: '提示',
          content: '当前微信版本过低，为了有更好的游戏体验，请升级到最新微信版本后重试。'
        });
      }
    }

  }

  IsSupportAD(): boolean {
    return true;
  }

}