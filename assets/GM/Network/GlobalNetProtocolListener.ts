import GM from "../GM";
import { pb } from "../Protobuf/pb";
import { eChannel } from "../SDKMgr/SDKDefine";
import Utils from "../Utils/Utils";
import { LoginLogic } from "./LoginLogic";

export class GlobalNetProtocolListener {

  public static Run() {
    this.ListenKickout();
  }


  private static ListenKickout() {

    GM.EventMgr.UnListen([99], GlobalNetProtocolListener.KickoutCallback, null)
    GM.EventMgr.Listen([99], GlobalNetProtocolListener.KickoutCallback, null)
  }

  private static KickoutCallback(key: any, msgdata: any) {
    const pbmsg = msgdata as pb.ISC_FORCED_OFFLINE
    if (pbmsg.code == 1 //账号在其他设备登录
      || pbmsg.code == 2  // 注销账号
      || pbmsg.code == 5  // 服务器数据崩溃
      || pbmsg.code == 6  // 强制下线
    ) {
      LoginLogic.bForceOffline = true;

      console.log("GM.EventMgr.Listen 99------------------------------------------------" + pbmsg.code.toString());

      const strs = {
        "1": "账号在其他设备登录",
        "2": "注销账号",
        "5": "服务器数据崩溃",
        "6": "强制下线",
      };
      if (GM.ConfigMgr.GetChannel() == eChannel.zhiqu) {
        GM.SDKMgr.System.RestartGame(false);
      } else {
        Utils.showConfirm({
          txt: strs[pbmsg.code] || "错误码：" + pbmsg.code.toString(),
          onConfirm: () => {
            console.log("microSystem.RestartGame(111)");
            GM.SDKMgr.System.RestartGame(!(pbmsg.code == 1 && GM.ConfigMgr.GetChannel() == eChannel.zhiqu));
          },
          onCancel: () => {
            console.log("microSystem.RestartGame(222)");
            GM.SDKMgr.System.RestartGame(!(pbmsg.code == 1 && GM.ConfigMgr.GetChannel() == eChannel.zhiqu));
          }
        } as any);
      }
    }
    else {
      if (pbmsg.code == 4) {
        console.log('服务器重启');
        //服务器重启
        LoginLogic.Connect();
      }
      else if (pbmsg.code == 7) {
        console.log('服务器踢下线');
        LoginLogic.bForceOffline = true;
        console.log("GM.EventMgr.Listen 99-----------------------------------------------!");
        //主动断开服务器连接
        GM.Network.Close();
        // 服务器开始维护
        if (GM.ConfigMgr.GetChannel() == eChannel.wxgame) {
          console.log('服务器踢下线-微信');
          GlobalNetProtocolListener.ShowAnnouncement([GM.ConfigMgr.GetChannel()]);
        }
        else {
          console.log('服务器踢下线-非微信');
          Utils.showConfirm({
            txt: "服务器维护中" + pbmsg.code.toString(),
            onConfirm: () => {
              GM.SDKMgr.System.RestartGame();
            },
            onCancel: () => {
              GM.SDKMgr.System.RestartGame();
            }
          } as any);
        }
      }
      else {
        console.error("GM.EventMgr.Listen 99-------------------!error code:" + pbmsg.code + "---------------------------")
      }
    }
  };

  public static ShowAnnouncement(channelArr: string[] = []) {
    // console.log('服务器踢下线ShowAnnouncement');
    GM.DataMgr.ServerListMgr.RequestAnnouncementdList((announcementList) => {
      let tempLen = announcementList?.length || 0;
      if (tempLen == 0) {
        Utils.showConfirm({
          txt: "服务器维护中",
          onConfirm: () => {
            GM.SDKMgr.System.RestartGame();
          },
          onCancel: () => {
            GM.SDKMgr.System.RestartGame();
          },
        } as any);
        return;
      }
      console.log('公告长度：' + announcementList.length);
      for (let i = 0; i < announcementList.length; i++) {
        const announcement = announcementList[i];
        console.log('公告信息：', announcement);
        if (announcement.type == 3) {
          console.log('公告id：' + announcement.id);
          GM.SDKMgr.System.ShowBulletFrame({
            title: announcementList[0].title,
            content: announcementList[0].content,
            confirmText: '确定',
            cb: () => {
              //点击了确定
              GM.SDKMgr.System.RestartGame();
            }
          })
          return;
        }
      }
      Utils.ShowTip("服务器维护中");
    }, channelArr);
  }

}