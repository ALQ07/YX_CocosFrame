import { game, sys } from "cc";
import GM from "../../GM";
import { eCheckUpdateResult, ISystem, ScreenInfo } from "../SDKDefine";
import { SDKUtils } from "../SDKUtils";

const zfb = window["my"];
export class ZFBgameSystem implements ISystem {

  private launchInfo; //启动参数信息
  private onLaunchOptionsChange;  //启动参数变更回调

  GetShareData: (type: number) => any;

  constructor() {
    let localVison = sys.localStorage.getItem("GameVison");
    if (localVison != GM.ConfigMgr.GetVersion()) {
      //(window as any).zfbDownloader.cleanOldCaches();
      sys.localStorage.setItem("GameVison", GM.ConfigMgr.GetVersion());
    }

    // zfb.showShareMenu({
    //   success: function (res) {
    //     console.log(res);
    //   },
    //   fail: function (err) {
    //     console.log(err);
    //   }
    // });

    // zfb.onShareAppMessage(() => {
    //   let xlsData;
    //   try {
    //     xlsData = this.GetShareData(1);
    //   } catch (error) { }

    //   let shareData = /** 获取分享数据 */ {
    //     title: xlsData ? xlsData.Name : "左右划爆名将爆美人爆名臣，轻松划卡就能当上皇帝！",
    //     imageUrl: xlsData ? xlsData.URL : "https://mmocgame.qpic.cn/wechatgame/BA8FXX1ZowsatkuEBXePNs0wCgDibqrO4YxUcZZGV3RTnURrRYvhiadrJ227S5LXV1/0",
    //     imageUrlId: xlsData ? xlsData.PicID : "8nfSANoQRD25EiUHoUmuBg=="
    //   };
    //   return shareData;
    // });

    // if (zfb.onShareTimeline) {
    //   zfb.onShareTimeline(() => {
    //     let xlsData;
    //     try {
    //       xlsData = this.GetShareData(1);
    //     } catch (error) { }

    //     let shareData = /** 获取分享数据 */ {
    //       title: xlsData ? xlsData.Name : "左右划爆名将爆美人爆名臣，轻松划卡就能当上皇帝！",
    //       imageUrl: xlsData ? xlsData.URL : "https://mmocgame.qpic.cn/wechatgame/BA8FXX1ZowsatkuEBXePNs0wCgDibqrO4YxUcZZGV3RTnURrRYvhiadrJ227S5LXV1/0",
    //     };
    //     return shareData;
    //   })
    // }

    zfb.onShow((res) => {
      this.launchInfo = res;
      if (this.onLaunchOptionsChange) {
        this.onLaunchOptionsChange(res);
      }
      game.resume();
    });

    zfb.onHide(() => {
      game.pause();
    });
  }
  GetNotchHeight(): number {
    return 0;
  }
  CheckUpdate(cb: (ret: eCheckUpdateResult) => void) {
    const updateManager = zfb.getUpdateManager();

    updateManager.onCheckForUpdate(function (res) {
      // 请求完新版本信息的回调
      console.log(res.hasUpdate)
      cb(res.hasUpdate ? eCheckUpdateResult.NeedUpdate : eCheckUpdateResult.NoUpdate);
    });

    updateManager.onUpdateReady(function () {
      zfb.confirm({
        title: '更新提示',
        content: '新版本已经准备好，是否重启游戏？',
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

  GetLaunchInfo(data?: {
    onChange: (res: {
      /** 启动小游戏的场景值*/
      scene: number;
      /** 启动小游戏的 query 参数	*/
      query: Object;
      /** 当前小游戏是否被显示在聊天顶部*/
      referrerInfo: { appId: string; extraData: any }
      /** shareTicket，详见获取更多转发信息*/
      shareTicket: string;
    }) => void
  }): { scene: number; query: Object; referrerInfo: { appId: string; extraData: any; }; shareTicket: string; } {
    let r = this.launchInfo || zfb.getLaunchOptionsSync();
    if (data && data.onChange) {
      if (!this.onLaunchOptionsChange) {
        this.onLaunchOptionsChange = data.onChange;
      }
    }
    return r;
  }

  GetScreenInfo(): ScreenInfo {
    let info = zfb.getSystemInfoSync();
    console.log(info);
    let width = info.screenWidth;
    let height = info.screenHeight;
    if (info.statusBarHeight > 24) {
      return SDKUtils.ConvertDivice2Design({
        width: width,
        height: height,
        safeWidth: info.safeArea ? info.safeArea.width : width,
        safeHeight: info.safeArea ? info.safeArea.height : height - info.statusBarHeight,
        safeTop: info.safeArea ? info.safeArea.top : info.statusBarHeight,
        safeBottom: info.safeArea ? info.safeArea.bottom : 0,
      });
    }
    else {
      return SDKUtils.ConvertDivice2Design({
        width: width,
        height: height,
        safeWidth: width,
        safeHeight: height,
        safeTop: 0,
        safeBottom: 0,
      });
    }
  }

  /**
   * 跳转到其他游戏
   */
  GotoGame(data: { appId: string, extraData: Object, success: Function }): void {
    data.appId = "zfb54c40eb39397d3df";//  
    zfb.navigateToMiniProgram(data);
  }

  /**
   * 消息订阅(微信)
   * @param data 
   */
  SubscribeMessage?(data:
    { tmplIds: string[], success: (tmplId: string) => void } //微信订阅参数
    | any
  ) {
    zfb.requestSubscribeMessage({
      tmplIds: data.tmplIds,
      success: (res) => {
        console.log(res)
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
      }
    });
  }

  Clipboard(str: string): void {
    zfb.setClipboard({
      text: str,
      success(res) {
        zfb.getClipboard({
          success(res) {
            console.log(res.text) // data
          }
        })
      }
    })
  }

  RestartGame(): void {
    zfb.getUpdateManager().applyUpdate();
  }
}