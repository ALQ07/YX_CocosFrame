import { DEBUG } from "cc/env";
import GM from "../../GM";
import { eChannel, ePlayADResult, IAD } from "../SDKDefine";


const wx = window["wx"]
export class wxgameAD implements IAD {

    protected rewardedVideoAD;
    private BannerADInfo: any = {};

    protected rewardAdID: string = "adunit-3ed179f4ef20cb4f";
    protected bannerAdID: string = "adunit-5254e8dabcbcde4c";

    constructor() {

        if (GM.ConfigMgr.GetChannel() == eChannel.wxgame) {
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

    IsShowBanner(): boolean {
        return false;
    }

    PlayRewardVideo(data: any, cb?: (adUnId: string, retCode: ePlayADResult) => void): void {
        if (this.IsSupportAD()) {
            this.rewardedVideoAD.load().then(() => {
                console.log('激励视频加载成功');
                this.rewardedVideoAD.show().then(() => {
                    console.log("播放激励视频");
                    cb && cb(this.rewardAdID, ePlayADResult.BeginPlay);
                }).catch((err) => {
                    this.rewardedVideoAD.load();
                    console.error(err);
                    cb && cb(this.rewardAdID, ePlayADResult.Error);
                    //GM.UIMgr.Open("Module/BasePanel/ToastUI", { descStr: "广告播放错误!" + JSON.stringify(err) });
                });

            }).catch(err => {
                console.log('激励视频加载失败');
                //GM.UIMgr.Open("Module/BasePanel/ToastUI", { descStr: "激励视频加载失败!" + JSON.stringify(err) });
            })

            let onLoad = (res) => {
                console.log('videoAd onLoad', res)
            }
            this.rewardedVideoAD.onLoad(onLoad);

            let onClose = (res) => {
                console.log("关闭激励视频" + res);
                if (res && res.isEnded || res === undefined) {
                    cb && cb(this.rewardAdID, ePlayADResult.EndPlay);
                }
                else {
                    cb && cb(this.rewardAdID, ePlayADResult.NotFinished);
                    //GM.UIMgr.Open("Module/BasePanel/ToastUI", { descStr: "未完成广告观看!" });
                }
                this.rewardedVideoAD.offClose(onClose);
            };
            this.rewardedVideoAD.onClose(onClose);

            let onError = (res) => {
                console.log("激励视频播放错误" + res);
                //GM.UIMgr.Open(TipUI, res.errMsg);
                this.rewardedVideoAD.offClose(onClose);
                this.rewardedVideoAD.offError(onError);
                //GM.UIMgr.Open("Module/BasePanel/ToastUI", { descStr: "激励视频播放错误" });
            }
            this.rewardedVideoAD.onError(onError);
        }
        else {
            if (DEBUG)
                cb && cb(this.rewardAdID, ePlayADResult.EndPlay);
            else {
                //GM.UIMgr.Open("Module/BasePanel/ToastUI", { descStr: "广告暂未开放" });
            }

        }
    }

    /** Banner 广告开启和关闭 */
    ShowBanner() {
        if (this.BannerADInfo.instance) {
            return;
        }
        this.BannerADInfo.instance = wx.createBannerAd({
            adUnitId: this.bannerAdID, adIntervals: 30, style: {
                left: 0,
                top: 0,
                width: wx.getSystemInfoSync().screenWidth,
                height: 0
            }
        });
        this.BannerADInfo.funcResize = () => {
            this.BannerADInfo.instance.style.top = wx.getSystemInfoSync().screenHeight - this.BannerADInfo.instance.style.realHeight;
        };
        this.BannerADInfo.instance.onResize(this.BannerADInfo.funcResize)
        //添加banner广告监听事件
        this.BannerADInfo.funcError = (err) => {
            console.log("banner广告加载失败!" + err);
        };
        this.BannerADInfo.instance.onError(this.BannerADInfo.funcError);

        this.BannerADInfo.funcLoad = () => {
            console.log('banner 广告加载成功')
        };
        this.BannerADInfo.instance.onLoad(this.BannerADInfo.funcLoad);
        this.BannerADInfo.instance.show().then(() => {
            console.log('banner 广告显示');
        });
    }

    HideBanner() {
        if (this.BannerADInfo.instance) {
            this.BannerADInfo.instance.offResize(this.BannerADInfo.funcResize);
            this.BannerADInfo.instance.offError(this.BannerADInfo.funcError);
            this.BannerADInfo.instance.offLoad(this.BannerADInfo.funcLoad);
            this.BannerADInfo.instance.destroy()
            this.BannerADInfo.instance = null;
        }
    }

}