import GM from "../../GM";
import { UIEnum } from "../../UIMgr/UIList";
import { IUser } from "../SDKDefine";

export class guestUser implements IUser {

    private uin: string = "";
    private token: string = "";

    LaunchQuery: { query: Object; } | undefined;

    GetUin(): string {
        return this.uin;
    }

    GetToken(): string {
        return this.token;
    }

    GetExtra(): string {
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
        console.log("gswl:" + param.gswl);
        return param.gswl || "";
    }

    Share?(data: any): void {
        //throw new Error("Method not implemented.");
    }

    public Login(cb?: (errStr: string) => void): Promise<string> {
        //打开登录界面
        return new Promise((reslove) => {
            const closeCB = (data) => {
                this.uin = data.account;
                this.token = data.password;
                cb && cb(null);
                reslove(null);
            };
            GM.UIMgr.Open(UIEnum.UIGuestLogin, closeCB as any);
        });
    }

    Logout(): void {
        throw new Error("Method not implemented.");
    }

    UploadData(data: string): void {
        const micro = window["NativeSDKDelegate"];
        if (!micro) {
            console.log("没有找到NativeSDKDelegate");
            return;
        }
        if (!micro.UploadData) {
            console.log("没有找到UploadData方法");
            return;
        }

        micro.UploadData(data);
    }

}