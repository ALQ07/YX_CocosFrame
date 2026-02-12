import GM from "../../GM";
import { pb } from "../../Protobuf/pb";
import { GetUserInfoArg, IUser, UserInfo } from "../SDKDefine";
import { WXLaunchInfo } from "./wxgameSystem";

const wx = window["wx"]
export class wxgameUser implements IUser {

    private uin;
    private token;
    private userInfo = null;

    LaunchQuery: { query: Object; } | undefined;

    constructor() {
        this.LaunchQuery = wx.getLaunchOptionsSync();
    }

    GetUin(): string {
        const uin = GM.PlayerPM.GetValueByKey("wxgame_uin", null, "", false);
        this.uin = uin;
        return this.uin;
    }

    GetToken(): string {
        return this.token;
    }

    GetExtra(): string {
        return JSON.stringify(this.userInfo);
    }

    GetUserInfo(arg?: GetUserInfoArg): Promise<UserInfo> {
        return new Promise((resolve, reject) => {
            this.GetUserInfoWithAuthorize(arg, (res: any) => {
                if (res) {
                    this.userInfo = { name: res.nickName, icon: res.avatarUrl };
                    resolve({ name: res.nickName, icon: res.avatarUrl });
                }
                else {
                    resolve({});
                }
            })
        });
    }

    Login(cb: (errStr: string) => void) {
        wx.login({
            success: async (res) => {
                this.token = res.code;
                cb(null);
                // //调用用户授权接口
                // const userInfo = await this.GetUserInfo();
                // if (userInfo.name || userInfo.icon) {
                //     //授权成功
                //     this.userInfo = userInfo;
                //     //修改玩家信息
                //     GM.Network.SendMsg(14901, userInfo, (proto: number, data: pb.ISCResult) => {
                //         if (data.code === 0) {
                //             console.log("玩家信息修改成功！");
                //         }
                //     }, null);
                // }

            }, fail: (res) => {
                console.error(JSON.stringify(res));
                cb("wx login fail");
            }
        });
    }

    Logout(): void {
    }

    getStorageInfo() {
        wx.getStorageInfo({
            success(res) {
                wx.showModal({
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
                wx.offShow(func);
            };
            // 监听小游戏回到前台的事件
            wx.onShow(func);
        }
        return wx.shareAppMessage(data);
    }

    /**
     * 设置开方数据域数据
     */
    SetOpenData(data: { list: { key: string, value: string }[] }): void {
        wx.setUserCloudStorage({
            KVDataList: data.list,
            success: () => {

            }, fail: () => {
                console.error("WxOpenDataUpload error:" + JSON.stringify(data));
            }, complete: () => {

            }
        });
    }
    /**
     * 设置开方数据域数据
     */
    ClearOpenData(data: { list: { key: string }[] }): void {

    }

    GetUserInfoWithAuthorize(arg: GetUserInfoArg, cb: (res: Object) => void) {
        let windowInfo = wx.getWindowInfo();
        wx.getSetting({
            success(res) {
                if (res.authSetting['scope.userInfo']) {
                    console.log("用户已授权");
                    if (arg && arg.onCreated) {
                        arg.onCreated(null);
                    }
                    wx.getUserInfo({
                        success: function (res) {
                            cb(res.userInfo);
                        },
                        fail: () => {
                            cb(null);
                        }
                    });
                }
                else {
                    console.log("用户未授权");
                    const bCustom = arg && arg.createButton;
                    let button = wx.createUserInfoButton({
                        type: 'text',
                        text: '',
                        style: {
                            left: bCustom ? bCustom.left : 0,
                            top: bCustom ? bCustom.top : 0,
                            width: bCustom ? bCustom.width : windowInfo.screenWidth,
                            height: bCustom ? bCustom.height : windowInfo.screenHeight,
                            lineHeight: bCustom ? bCustom.height : windowInfo.screenHeight,
                            backgroundColor: '#00000000',
                            // backgroundColor: '#00000090',
                            borderColor: "#000000",
                            borderWidth: 0,
                            textAlign: 'center',
                            fontSize: 16,
                            borderRadius: 4
                        },
                        withCredentials: false
                    });
                    button.onTap((res) => {
                        button.destroy();
                        if (res.userInfo) {
                            console.log("用户授权:", res);
                            cb(res.userInfo);
                        } else {
                            console.log("用户拒绝授权:", res);
                            cb(null);
                        }
                    });
                    if (arg && arg.onCreated) {
                        arg.onCreated(button);
                    }
                }
            }
        })
    }

    UploadData(data: string): void {

    }
}