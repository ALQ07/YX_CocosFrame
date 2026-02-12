import GM from "../GM";
import { guestAD } from "./guest/guestAD";
import { guestPay } from "./guest/guestPay";
import { guestSubContent } from "./guest/guestSubContent";
import { guestSystem } from "./guest/guestSystem";
import { guestUser } from "./guest/guestUser";
import { microAD } from "./micro/microAD";
import { microPay } from "./micro/microPay";
import { microSystem } from "./micro/microSystem";
import { microUser } from "./micro/microUser";
import { qqgameAD } from "./qqgame/qqgameAD";
import { qqgameSubContent } from "./qqgame/qqgameSubContent";
import { qqgameSystem } from "./qqgame/qqgameSystem";
import { qqgameUser } from "./qqgame/qqgameUser";
import { eChannel, IAD, IPay, ISubContent, ISystem, IUser } from "./SDKDefine";
import { ttgameAD } from "./ttgame/ttgameAD";
import { ttgameSubContent } from "./ttgame/ttgameSubContent";
import { ttgameSystem } from "./ttgame/ttgameSystem";
import { ttgameUser } from "./ttgame/ttgameUser";
import { wxgameAD } from "./wxgame/wxgameAD";
import { wxgamePay } from "./wxgame/wxgamePay";
import { wxgameSubContent } from "./wxgame/wxgameSubContent";
import { wxgameSystem } from "./wxgame/wxgameSystem";
import { wxgameUser } from "./wxgame/wxgameUser";
import { ZFBgameAD } from "./zfbgame/zfbgameAD";
import { ZFBgameSubContent } from "./zfbgame/zfbgameSubContent";
import { ZFBgameSystem } from "./zfbgame/zfbgameSystem";
import { ZFBgameUser } from "./zfbgame/zfbgameUser";

export class SDKMgr {
    System: ISystem = null;
    User: IUser = null;
    AD: IAD = null;
    Pay: IPay = null;
    SubContent: ISubContent = null;

    private static instance: SDKMgr;

    public static getInstance(): SDKMgr {
        if (!SDKMgr.instance) {
            SDKMgr.instance = new SDKMgr();
        }
        return SDKMgr.instance;
    }

    protected constructor() {
        const map = {
            [eChannel.micro]: this.InitMicro,
            [eChannel.guest]: this.InitGuest,
            [eChannel.wxgame]: this.InitWxgame,
            [eChannel.qqgame]: this.InitQQgame,
            [eChannel.ttgame]: this.InitTTgame,
            [eChannel.zfbgame]: this.InitZFBgame,
            [eChannel.web1]: this.InitGuest,
            [eChannel.zhiqu]: this.InitMicro,
        };
        console.log("SDKMgr channel", GM.ConfigMgr.GetChannel());
        map[GM.ConfigMgr.GetChannel()].call(this);
    }

    /**
     * 默认游客渠道
     */
    private InitGuest() {
        this.User = new guestUser();
        this.AD = new guestAD();
        this.SubContent = new guestSubContent();
        this.Pay = new guestPay();
        this.System = new guestSystem();
    }

    /**
     * 微信小游戏
     */
    private InitWxgame() {
        this.User = new wxgameUser();
        this.AD = new wxgameAD();
        this.SubContent = new wxgameSubContent();
        this.Pay = new wxgamePay();
        this.System = new wxgameSystem();
    }

    /**
     * qq小游戏
     */
    private InitQQgame() {
        this.User = new qqgameUser();
        this.AD = new qqgameAD();
        this.SubContent = new qqgameSubContent();
        this.Pay = new guestPay();
        this.System = new qqgameSystem();
    }

    /**
     * 头条小游戏
     */
    private InitTTgame() {
        this.User = new ttgameUser();
        this.AD = new ttgameAD();
        this.SubContent = new ttgameSubContent();
        this.Pay = new guestPay();
        this.System = new ttgameSystem();
    }

    /**
     * 微端包
     */
    private InitMicro() {
        this.User = new microUser();
        this.AD = new microAD();
        this.SubContent = new guestSubContent();
        this.Pay = new microPay();
        this.System = new microSystem();
    }


    /**
     * 支付宝小游戏
     */
    private InitZFBgame() {
        this.User = new ZFBgameUser();
        this.AD = new ZFBgameAD();
        this.SubContent = new ZFBgameSubContent();
        this.Pay = new guestPay();
        this.System = new ZFBgameSystem();
    }
}