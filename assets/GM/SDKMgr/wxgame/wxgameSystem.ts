import { game, sys } from "cc";
import GM from "../../GM";
import { eCheckUpdateResult, ISystem, ScreenInfo } from "../SDKDefine";
import { SDKUtils } from "../SDKUtils";

const wx = window["wx"]

export interface WXLaunchInfo {
    /** 启动小游戏的场景值*/
    scene: number;
    /** 启动小游戏的 query 参数	*/
    query: Object;
    /** 当前小游戏是否被显示在聊天顶部*/
    referrerInfo: { appId: string; extraData: any }
    /** shareTicket，详见获取更多转发信息*/
    shareTicket: string;
}

export class wxgameSystem implements ISystem {

    private launchInfo; //启动参数信息
    private onLaunchOptionsChange;  //启动参数变更回调

    GetShareData: (type: number) => any;

    constructor() {
        let localVison = sys.localStorage.getItem("GameVison");
        if (localVison != GM.ConfigMgr.GetVersion()) {
            //(window as any).wxDownloader.cleanOldCaches();
            sys.localStorage.setItem("GameVison", GM.ConfigMgr.GetVersion());
        }

        wx.onShow((res) => {
            this.launchInfo = res;
            if (this.onLaunchOptionsChange) {
                this.onLaunchOptionsChange(res);
            }
        });

        wx.showShareMenu({
            withShareTicket: true,
            menus: ['shareAppMessage', 'shareTimeline']
        });
        wx.onShareAppMessage(() => {
            let xlsData;
            try {
                xlsData = this.GetShareData(1);
            } catch (error) { }

            let shareData = /** 获取分享数据 */ {
                title: xlsData ? xlsData.Name : "动漫正版授权，海量猎人随你召唤，探索最纯正的猎人世界！",
                imageUrl: xlsData ? xlsData.URL : "https://mmocgame.qpic.cn/wechatgame/ricwpGNOPrQ64T3E9O34x66QWjXs9HI4FehUquGBIZwfGbz2LiaQpZZSqFd8JCibQRh/0",
                imageUrlId: xlsData ? xlsData.PicID : "mUIACbbVRiWgjLSO6sHNag=="
            };
            return shareData;
        });

        if (wx.onShareTimeline) {
            wx.onShareTimeline(() => {
                let xlsData;
                try {
                    xlsData = this.GetShareData(1);
                } catch (error) { }

                let shareData = /** 获取分享数据 */ {
                    title: xlsData ? xlsData.Name : "动漫正版授权，海量猎人随你召唤，探索最纯正的猎人世界！",
                    imageUrl: xlsData ? xlsData.URL : "https://mmocgame.qpic.cn/wechatgame/ricwpGNOPrQ64T3E9O34x66QWjXs9HI4FehUquGBIZwfGbz2LiaQpZZSqFd8JCibQRh/0",
                };
                return shareData;
            })
        }

        wx.onShow(() => {
            game.resume();
            //director.pause() //暂停游戏
        });
        wx.onHide(() => {
            game.pause();
            //director.resume(); //恢复游戏
        });

        console.log("wxgameSystem CheckUpdate");
        this.CheckUpdate((ret: eCheckUpdateResult) => {
            console.log(ret);
        })
    }
    GetNotchHeight(): number {
        return 0;
    }
    CheckUpdate(cb: (ret: eCheckUpdateResult) => void) {
        const updateManager = wx["getUpdateManager"]();

        updateManager.onCheckForUpdate(function (res) {
            // 请求完新版本信息的回调
            console.log(res.hasUpdate)
            cb(res.hasUpdate ? eCheckUpdateResult.NeedUpdate : eCheckUpdateResult.NoUpdate);
        });

        updateManager.onUpdateReady(function () {
            wx.showModal({
                title: '更新提示',
                content: '新版本已经准备好，是否重启游戏？',
                showCancel: false,
                success: function (res) {
                    if (res.confirm) {
                        // 新的版本已经下载好，调用 applyUpdate 应用新版本并重启
                        updateManager.applyUpdate();
                    }
                }
            });
        });

        updateManager.onUpdateFailed(function () {
            // 新版本下载失败
            cb(eCheckUpdateResult.Error);
        });
    }

    GetLaunchInfo(data?: { onChange: (res: WXLaunchInfo) => void }): WXLaunchInfo {
        let r = this.launchInfo || wx.getLaunchOptionsSync();
        if (data && data.onChange) {
            if (!this.onLaunchOptionsChange) {
                this.onLaunchOptionsChange = data.onChange;
            }
            this.onLaunchOptionsChange(r);
        }
        return r;
    }

    ShowBulletFrame(data: {
        title: string, content: string, confirmText?: string, confirmColor?: string,
        cb: (res: any) => void,
    }) {
        wx.showModal({
            title: data.title,
            content: data.content,
            showCancel: false,
            success: function (res) {
                if (res.confirm) {
                    data.cb && data.cb(res);
                }
            }
        });
    }

    GetScreenInfo(): ScreenInfo {
        let info = wx.getWindowInfo();
        //宽高
        let width = info.screenWidth;
        let height = info.screenHeight;
        //top安全距离
        let top = 0;
        if (info.safeArea) {
            top = info.safeArea.top;
        }
        else {
            if (info.statusBarHeight) {
                top = info.statusBarHeight;
            } else {
                top = 0;
            }
        }

        return SDKUtils.ConvertDivice2Design({
            width: width,
            height: height,
            safeWidth: width,
            safeHeight: height,
            safeTop: top,
            safeBottom: 0,
        });
        //}
    }

    /**
     * 跳转到其他游戏
     */
    GotoGame(data: { appId: string, extraData: Object, success: Function }): void {
        data.appId = "wx54c40eb39397d3df";//  
        wx.navigateToMiniProgram(data);
    }

    /**
     * 消息订阅(微信)
     * @param data 
     */
    SubscribeMessage?(data:
        { tmplIds: string[], success: (tmplId: string) => void } //微信订阅参数
        | any
    ) {
        wx.requestSubscribeMessage({
            tmplIds: data.tmplIds,
            success: (res) => {
                console.log("requestSubscribeMessage success:" + res)
                // res === {
                //     errMsg: "requestSubscribeMessage:ok",
                //     "zun-LzcQyW-edafCVvzPkK4de2Rllr1fFpw2A_x0oXE": "accept"
                // }
                const ids: string[] = data.tmplIds;
                ids.forEach(one => {
                    if (res[one] == "accept") {
                        data.success(one);
                    }
                });
            },
            fail: (res) => {
                console.log("requestSubscribeMessage fail:" + res)
            }
        });
    }

    Clipboard(str: string): void {
        wx.setClipboardData({
            data: str,
            success(res) {
                wx.getClipboardData({
                    success(res) {
                        console.log(res.data) // data
                    }
                })
            }
        })
    }

    RestartGame(): void {
        //wx.getUpdateManager().applyUpdate();
        wx.exitMiniProgram({
            success: () => {
            },
            fail: () => {
                console.error("退出失败");
            }
        })
    }
}