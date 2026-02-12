import { IUser } from "../SDKDefine";

const zfb = window["my"];
export class ZFBgameUser implements IUser {

    private uin;
    private token;
    private userInfo = null;

    LaunchQuery: { query: Object; } | undefined;

    constructor() {
        this.LaunchQuery = zfb.getLaunchOptionsSync();
        console.log(this.LaunchQuery);
    }

    GetUin(): string {
        return this.uin;
    }

    GetToken(): string {
        return this.token;
    }

    GetExtra(): string {
        return "";
    }

    GetUesrInfo(): Promise<{ name: string, icon: string }> {
        return new Promise((resolve, reject) => {
            this.GetUserInfoWithAuthorize((res: any) => {
                if (res) {
                    resolve({ name: res.nickName, icon: res.avatarUrl });
                }
                else {
                    resolve({ name: "", icon: "" });
                }
            })
        });
    }

    Login(cb: (errStr: string) => void) {
        zfb.getAuthCode({
            scopes: 'auth_user',
            success: (res) => {
                this.token = res.authCode;
                cb(null);
                //调用用户授权接口
                this.GetUesrInfo().then((userInfo: { name: string, icon: string }) => {
                    if (userInfo.name || userInfo.icon) {
                        //授权成功
                        this.userInfo = userInfo;
                    }
                });
            },
            fail: (res) => {
                console.error(JSON.stringify(res));
                cb("授权失败！");
            }
        });
    }

    Logout(): void {
    }

    getStorageInfo() {
        zfb.getStorageInfo({
            success(res) {
                zfb.alert({
                    title: '缓存大小',
                    content: 'keys' + res.keys + 'currentSize' + res.currentSize + 'limitSize' + res.limitSize,
                    success: function (res) {

                    }
                });

            }
        })
    }

    public shareStartTime: number;
    Share(data: { title: string, imageUrl: string, imageUrlId: string, query: string }, cb?: Function) {
        if (cb) {
            this.shareStartTime = new Date().getTime();
            let func: Function = (_res: any) => {
                let isShareSuccess: boolean = false;
                if (this.shareStartTime <= 0) {
                    // 不处理
                } else {
                    // 判断转发成功与否，按时间处理
                    let interval: number = new Date().getTime() - this.shareStartTime;
                    this.shareStartTime = -1;
                    // 我这里间隔设置为2.5s
                    if (interval / 1000 >= 2) {
                        isShareSuccess = true;
                    }
                    cb(isShareSuccess);
                }
                // 取消监听小游戏回到前台的事件
                zfb.offShow(func);
            };
            // 监听小游戏回到前台的事件
            zfb.onShow(func);
        }
        return zfb.shareAppMessage(data);
    }

    /**
     * 设置开方数据域数据
     */
    SetOpenData(data: { list: { key: string, value: string }[] }): void {
        // zfb.setUserCloudStorage({
        //   KVDataList: data.list,
        //   success: () => {

        //   }, fail: () => {
        //     console.error("zfbOpenDataUpload error:" + JSON.stringify(data));
        //   }, complete: () => {

        //   }
        // });
    }
    /**
     * 设置开方数据域数据
     */
    ClearOpenData(data: { list: { key: string }[] }): void {

    }

    GetUserInfoWithAuthorize(cb: (res: Object) => void) {
        zfb.getAuthUserInfo({
            success: function (res) {
                cb(res);
            },
            fail: () => {
                cb(null);
            }
        });
    }
}