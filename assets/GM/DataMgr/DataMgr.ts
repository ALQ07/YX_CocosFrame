import GM from "../GM";
import { IDataChange, PlayerMgr } from "./PlayerMgr/PlayerMgr";
import { ServerListMgr } from "./ServerListMgr/ServerListMgr";
import TestToolMgr from "./TestToolMgr/TestToolMgr";

export default class DataMgr {

    private _ServerListMgr: ServerListMgr;
    private _PlayerMgr: PlayerMgr;
    private _TestToolMgr: TestToolMgr;

    public get ServerListMgr(): ServerListMgr { return this._ServerListMgr }
    public get PlayerMgr(): PlayerMgr { return this._PlayerMgr }
    public get TestToolMgr(): TestToolMgr { return this._TestToolMgr }


    private static instance: DataMgr;

    public static getInstance(): DataMgr {
        if (!DataMgr.instance) {
            DataMgr.instance = new DataMgr();
        }
        return DataMgr.instance;
    }

    //构造方法
    protected constructor() {
        if (!this._PlayerMgr) {
            this._PlayerMgr = new PlayerMgr();
        }
        if (!this._ServerListMgr) {
            this._ServerListMgr = new ServerListMgr();
            this._ServerListMgr.Init();
        }
        if (!this._TestToolMgr) {
            this._TestToolMgr = new TestToolMgr();
        }
    }

    /**
     * 处理协议数据
     * @param protoid 
     * @param data 
     */
    async ProcessData(protoid: number, data: any, cb: Function) {
        let retdc: Readonly<IDataChange[]> = [];
        //识别Player结构
        let cachedataArray = GM.ProtocolMgr.TryGetMessageCacheData(protoid, data);
        if (cachedataArray) {
            //缓存到本地
            const islogindata = GM.ProtocolMgr.IsLoginProtocol(protoid);
            const notiy = islogindata ? false : true//登录协议太过庞大无需发送通知
            for (const cachedata of cachedataArray) {
                if (cachedata) {
                    await this._PlayerMgr["VerificationAndApply"](cachedata, protoid, notiy, (dc: Readonly<IDataChange[]>) => {
                        retdc = retdc.concat(dc);
                    });
                }
            }
        }

        cb(retdc);
    }

    EmitChangeNotify(datas: Readonly<IDataChange[]>) {
        this._PlayerMgr.DataChangeNotify(datas as IDataChange[]);
    }
}