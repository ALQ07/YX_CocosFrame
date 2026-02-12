import { error, sys } from "cc";
import GM from "../GM";
import { pb } from "../Protobuf/pb";
import { eChannel } from "../SDKMgr/SDKDefine";
import { UIEnum } from "../UIMgr/UIList";
import Utils from "../Utils/Utils";
import { GlobalNetProtocolListener } from "./GlobalNetProtocolListener";
import { eNetWorkConnectState } from "./Network";

export class LoginLogic {

    // 是否被强制下线了
    public static bForceOffline: boolean = false;
    private static reConnecting: boolean = false;

    /**
     * 登录

    /**
     * SDK登录
     */
    public static SDKLogin(): Promise<Error | string | undefined> {
        this.bForceOffline = false
        return new Promise(resolve => GM.SDKMgr.User.Login(err => resolve(err)));
    }

    /**
     * 游戏登录
     */
    public static GameLogin(bReconnect?: boolean, isGm: boolean = false): Promise<Error | string | undefined> {
        return new Promise(resolve => {
            let channel = isGm ? 'gm' : GM.ConfigMgr.GetChannel()
            const loginData: any = {
                token: GM.SDKMgr.User.GetToken(),
                uin: GM.SDKMgr.User.GetUin(),
                platform: sys.platform,
                channel: channel,
                version: GM.ConfigMgr.GetVersion(),
                serverId: 1,
                isReconnect: bReconnect || false,
                extra: [
                    GM.SDKMgr.User.GetExtra(),
                ],
            }
            const start_time = sys.now();
            GM.Network.SendMsg(101, loginData, (_, data: pb.SCLOGIN) => {
                if (data.errCode) {
                    if (data.errCode == 400) {
                        Utils.ShowTip('账号已被封禁!');
                    }
                    resolve('游戏登录失败，错误码:' + data.errCode);
                } else {
                    if (data.player.playerInfo.uid) {
                        // 缓存本次登录与服务器时间差
                        // const end_time = sys.now();
                        // GM.ConfigMgr.DiffTime = (Number(data.player.serverInfo.syncTime) - start_time) - (end_time - start_time);
                        // console.log('服务器时间差', GM.ConfigMgr.DiffTime);
                        //手动同步数据
                        GM.DataMgr.ProcessData(101, data, () => {
                            resolve(null);
                        });
                    } else {
                        resolve('账号数据错误');
                    }
                }
            }, null, { notSync: true })
        }
        );
    }

    /**
     * 连接服务器
     */
    public static async Connect(): Promise<Error | string | undefined> {
        let wsUrl: string = await GM.ConfigMgr.GetGameServer();
        // if (GM.ConfigMgr.GetChannel() == eChannel.zhiqu) {
        //     wsUrl = "wss://cn-rouge-wss.atm.run/zombiegame_online/1";
        // } else {
        //     // wsUrl = "wss://cn-rouge-wss.atm.run/zombiegame/1";
        // }

        return new Promise(resolve => GM.Network.Connect(wsUrl, (code: eNetWorkConnectState, err: string) => {
            err = err || '连接失败';
            if (eNetWorkConnectState.Success == code) {
                err = '';
                GlobalNetProtocolListener.Run();
            }
            if (eNetWorkConnectState.Close == code) {
                err = '连接关闭';
                //异常关闭需要重连
                this.reconnect(10);
            }
            if (eNetWorkConnectState.Error == code) {
                err = '连接错误';
                //错误不重连
                //所属服务器快速重启，需要重连
                this.reconnect(10);
            }
            resolve(err);
        }));
    }

    /**
     * 重连
     * @param time 重连次数
     */
    private static async reconnect(time: number): Promise<void> {
        if (time == 10 && this.reConnecting) return; //如果已经在重连中，不再重复重连
        this.reConnecting = true;
        if (GM.UIMgr.FindByClassByPrefabeUrl(UIEnum.UILogin.prefab)) {
            console.warn('重连失败，当前正在登录界面.');
            return;
        }

        if (this.bForceOffline || time <= 0) {
            console.warn('重连失败，请检查网络.');
            Utils.ShowTip('重连失败，请重新登录!');
            this.reConnecting = false;
            GM.UIMgr.HideLoading();
            LoginLogic.GotoLoginUI();
            return;
        }

        try {
            // 重流流程开始前，先关闭连接
            GM.Network.Close();
            GM.UIMgr.ShowLoading(`断线重连中, 倒数${time}次...`);
            // Utils.ShowTip(`断线重连中, 倒数${time}次，`);
            const channel = GM.ConfigMgr.GetChannel();


            const iswebChannel = channel == "guest" || channel == "web1";
            const SDKLoginError = iswebChannel ? "" : await this.SDKLogin();
            if (SDKLoginError) {
                throw (new Error('SDK登录失败，请检查网络.'));
            }

            const ConnectError = await this.Connect();
            if (ConnectError) {
                throw (new Error('连接失败，请检查网络.'));
            }

            const GameLoginError = await this.GameLogin(true);
            if (GameLoginError) {
                GM.Network.Close();
                throw (new Error('游戏登录失败，请检查网络.'));
            }

            this.reConnecting = false;
            GM.UIMgr.HideLoading();
            //重连成功后，发送事件
            GM.EventMgr.Emit(GM.EventMgr.EventList.RECONNECT_SUCCESS);
        }
        catch (e) {
            console.warn(e);
            console.warn('重连失败,3s后重连');

            await this.Sleep(3000);
            this.reconnect(time - 1);
        }
    }

    /**
     * 切换账号
     */
    public static async changeAccount(serverID: number, index: number, cb?: () => void) {
        // if (GM.ConfigMgr.GetChannel() == eChannel.wxgame) {
        //     const loginErr = await LoginLogic.SDKLogin();
        //     if (loginErr) {
        //         error(loginErr);
        //         return
        //     }
        // }

        // GM.Network.Close();
        // GM.UIMgr.Clear();
        // GM.AudioMgr.stop();

        // const targetUin = GM.SDKMgr.User.GetUin() + (index == 0 ? '' : (index == 1 ? '@2' : '@3'));
        // const connectErr = await LoginLogic.Connect(serverID);
        // if (connectErr) {
        //     error(connectErr);
        // }
        // else {
        //     const gameLoginErr = await LoginLogic.GameLogin(targetUin, serverID);
        //     if (gameLoginErr) {
        //         error(gameLoginErr);
        //         return;
        //     }
        //     else {
        //         //获取最新的服务器列表和最近登录服务器
        //         GM.DataMgr.ServerListMgr.RequestServerList();
        //         GM.DataMgr.ServerListMgr.RequestLoginedList();
        //         GM.DataMgr.ServerListMgr.SetCurrentServerID(serverID);
        //         GM.DataMgr.ServerListMgr.SetCurrentAccountIndex(index);
        //         cb && cb();
        //         LoginLogic.LoadGameMainPage();
        //     }
        // }
    }

    private static GotoLoginUI() {
        GM.Network.Close();
        GM.UIMgr.Clear();
        GM.AudioMgr.stop();
        LoginLogic.SDKLogin().then(err => {
            if (err) {
                return Promise.reject(err);
            } else {
                GM.UIMgr.Open(UIEnum.UILogin);
            }
        }).catch(err => error(err));
    }


    private static ReloadGame() {
        location.reload();
    }

    private static Sleep(time: number) {
        return new Promise<void>((resolve, reject) => setTimeout(() => resolve(), time));
    }
}