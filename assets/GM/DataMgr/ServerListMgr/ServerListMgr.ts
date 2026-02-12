import { DEBUG, DEV } from "cc/env";
import GM from "../../GM";
import { PlayerPMList } from "../../PlayerPrefsMgr/PlayerPrefsMgr";
import { HttpHelper } from "../../Utils/HttpHelper";

import { ServerRoleData } from "../../../script/modules/Load/UIServerSelect";
import { EventList } from "../../EventMgr/EventList";
import proto from "../../Protobuf/pb.js";
import { eChannel } from "../../SDKMgr/SDKDefine";

export class ServerListMgr {

  private serverList: any[] = [];
  private whiteServerList: any[] = [];
  private whiteAccountList: any[] = [];
  private lastLoginList: any[] = [];
  private currentServerID: number = 0;
  private currentAccountIndex: number = 0;
  private urlIndex: number = 0;
  private announcementList: any[] = [];
  private serverCacheInfoList: any[] = [];
  private publicIP: string | Error = null;
  private wuhanEnterState: boolean = false;

  private urlTable: { serverUrl: string, lastLoginUrl: string, playerInfoUrl: string, announcementUrl: string, policyUrl: string, whiteList: string, submitEventUrl: string, exchangeTicket: string }[] = [
    {
      serverUrl: 'http://172.16.16.237:4090/serverList/game',
      lastLoginUrl: 'http://172.16.16.237:4090/last_login',
      playerInfoUrl: 'http://172.16.16.237:4090/role_info',
      announcementUrl: 'http://172.16.16.237:4090/noticeInfo',
      policyUrl: 'http://172.16.16.237:4090/policy',
      whiteList: 'http://172.16.16.237:4090/serverWhiteList/game',
      submitEventUrl: 'http://172.16.16.237:4090/collect_event',
      exchangeTicket: 'http://172.16.16.237:4090/exchange_ticket'
    },
    {
      serverUrl: 'https://cn-rouge-wss.atm.run/rouge/serverList/game',
      lastLoginUrl: 'https://cn-rouge-wss.atm.run/rouge/last_login',
      playerInfoUrl: 'https://cn-knight-wss.atm.run/xyzw_test_role_info',
      announcementUrl: 'https://cn-rouge-wss.atm.run/rouge/noticeInfo',
      policyUrl: 'https://cn-rouge-wss.atm.run/rouge/policy',
      whiteList: 'https://cn-rouge-wss.atm.run/rouge/serverWhiteList/game',
      submitEventUrl: 'https://cn-rouge-wss.atm.run/rouge/collect_event',
      exchangeTicket: 'https://cn-rouge-wss.atm.run/rouge/exchange_ticket',
      // serverUrl: 'https://cn-knight-wss.atm.run/xyzwonlinecopy/serverList/game',
      // lastLoginUrl: 'https://cn-knight-wss.atm.run/xyzwonlinecopy/last_login',
      // playerInfoUrl: 'https://cn-knight-wss.atm.run/xyzw_onlinecopy_role_info',
      // announcementUrl: 'https://cn-knight-wss.atm.run/xyzwonlinecopy/noticeInfo',
      // policyUrl: 'https://cn-knight-wss.atm.run/xyzwonlinecopy/policy',
      // whiteList: 'https://cn-knight-wss.atm.run/xyzwonlinecopy/serverWhiteList/game',
      // submitEventUrl: 'https://cn-knight-wss.atm.run/xyzwonlinecopy/collect_event',
      // exchangeTicket: 'https://cn-knight-wss.atm.run/xyzwonlinecopy/exchange_ticket'
    },
    {
      serverUrl: 'https://cn-knight-wss.atm.run/xyzwonline/serverList/game',
      lastLoginUrl: 'https://cn-knight-wss.atm.run/xyzwonline/last_login',
      playerInfoUrl: 'https://cn-knight-wss.atm.run/xyzw_online_role_info',
      announcementUrl: 'https://cn-knight-wss.atm.run/xyzwonline/noticeInfo',
      policyUrl: 'https://cn-knight-wss.atm.run/xyzwonline/policy',
      whiteList: 'https://cn-knight-wss.atm.run/xyzwonline/serverWhiteList/game',
      submitEventUrl: 'https://cn-knight-wss.atm.run/xyzwonline/collect_event',
      exchangeTicket: 'https://cn-knight-wss.atm.run/xyzwonline/exchange_ticket'
    }
  ]

  public ResetData() {
    this.serverList = [];
    this.whiteServerList = [];
    this.whiteAccountList = [];
    this.lastLoginList = [];
    this.currentServerID = 0;
    this.currentAccountIndex = 0;
    this.urlIndex = 0;
    this.announcementList = [];
    this.serverCacheInfoList = [];
  }

  public Init() {
    if (DEV) {
      this.urlIndex = 0;
    }
    else {
      if (GM.ConfigMgr.IsOnline()) {
        this.urlIndex = 2;
      }
      else {
        this.urlIndex = 1;
      }
    }
  }

  public changeUrlIndex(index?: number) {
    if (this.urlTable[index]) {
      this.urlIndex = index;
    }
    else {
      if (this.urlTable[this.urlIndex + 1]) {
        this.urlIndex++;
      }
      else {
        this.urlIndex = 0;
      }
    }
  }

  public IsIntranet() {
    return this.urlIndex == 0;
  }

  private GetServerListUrl() {
    console.log("serverUrl:" + this.urlTable[this.urlIndex].serverUrl);
    return this.urlTable[this.urlIndex].serverUrl;
  }

  private GetLastLoginUrl() {
    console.log("lastLoginUrl:" + this.urlTable[this.urlIndex].lastLoginUrl);
    return this.urlTable[this.urlIndex].lastLoginUrl;
  }

  private GetWhiteListUrl() {
    console.log("whiteList:" + this.urlTable[this.urlIndex].whiteList);
    return this.urlTable[this.urlIndex].whiteList;
  }

  private GetExchangeTicketUrl() {
    console.log("exchangeTicketUrl:" + this.urlTable[this.urlIndex].exchangeTicket);
    return this.urlTable[this.urlIndex].exchangeTicket;
  }

  private GetPlayerInfoUrl() {
    const url = this.urlTable[this.urlIndex].playerInfoUrl + "/" + GM.ConfigMgr.GetChannel();
    console.log("playerInfoUrl:" + url);
    return url
  }

  private GetAnnouncementUrl() {
    console.log("announcementUrl:" + this.urlTable[this.urlIndex].announcementUrl);
    return this.urlTable[this.urlIndex].announcementUrl;
  }

  private GetPolicyUrl() {
    console.log("policyUrl:" + this.urlTable[this.urlIndex].policyUrl);
    return this.urlTable[this.urlIndex].policyUrl;
  }

  //请求服务器列表
  public async RequestServerList(): Promise<string> {
    const time = new Date().getTime();
    const url = this.GetServerListUrl() + `?appid=${1}&channel=${GM.ConfigMgr.GetChannel()}&version=1.0.0&t=` + time;
    return new Promise((resolve, reject) => {
      HttpHelper.Http('GET', url, null, async (error, datastr) => {
        if ("error" == error) {
          console.log("请求服务器列表失败!");
        }
        else if ("timeout" == error) {
          console.log("请求服务器列表超时!");
        }
        else {
          try {
            const ret = JSON.parse(datastr);
            console.log(ret);
            this.serverList = [];
            this.whiteServerList = [];
            ret.forEach(serverInfo => {
              this.serverList.push(serverInfo);
              if (serverInfo.whiteState == 1) { //将需要进行白名单判断的服务器记录下来
                this.whiteServerList.push(serverInfo);
              }
            })
            this.serverList.sort((a, b) => b.id - a.id);
            //反向匹配
            if (this.lastLoginList.length > 0) {
              var tempList = [];
              this.lastLoginList.forEach(serverData => {
                var serverInfo = this.GetServerInfo(serverData.id);
                if (serverInfo) {
                  serverData.serverInfo = serverInfo;
                  tempList.push(serverData);
                }
              })
              this.lastLoginList = tempList;
            }
            if (this.whiteServerList.length > 0) {
              const publicIP = await this.GetPublicIP()
              if (publicIP) {
                this.publicIP = publicIP;
                const reqWLErr = await this.RequestWhiteList()
                //服务器白名单处理
                this.ScreenServerList();
              }
            }
            else {
            }
          } catch (err) {
            console.log("请求服务器列表失败!");
          }
        }
        resolve(error);
      });
    })
  }

  //获取最近登录列表
  public async RequestLoginedList() {
    this.serverCacheInfoList = this.GetServerCacheInfoList();
    var toGet = (uin) => {
      const time = new Date().getTime();
      const url = this.GetLastLoginUrl() + `?uin=${uin}&channel=${GM.ConfigMgr.GetChannel()}&version=v${1}&t=` + time;
      return new Promise((resolve, reject) => {
        HttpHelper.Http('GET', url, null, (error, datastr) => {
          if ("error" == error) {
            console.log("拉取列表失败")
          }
          else if ("timeout" == error) {
            console.log("拉取列表超时!")
          }
          else {
            try {
              const ret = JSON.parse(datastr);
              this.lastLoginList = [];
              //反向匹配
              ret.ZoneIds.forEach((serverID, index) => {
                if (this.serverList.length == 0 || this.GetServerInfo(serverID)) {
                  this.lastLoginList.push({
                    id: serverID,
                    loginTime: ret.LoginTimes[index],
                    uid: ret.UidList[index],
                    index: ret.Index[index],
                    serverInfo: this.GetServerInfo(serverID),
                    playerInfo: this.serverCacheInfoList[serverID + '|' + ret.UidList[index]],
                  })
                }
              })
              this.lastLoginList.sort((a, b) => {
                return b.loginTime - a.loginTime;
              })
              //服务器白名单处理
              if (this.publicIP) {
                this.ScreenServerList();
              }
              //请求玩家信息
              this.InitPlayerInfo();
            } catch (err) {
              error = "拉取列表失败!";
            }
          }
          resolve(error);
        })
      })
    }
    if (GM.ConfigMgr.GetChannel() == eChannel.wxgame && GM.SDKMgr.User.GetUin() == "") {
      const uin = await this.ExchangeTicket();
      await toGet(uin);

    } else {
      await toGet(GM.SDKMgr.User.GetUin());
    }
  }

  private async ExchangeTicket() {
    const time = new Date().getTime();
    const url = this.GetExchangeTicketUrl() + `?sid=${GM.SDKMgr.User.GetToken()}&ch=${GM.ConfigMgr.GetChannel()}&t=` + time;
    return new Promise((resolve, reject) => {
      HttpHelper.Http('GET', url, null, (error, datastr) => {
        let isSuccess = false;
        if ("error" == error) {
          console.log("获取uin失败!");
        }
        else if ("timeout" == error) {
          console.log("获取uin超时!");
        }
        else {
          try {
            const ret = JSON.parse(datastr);
            let realUin = ret.accountId.match(/(.+)@\d$/)
            if (realUin) {
              realUin = realUin[1] as any;
            }
            else {
              realUin = ret.accountId as any;
            }
            GM.PlayerPM.SetValueByKey("wxgame_uin", null, realUin + "", false);
            isSuccess = true;
            resolve(realUin);
          } catch (err) {
            console.log("拉取列表失败!");
          }
        }
        if (!isSuccess) {
          resolve(GM.SDKMgr.User.GetUin());
        }

      })
    })
  }

  private RequestWhiteList() {
    const time = new Date().getTime();
    var url = this.GetWhiteListUrl() + `?appid=1&t=` + time;
    return new Promise((resolve, reject) => {
      HttpHelper.Http('GET', url, null, (error, datastr) => {
        if ("error" == error) {
          console.log("拉取列表失败!");
        }
        else if ("timeout" == error) {
          console.log("拉取列表超时!");
        }
        else {
          try {
            const ret = JSON.parse(datastr);
            this.whiteAccountList = [];
            for (const key in ret) {
              this.whiteAccountList.push(key);
            }
          } catch (err) {
            console.log("拉取列表失败!");
          }
        }
        resolve(error);
      })

    })
  }

  public RequestAnnouncementdList(cb, channelList) {
    var reqCount = 0;
    this.announcementList = [];
    var reqData = (channelStr) => {
      const time = new Date().getTime();
      var url = this.GetAnnouncementUrl() + `?qudao=${channelStr}&version=v${1}&t=` + time;
      HttpHelper.Http('GET', url, null, (error, datastr) => {
        if ("error" == error || "timeout" == error) {
          console.log(channelStr + "拉取公告失败!");
          reqCount = reqCount + 1;
          if (reqCount == channelList.length) {
            cb(this.announcementList);
          }
        }
        else {
          // console.log(channelStr + "拉取公告成功1", this.announcementList);
          try {
            reqCount = reqCount + 1;
            const ret = JSON.parse(datastr);
            for (var i = 0; i < ret.notice.length; i++) {
              var v = ret.notice[i];
              this.announcementList.push({
                id: v.id,
                title: v.title,
                type: v.type,
                content: v.content,
                startTime: v.startTime,
                endTime: v.endTime,
                isTop: v.isTop,
                activityId: v.activityId,
              })
            }
            this.announcementList.sort((a, b) => {
              return b.id - a.id;
            })
            // console.log(channelStr + "拉取公告成功2", this.announcementList);
            // console.log(reqCount + "拉取公告成功2.5", channelList.length);
            if (reqCount == channelList.length) {
              // console.log(channelStr + "拉取公告成功3", this.announcementList);
              cb(this.announcementList);
            }
          } catch (err) {
            console.log(channelStr + "拉取列表失败!");
            cb(this.announcementList);
          }
        }
      })
    }

    for (var i = 0; i < channelList.length; i++) {
      console.log("拉取列表", channelList[i]);
      reqData(channelList[i])
    }
  }

  public GetServerInfo(serverID: number): any {
    for (var i = 0; i < this.serverList.length; i++) {
      const serverInfo = this.serverList[i];
      if (serverInfo.id == serverID) {
        return serverInfo;
      }
    }
    return null;
  }

  //重刷数据
  public async isWhiteLimit() {
    return new Promise(async (resolve, reject) => {
      const serverListErr = await this.RequestServerList();
      if (serverListErr && !(DEBUG || GM.ConfigMgr.GetChannel() == eChannel.guest)) {
        resolve(false);
      }
      const wsUrl: string = await GM.ConfigMgr.GetGameServer();
      if (wsUrl) {
        resolve(true);
      }
      else {
        resolve(false);
      }
    });
  }


  public GetLastLoginServerInfo(serverID: number): any {
    for (var i = 0; i < this.lastLoginList.length; i++) {
      const serverInfo = this.lastLoginList[i];
      if (serverInfo.id == serverID) {
        return serverInfo;
      }
    }
    return null;
  }

  public SetServerCacheInfoList(serverID: number, info: any) {
    var cacheInfo = JSON.parse(GM.PlayerPM.GetValueByKey(PlayerPMList.ServerCacheInfoList, null, "{}", false));
    cacheInfo[serverID + '|' + info.uid] = info;
    var value = JSON.stringify(cacheInfo);
    GM.PlayerPM.SetValueByKey(PlayerPMList.ServerCacheInfoList, null, value, false);
  }

  public GetServerCacheInfoList() {
    var cacheInfo = JSON.parse(GM.PlayerPM.GetValueByKey(PlayerPMList.ServerCacheInfoList, null, "{}", false));
    return cacheInfo;
  }

  private ScreenServerList() {
    var uin = GM.SDKMgr.User.GetUin();
    if (this.whiteAccountList.indexOf(this.publicIP) == -1 && this.whiteAccountList.indexOf(uin) == -1) {
      var temp1 = [];
      var temp2 = [];
      this.serverList.forEach(serverInfo => {
        if (serverInfo.whiteState != 1) {
          temp1.push(serverInfo);
        }
      })
      this.serverList = temp1;
      this.lastLoginList.forEach(serverData => {
        if (!serverData.serverInfo || serverData.serverInfo.whiteState != 1) {
          temp2.push(serverData);
        }
      })
      this.lastLoginList = temp2;
    }
  }

  private RequestPlayerInfo(uid: number, serverID: number, cb?: (err: string) => void) {
    const time = new Date().getTime();
    var url = this.GetPlayerInfoUrl() + `?uid=${uid}&zone_id=${serverID}&t=` + time;
    HttpHelper.HttpBinary('GET', url, null, (error, data) => {
      if ("error" == error) {
        error = "拉取信息失败!";
      }
      else if ("timeout" == error) {
        error = "拉取信息超时!";
      }
      else {
        try {
          //todo
          const ret = proto.pb.LocalServerPlayerBaseInfo.decode(new Uint8Array(data));
          if (ret.errCode == 0 && ret.playerInfo) {
            this.lastLoginList.forEach(serverData => {
              if (serverData.uid == ret.playerInfo.uid) {
                serverData.playerInfo = ret.playerInfo;
                this.SetServerCacheInfoList(serverData.id, ret.playerInfo);
              }
            })
          }
          GM.EventMgr.Emit(EventList.REFRESHSERVERLIST);
          error = "Success";
        } catch (err) {
          error = "拉取信息失败!";
        }
      }
      cb && cb(error);
    })
  }

  private InitPlayerInfo() {
    this.lastLoginList.forEach(serverData => {
      this.RequestPlayerInfo(serverData.uid, serverData.id);
    })
  }

  private GetPublicIP(): Promise<Error | string | undefined> {
    return new Promise((resolve, reject) => {
      HttpHelper.Http('GET', "https://cn-knight-wss.atm.run/xyzw_wuhan_feature_ip", null, (error, datastr) => {
        let ip: string;
        if ("error" == error) {
          error = "拉取出口ip失败!";
        }
        else if ("timeout" == error) {
          error = "拉取出口ip超时!";
        }
        else {
          try {
            ip = datastr;
            console.log(`设备出口IP是:${ip}`);
          } catch (err) {
            error = "拉取出口ip失败!";
          }
        }
        ip ? resolve(ip) : reject(error || '未知错误');
      })
    })
  }

  public GetCurrentServerInfo(targetServerID?: number) {
    if (this.serverList.length > 0) {
      return this.GetServerInfo(targetServerID || this.GetCurrentServerID());
    }
    return null;
  }

  public SetCurrentServerID(id: number) {
    this.currentServerID = id;
  }

  public GetCurrentAccountIndex() { return this.currentAccountIndex; }

  public SetCurrentAccountIndex(index: number) {
    this.currentAccountIndex = index;
  }

  public GetAccountLoginUin() {
    var uin = GM.SDKMgr.User.GetUin();
    if (this.currentAccountIndex == 0) {
      return uin;
    }
    else if (this.currentAccountIndex == 1) {
      return uin + '@2'
    }
    else if (this.currentAccountIndex == 2) {
      return uin + '@3'
    }
  }

  private GetCurrentServerID() {
    //第一次获取服务器id,通过规则获取
    if (!this.GetServerInfo(this.currentServerID)) {
      if (this.serverList.length > 0) {
        if (this.lastLoginList[0]) {
          //使用最近登录的服
          this.SetCurrentServerID(this.lastLoginList[0].id)
          this.SetCurrentAccountIndex(this.lastLoginList[0].index);
          return this.lastLoginList[0].id;
        }
        else {
          //使用默认规则显示服务器哦
          for (var i = 0; i < this.serverList.length; i++) {
            const serverInfo = this.serverList[i];
            if (serverInfo.recommend) {
              this.SetCurrentServerID(serverInfo.id);
              this.SetCurrentAccountIndex(0);
              return serverInfo.id;
            }
          }
          var id = this.serverList[this.serverList.length - 1].id;
          this.SetCurrentServerID(id);
          this.SetCurrentAccountIndex(0);
          return id;
        }
      }
      else {
        console.log("服务器列表或最近登录列表获取失败");
        return 0;
      }
    }
    else {
      return this.currentServerID;
    }
  }

  //获取服务器列表
  public GetServerList() {
    return this.serverList;
  }

  public GetLastLoginList() {
    return this.lastLoginList;
  }

  //获取指定服务器上的账号
  public GetAccountInfoList(serverID: number, hangUpIndex?: number) {
    var infos: ServerRoleData[] = [];
    this.lastLoginList.forEach((item) => {
      if (item.id == serverID) {
        infos.push({
          uid: item.uid,
          playerInfo: item.playerInfo,
          index: item.index,
          hangUpIndex: hangUpIndex || 0,
        });
      }
    })
    infos.sort((a, b) => {
      return a.index - b.index;
    })
    return infos;
  }

  public GetPlayerInfo(serverID: number, uid: number) {
    var playerInfo = null;
    this.lastLoginList.forEach((item) => {
      if (item.id == serverID && item.uid == uid) {
        playerInfo = item.playerInfo;
      }
    })
    return playerInfo;
  }

  //判断是否是武汉内网访问
  public IsWuhanEnter() {
    HttpHelper.Http('GET', "http://172.16.16.237:3090//xyzw/wuhan_feature_code", null, (error, datastr) => {
      if ("error" == error) {
        error = "获取状态失败";
      }
      else if ("timeout" == error) {
        error = "获取状态失败!";
      }
      else {
        try {
          this.wuhanEnterState = true;
        } catch (err) {
          error = "获取状态失败!";
        }
      }
    })
  }

  //判断当前服务器是否被限制注册账号
  public CurrentServerRegisterLimit() {
    var currentServerInfo = this.GetCurrentServerInfo();
    if (currentServerInfo) {
      if (currentServerInfo.register == -1) {
        for (var i = 0; i < this.lastLoginList.length; i++) {
          const value = this.lastLoginList[i];
          if (currentServerInfo.id == value.id) {
            return false;
          }
        }
        return true;
      }
    }
    return false;
  }

  public getFightHost(): string {
    if (GM.ConfigMgr.GetChannel() == eChannel.zhiqu) {
      return "wss://cn-rouge-wss.atm.run/zombie_fight_online/1";
    } else {
      return "wss://cn-rouge-wss.atm.run/zombie_fight/1";
    }
    // if (GM.ConfigMgr.GetChannel() == eChannel.zhiqu) {
    //   return "ws://101.35.19.69:20060";
    // } else {
    //   return "ws://101.35.19.69:3000";
    // }
  }

}