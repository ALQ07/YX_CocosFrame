import { IDataChange } from "../DataMgr/PlayerMgr/PlayerMgr";

//渠道枚举
export enum eChannel {
    wxgame = "wxgame",  //微信小游戏
    micro = "micro",    //微端
    guest = "guest",    //web-mobile游客渠道
    qqgame = "qqgame",  //qq小游戏
    ttgame = "ttgame",  //头条小游戏
    zfbgame = "zfbgame",//支付宝小游戏
    web1 = "web1",    //web-mobile 1渠道
    zhiqu = "zhiqu",    //知趣
}

//充值结果
export enum ePayResultCode {
    Success = 0,
    Fail = 1,
    Cancel = 2,
    Waiting = 3,
}

//激励视频广告播放结果
export enum ePlayADResult {
    BeginPlay = 0,  //开始播放
    EndPlay = 1,    //结束播放
    Error = 2,      //播放错误
    NotFinished = 3, //播放未完成
    NoCount = 4,    //次数不足
    NoSupport = 5,  //不支持广告
}

//广告类型
export enum eADType {
    AddEnergy = 1,
    BattleBox = 2,
    BattleResult = 3,
    FightItem = 4,
    TreasureHunt = 5,
    AutoFight = 6,
}

//检查更新结果
export enum eCheckUpdateResult {
    NoUpdate,
    NeedUpdate,
    Error,
}

//分享类型
export enum eShareType {
    /** 邀请人 */
    Inviter = 'inviter',
    /** 红包 */
    Hongbao = 'hongbao',
    /** 招募援军 */
    Help = 'help',
}

//屏幕参数信息
export type ScreenInfo = {
    width: number;//屏幕宽
    height: number;//屏幕高
    scale?: number;//屏幕缩放比例
    safeWidth?: number;//屏幕安全宽
    safeHeight?: number//屏幕安全高
    safeTop?: number; //屏幕顶部安全距离
    safeBottom?: number;//屏幕底部安全距离
};

//userInfo
export type UserInfo = {
    name?: string; //昵称
    icon?: string;//头像地址
};

//支付参数
export type PayParam = {
    priceId: number,//价格id
    num: number,//数量
};

//支付结果
export type PayResult = {
    priceId: number,//价格id
    dclist: Readonly<IDataChange[]>;
};

export type PayCallback = (data?: PayResult) => void;

export type GetUserInfoArg = {
    createButton?: { left: number, top: number, width: number, height: number } // 目前仅微信使用
    onCreated?: (button: any) => void
}
/**
 * 系统接口
 */
export interface ISystem {
    /**
     * 获取分享数据
     * @param type 1 好友邀请, 2 红包
     */
    GetShareData: (type: number) => any;

    /**
     * 检查更新
     * @param cb 
     */
    CheckUpdate?(cb: (ret: eCheckUpdateResult) => void): void;

    /**
     * 获取屏幕信息
     */
    GetScreenInfo(): ScreenInfo;
    /**
    * 获取顶部状态栏高度
    */
    GetNotchHeight(): number;

    /**
     * 获取启动参数
     * @param data 
     */
    GetLaunchInfo?(data: any): any;

    /**
     * 跳转到游戏
     * @param data 
     */
    GotoGame(data:
        { appId: string, extraData: Object, success: Function } //微信跳转参数
        | any
    ): void;

    /**
     * 订阅消息,订阅成功后需要发消息告诉服务器模板id和openId（uin）
     */
    SubscribeMessage?(data:
        { tmplIds: string[], success: (tmplId: string) => void } //微信订阅参数
        | any
    ): void

    Clipboard?(str: string): void;

    /** 重启游戏 */
    RestartGame(autoLogin?: boolean): void;

    /**平台轻量弹框 */
    ShowBulletFrame?(data: {
        title: string,
        content: string,
        confirmText?: string,
        confirmColor?: string,
        cb: (res: any) => void,
    }): void;
}

/**
 * 用户接口
 */
export interface IUser {

    LaunchQuery: { query: Object; } | undefined;
    /**
     * 获取Uin
     */
    GetUin(): string;

    /**
     * 获取token
     */
    GetToken(): string;

    /**
     * 获取额外信息，可以把任意想要的sdk相关信息转成json字串返回
     */
    GetExtra(): string;

    /**
     * 登录
     * @param cb 
     */
    Login(cb: (errStr: string) => void): void;

    /**
     * 登出
     */
    Logout(): void;

    /**
     * 分享
     * @param data //渠道分享参数
     * @param cb //分享成功的回调 
     */
    Share?(data:
        { title: string, imageUrl: string, imageUrlId: string, query: string } | any, cb?: Function
    ): void;

    getStorageInfo?(): void;

    /**
     * 显示用户中心（微端知趣sdk）
     */
    ShowUser?(): void;

    /**
     * 是否强制更新
     */
    IsUpdataApk?(): boolean;

    /**
     * 通过key获取安卓的缓存值
     * @param key 
     */
    GetAndroidCacheData?(key: string): string;

    /**
     * 设置安卓的缓存值
     * @param key 
     * @param value 
     */
    SetAndroidCacheData?(key: string, value: string): void;

    /**
     * 通过key删除安卓的缓存值
     * @param key 
     */
    DeleteAndroidCacheData?(key: string): void;

    /**
     * 获取用户信息
     * @param cb 
     */
    GetUserInfo?(arg?: GetUserInfoArg): Promise<UserInfo>;

    /**
     * 上报数据
     * @param data json字串
     */
    UploadData?(data: string): void;

    /**
     * 设置托管数据（设置开方数据域数据）
     */
    SetOpenData?(data: { list: { key: string, value: string }[] }): void;
}

/**
 * 支付接口
 */
export interface IPay {
    /**
     * 支付
     * @param data 支付参数
     * @param cb 回调
     */
    Pay(data: PayParam, cb: PayCallback): void;
    /**
     * 结算订单类
     *
     * @param type 订单类型，可选值为 0、1 或 2, 0: 实时推送，1: 杀进程登录，2: 重连回主界面
     * @param cb 回调
     */
    SettlementOrder(type: 0 | 1 | 2, pc: PayCallback): void;
}

/**
 * 广告接口
 */
export interface IAD {

    /**
     * 是否支持广告
     */
    IsSupportAD(): boolean;

    /**
     * 是否显示banner广告
     */
    IsShowBanner(): boolean;

    /**
     * 显示banner广告
     */
    ShowBanner(): void;

    /**
     * 影藏banner广告
     */
    HideBanner(): void;

    /**
     * 播放激励视频
     * @param data 
     * @param cb 
     */
    PlayRewardVideo(data: any, cb?: (adUnId: string, retCode: ePlayADResult) => void): void;
}

/**
 * 子域接口
 */
export interface ISubContent {

    /**
     * 给子域发消息
     */
    PostMessage(data: any): void
}