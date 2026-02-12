import { sys } from "cc";
import { DEBUG, DEV, EDITOR } from "cc/env";
import { eChannel } from "../SDKMgr/SDKDefine";
import ServerConfig from "./ServerConfig";
import gameVersion from "./Version";
import channel from "./Channel";
import GM from "../GM";

/**
 * 全局游戏配置信息
 */
export default class ConfigMgr {

    private static instance: ConfigMgr;

    protected constructor() {
    }

    public static getInstance(): ConfigMgr {
        if (!ConfigMgr.instance) {
            ConfigMgr.instance = new ConfigMgr();
        }
        return ConfigMgr.instance;
    }

    /**
     * 获取服务器列表 
     * 返回 websocet 连接地址 如wss://atmh5bill.atm.run:443/ccz/1  或 ws://172.16.16.116:8008/ccz/2
     */
    public GetGameServer(targetServerID?: number): Promise<string> {
        return new Promise((resolve, reject) => {
            const curSerInfo = GM.DataMgr.ServerListMgr.GetCurrentServerInfo(targetServerID);
            let serverHost;
            if (curSerInfo) {
                serverHost = curSerInfo.addr;
            }
            console.log("get current server:" + serverHost);
            resolve(serverHost);
        });
    }

    /**
     * 获取版本字符串
     */
    public GetVersion(): string {
        return gameVersion;
    }

    /**
     * 获取当前渠道
     *
     * 首先尝试从URL参数中获取渠道，并进行有效性检查。
     * 如果URL参数中的渠道无效，则尝试使用全局变量`channel`（如果已定义）。
     * 如果上述两种方式均失败，则根据当前平台返回不同的渠道标识符：
     * - 如果是在微信小游戏平台，返回`wxgame`。
     * - 如果是在支付宝小游戏平台，返回`zfbgame`。
     * 如果上述条件均不满足，则返回`guest`表示默认或未知渠道。
     *
     * @returns {string} 返回当前渠道的标识符。
     */
    public GetChannel(): string {
        const lunchChannel = this.GetUrlParams().channel;
        if (lunchChannel) {
            return lunchChannel;
        }
        if (channel) {
            return channel
        }
        if (sys.Platform.WECHAT_GAME == sys.platform) {
            return eChannel.wxgame;
        }
        if (sys.Platform.ALIPAY_MINI_GAME == sys.platform) {
            return eChannel.zfbgame;
        }
        return "guest";
    }

    public getWxDev() {
        const channel = this.GetChannel();
        if (channel === eChannel.wxgame) {
            const wxAccInfo = window['wx'].getAccountInfoSync();
            return wxAccInfo.miniProgram.envVersion
        }
        return '';
    }

    public IsOnline(): boolean {
        if (this.GetChannel() === eChannel.wxgame) {
            if (GM.ConfigMgr.getWxDev() === 'develop' || GM.ConfigMgr.getWxDev() === 'trial') {
                return false;
            }
            else {
                return true;
            }
        }
        else if (this.GetChannel() == eChannel.web1 || this.GetChannel() == eChannel.micro) {
            return true;
        }
        else {
            return false;
        }
    }

    public IsSupportShare(): boolean {
        if (channel) {
            return channel == eChannel.qqgame;
        }
        if (sys.Platform.WECHAT_GAME == sys.platform) {
            return true;
        }
        return false;
    }

    /**
     * 获取版本code
     */
    public GetVersionCode(ver?: string): number {
        let v: string = ver || this.GetVersion();
        let va = v.split(".");
        console.assert(va.length == 3, "error: GetVersionCode");
        let code = 0;
        try {
            code = parseInt(va[0]) * 1000000 + parseInt(va[1]) * 1000 + parseInt(va[2]);
        } catch (error) {
            console.error("error: GetVersionCode parse");
        }
        return code;
    }

    /**
     * 是否大版本更新
     */
    public IsBigVersionUpdate(ver: string) {
        const currnetVersion = this.GetVersion();
        const targetVersion = ver;
        if (!currnetVersion || !targetVersion) {
            console.error("version must be no-null");
            return false;
        }
        var cvers = currnetVersion.split(".");
        var tvers = targetVersion.split(".");
        if (cvers.length != tvers.length) {//版本格式不一样
            console.error("version must be the same format");
            return false;
        }
        if (cvers.length < 3 || tvers.length < 3) {//版本格式错误（点分位数太少）
            console.error("version format error");
            return false;
        }
        if (cvers[0] != tvers[0] || cvers[1] != tvers[1]) {//判断高位版本是否一样
            return true;
        }

        return false;

    }

    /**
     * 获取日志上报地址
     */
    public GetLogReportUrl(): string {
        return "https://atmh5log.atm.run/collect";
    }


    /**
     * 获取当前网页链接中包含的参数
     *
     * @returns 返回解析后的URL参数对象，其中每个键对应一个URL参数名，每个值对应URL参数的值
     */
    public GetUrlParams() {
        if (sys.Platform.MOBILE_BROWSER == sys.platform) {

            //获取网页链接中包含的参数
            const parseUrlParam = (url: string): Object => {
                const params = url.split("?")[1];
                if (!params) return {};
                return params.split("&").reduce((pre, cur) => {
                    const [key, value] = cur.split("=");
                    pre[key] = value;
                    return pre;
                }, {});
            };
            const url = window.location.href;
            const param = parseUrlParam(url) as any;
            return param;
        }
        else {
            return {};
        }
    }
}