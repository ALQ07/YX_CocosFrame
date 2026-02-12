import { _decorator, Button, Component, error, Node } from "cc";
import Utils from "db://assets/GM/Utils/Utils";
import GM from "../../../GM/GM";
import { LoginLogic } from "../../../GM/Network/LoginLogic";
import { eChannel } from "../../../GM/SDKMgr/SDKDefine";
import { UIEnum } from "../../../GM/UIMgr/UIList";
import { DEBUG } from "cc/env";


const { ccclass, property } = _decorator;


@ccclass
export class UILogin extends Component {

    @property(Node)
    public btnLogin: Node;
    private waiting: boolean = false;
    static isGm: boolean = false;


    protected onLoad(): void {
        this.btnLogin.on(Button.EventType.CLICK, () => {
            this.onLogin();
        }, this);


    }

    start() {
        this.btnLogin.active = false;
        this.onLogin();
    }

    async onLogin() {
        if (!this.waiting) {
            this.waiting = true;


            const loginErr = await LoginLogic.SDKLogin();
            if (loginErr) {
                this.btnLogin.active = true;
                this.waiting = false;
                //this.ShowLoading(false);
                return Promise.reject(loginErr);
            }
            else {
                // GM.Network.Close();

                //获取服务器列表和最近登录列表
                const serverListErr = await GM.DataMgr.ServerListMgr.RequestServerList();
                if (serverListErr && !(DEBUG || GM.ConfigMgr.GetChannel() == eChannel.guest)) { //没有获取到服务器列表，需要阻塞流程,调试模式不阻塞流程
                    this.btnLogin.active = true;
                    this.waiting = false;
                    //this.ShowLoading(false);
                    error(serverListErr);
                    return;
                }
                const loginedListErr = await GM.DataMgr.ServerListMgr.RequestLoginedList();
                //判断服务器状态
                const currentInfo = GM.DataMgr.ServerListMgr.GetCurrentServerInfo();
                if (currentInfo) {
                    if (currentInfo.state == 1004) {
                        Utils.ShowTip("服务器维护中");
                        this.btnLogin.active = true;
                        this.waiting = false;
                        //this.ShowLoading(false);
                        error("服务器维护中");
                        return;
                    }
                    if (currentInfo.state == 1005) {
                        Utils.ShowTip("服务器尚未开启");
                        this.btnLogin.active = true;
                        this.waiting = false;
                        //this.ShowLoading(false);
                        error("服务器尚未开启");
                        return;
                    }
                    if (GM.DataMgr.ServerListMgr.CurrentServerRegisterLimit()) {
                        Utils.ShowTip("当前服务器已关闭注册");
                        this.btnLogin.active = true;
                        this.waiting = false;
                        //this.ShowLoading(false);
                        error("当前服务器已关闭注册");
                        return;
                    }
                }
                else {
                    if (GM.ConfigMgr.GetChannel() == eChannel.wxgame) {
                        //UILogin.ShowAnnouncement([GM.ConfigMgr.GetChannel()]);
                    }
                    else {
                        Utils.ShowTip("服务器维护中");
                    }
                    this.btnLogin.active = true;
                    this.waiting = false;
                    //this.ShowLoading(false);
                    error("服务器错误");
                    return;
                }


                const connectErr = await LoginLogic.Connect();
                if (connectErr) {
                    Utils.ShowTip("当前网络连接异常，请稍后再试");
                    this.btnLogin.active = true;
                    this.waiting = false;
                    //this.ShowLoading(false);
                    error(connectErr);
                }
                else {
                    if (GM.ConfigMgr.GetChannel() == eChannel.wxgame) {
                        const loginErr = await LoginLogic.SDKLogin();
                        if (loginErr) {
                            this.btnLogin.active = true;
                            this.waiting = false;
                            //this.ShowLoading(false);
                            return Promise.reject(loginErr);
                        }
                    }
                    const gameLoginErr = await LoginLogic.GameLogin(null, UILogin.isGm);
                    if (gameLoginErr) {
                        Utils.ShowTip("登录游戏失败，请稍后再试");
                        this.btnLogin.active = true;
                        this.waiting = false;
                        //this.ShowLoading(false);
                        error(gameLoginErr);
                        return;
                    }
                    else {
                        //this.LoadGameMainPage();
                        GM.UIMgr.Open(UIEnum.UILoad);
                        GM.UIMgr.Close(this.node);
                    }
                }
            }
        }
    }


}
