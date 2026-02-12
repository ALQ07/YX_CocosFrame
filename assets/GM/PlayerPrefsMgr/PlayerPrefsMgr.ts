import { sys } from "cc";
import GM from "../GM";

//缓存键值枚举
export enum PlayerPMList {
    RedPoint_LoginKey = "RedPoint_LoginKey",
    RedPoint_DayLoginKey = "RedPoint_DayLoginKey",
    LastLoginUser = 'LastLoginUser',
    ServerCacheInfoList = 'ServerCacheInfoList',
    RoleLvUpNum = 'RoleLvUpNum',
    HangUpInfo = 'HangUpInfo',
    EnterScrewKing = 'EnterScrewKing',
    OperationJump = 'OperationJump',
    JayUpHeroId = 'JayUpHeroId',
}

export default class PlayerPrefsMgr {
    //单例
    private static instance: PlayerPrefsMgr;

    private AllKey: string[] = [];

    private UserInfos: any = {};

    protected constructor() { }

    public static getInstance(): PlayerPrefsMgr {
        if (!PlayerPrefsMgr.instance) {
            PlayerPrefsMgr.instance = new PlayerPrefsMgr();
            PlayerPrefsMgr.instance.Init();
        }
        return PlayerPrefsMgr.instance;
    }

    public Init() {
        this.AllKey = [];
    }

    public Reset() {
        this.AllKey = [];
    }

    public HasKey(key: string, composeUin: boolean) {
        if (composeUin) {
            key = this.ComposeKey(key);
        } else {
            key = key + "defaultUin";
        }
        return sys.localStorage.getItem(key) != null;
    }

    private ComposeKey(key: string) {
        key = key + GM.SDKMgr.User.GetUin();
        return key;
    }

    /**
     * 获取缓存数据数据
     * @param key 对应存储的Key
     * @param str 拼接的字符串(用于同类型多id数据存储)
     * @param defaultValue 默认值
     * @param composeUin 是否拼接玩家uin
     */
    public GetValueByKey(key: string, str: string, defaultValue: string | number, composeUin: boolean) {
        if (composeUin) {
            key = this.ComposeKey(key);
        } else {
            key = key + "defaultUin";
        }
        if (str) {
            key = key + str;
        }
        var value = this.AllKey[key];
        if (value == null) {
            if (null != defaultValue) {
                value = sys.localStorage.getItem(key) || defaultValue;
            } else {
                value = sys.localStorage.getItem(key);
            }
        }
        this.AllKey[key] = value;
        return value;
    }

    public SetValueByKey(key: string, str: string, value: string | number, composeUin: boolean) {
        if (composeUin) {
            key = this.ComposeKey(key);
        } else {
            key = key + "defaultUin";
        }
        if (str) {
            key = key + str;
        }
        if (this.AllKey[key] == value) {
            return;
        }
        sys.localStorage.setItem(key, value);
        this.AllKey[key] = value;
    }

    /**
     * 获取玩家playerInfo信息
     * @param uid 玩家唯一标识uid
     * @returns 
     */
    public GetUserInfo(uid: string | number) {
        return this.UserInfos[uid];
    }

    /**
     * 设置玩家playerInfo信息
     * @param uid 玩家唯一标识uid
     * @param value playerInfo用户数据
     */
    public SetUserInfo(uid: string | number, value: any) {
        this.UserInfos[uid] = value;
    }

}