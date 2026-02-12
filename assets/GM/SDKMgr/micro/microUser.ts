import { sys } from "cc";
import { IUser } from "../SDKDefine";

const micro = window["NativeSDKDelegate"];
export class microUser implements IUser {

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
        return "";
    }
    Share?(data: any): void {
        //throw new Error("Method not implemented.");
    }

    public Login(cb?: (errStr: string) => void): Promise<string> {
        return new Promise((reslove) => {
            console.log("xxxxxxxxxxxxx");
            const initCB = "MetekInitCallback" + sys.now();
            window[initCB] = (initArg) => {
                console.log("InitSDK callback json:" + initArg);
                //调用登录接口
                const LoginCB = "MetekLoginCallback" + sys.now();
                window[LoginCB] = (loginArg) => {
                    console.log("LoginSDK callback json:" + loginArg);
                    const loginInfo = JSON.parse(loginArg);
                    if (loginInfo.code == 0) {
                        console.log("login success");
                        this.uin = loginInfo["SdkLoginInfo"]["uid"];
                        this.token = loginInfo["SdkLoginInfo"]["token"];
                        cb && cb(null);
                        reslove(null);
                    }
                    else {
                        console.log("login fail:" + loginInfo["message"]);
                        cb(loginInfo["message"]);
                        reslove(loginInfo["message"]);
                    }
                }
                micro.SDKLogin(JSON.stringify({ callbackFunctionName: LoginCB }));
            };
            micro.InitSDK(JSON.stringify({ callbackFunctionName: initCB }));
        });

    }

    Logout(): void {
        micro.SDKLoginOut();
    }

    IsUpdataApk(): boolean {
        //知趣用户中心
        return !micro.showUser;
    }

    ShowUser(): void {
        micro.showUser();
    }

    GetAndroidCacheData(key: string) {
        return micro.GetCacheData(key);
    }

    SetAndroidCacheData(key: string, value: string) {
        micro.SetCacheData(key, value);
    }

    DeleteAndroidCacheData(key: string) {
        micro.DeleteCacheData(key);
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

