
import GM from "../../GM";
import { NetworkCallback } from "../../Network/Network";
import proto from "../../Protobuf/pb.js";
import { MessageFiledInfo, PB_Message } from "../../Protobuf/ProtocolMgr";
import { PB_t_Player } from "./Datas/PB_t_Player";
import { PB_Base } from "./PB_Base";


//模糊的路径
export interface IFuzzyPath {
    path: string, //模糊的数据路径
    ids: number[], //模糊的id列表
}

//数据变动
export interface IDataChange {
    protoID?: number,        //协议id
    path: string,           // 数据路径
    fuzzyPath?: IFuzzyPath,  // 模糊的数据路径
    dataObj: PB_Base,       // 数据对象
    key: string,            // key
    old: string | number,   // 数据改变之前的值
    new: string | number,   // 数据改变之后的值
    mapAdd: boolean,        // 是否map新增
    mapDel: boolean,        // 是否map删除
}

//同步参数
export interface ISyncData {
    player: PB_t_Player;    // 玩家数据
    netData: Object;          // 源数据
    dbEx: PB_Base;             // 目标数据
    message: string;          // pb  message
    dataPath: string;         // 数据路径
    changeList: IDataChange[];//  改动列表
    parentMsgInfo?: MessageFiledInfo; //父级消息信息
    bBuildChangeData: boolean; //是否构建数据变动列表
}

/**
 * 玩家数据管理
 */
export class PlayerMgr {

    //pb.t_Player的json字符串反向缓存（修改内存检查）
    private playerJson: string = "";
    //pb.t_Player扩展缓存
    private _player: PB_t_Player = null;


    //只读
    get player(): Readonly<PB_t_Player> {
        return this._player;
    }

    constructor() {
        // window["PlayerMgr"] = this;//暂时解决循环引用的bug
        this._player = new PB_t_Player(null, null);
    }

    public Clear() {
        this._player = new PB_t_Player(null, null);
        this.playerJson = "";
    }

    private Encrypt(data: proto.pb.It_Player): string {
        return JSON.stringify(data).split("").reverse().join("");
    }

    private Decrypt(str: string): proto.pb.It_Player {
        return JSON.parse(str.split("").reverse().join());
    }

    private PBPlayer2Cache(netData: proto.pb.It_Player): PB_t_Player {
        let player = new PB_t_Player(null, null);
        this.SyncData({
            player: player,
            netData: netData,  //源数据
            dbEx: player,   //目标数据
            message: PB_Message.PB_MESSAGE_ROOT,    //pb  message
            dataPath: "player",   // 数据路径
            changeList: [],
            bBuildChangeData: false,
        });
        return player;
    }

    private Cache2PBPlayer(player: PB_t_Player): proto.pb.It_Player {
        return proto.pb.t_Player.toObject(proto.pb.t_Player.fromObject(player));
    }

    /**
     * 上传数据到服务器
     * @param ata 
     */
    private UploadData(data: proto.pb.It_Player, cb: NetworkCallback) {
        //GM.Network.SendMsg(1000, { player: data }, cb, null, { repeat: true });
    }


    private async VerificationAndApply(data: proto.pb.It_Player, protoID: number, bNotify: boolean = true, cb: (dc: Readonly<IDataChange[]>) => void = null) {
        const cl = this.Apply(data, protoID, bNotify);
        cb && cb(cl);
        // this.UploadData(data, (proto: number, res: proto.pb.ISCResult) => {
        //   if (0 == res.code) {
        //     this.Apply(data, bNotify);
        //   }
        //   else {
        //     //todo error processs
        //   }
        //   cb && cb();
        // });
    }

    /**
     * 应用数据到缓存中，同时当数据改变时会通知出去。此方法设计为异步的
     * @param data 差异化的最终值
     * @param bNotify 是否通知数据变更
     */
    private Apply(data: proto.pb.It_Player, protoID: number, bNotify: boolean = true): Readonly<IDataChange[]> {
        //检查数据

        //清理数据
        if (GM.ProtocolMgr.IsLoginProtocol(protoID)) {
            this.Clear();
        }
        //todo
        const lastChangeList: IDataChange[] = []; //清空
        this.SyncData({
            player: this._player,
            netData: data,  //源数据
            dbEx: this._player,   //目标数据
            message: PB_Message.PB_MESSAGE_ROOT,    //pb  message
            dataPath: "player",   // 数据路径
            changeList: lastChangeList,
            bBuildChangeData: true
        });
        //数据改变的回调
        lastChangeList.forEach(element => {
            element.protoID = protoID;
            const obj = element.dataObj;
            element.dataObj = null;//防止上层拿到数据源
            obj && obj.onDataChange && obj.onDataChange(element.key, element);
        });
        //数据改变的事件通知
        if (bNotify) {
            this.DataChangeNotify(lastChangeList);
        }

        GM.EventMgr.Emit("xulangzhuanyong", lastChangeList);

        return lastChangeList;
    }

    /**
     * 向外界发送数据变更的通知
     * @param datas 数据变化数组
     */
    public DataChangeNotify(datas: IDataChange[]) {
        datas.forEach(element => {
            element.dataObj = null;//防止上层拿到数据源
            console.log(`DataChangeNotify: ` + JSON.stringify(element));
            GM.EventMgr.Emit(element.path, element);

            let all = (element.path as any).match(/\.\d+/g);
            if (all && all.length > 0) {
                element.fuzzyPath = {
                    path: element.path.replace(/\.\d+/g, ".*"),
                    ids: []
                };
                all.forEach(one => {
                    if (one) {
                        let idstr = one.replace(".", "");
                        let id = parseInt(idstr);
                        element.fuzzyPath.ids.push(id);
                    }
                });
                console.log(`Data Change---->: ` + JSON.stringify(element));
                GM.EventMgr.Emit(element.fuzzyPath.path, element);
            }
        });
    }


    /**
     * 判断两个Object是否相等，准确的说是，dataLeft中的数据，dataRight是否都有
     * @param dataLeft 
     * @param dataRight 
     */
    private IsEqu(dataLeft: Object, dataRight: Object): boolean {
        let bEqu = true;
        let keys = Object.keys(dataLeft);
        for (let index = 0; index < keys.length; index++) {
            const element = keys[index];
            if (typeof dataLeft[element] == "number" || typeof dataLeft[element] == "string") {
                let result = (dataLeft[element] == dataRight[element]);
                if (!result) {
                    bEqu = false;
                    console.error("PlayerMgr data check: is not equ: name:", element, " Left object:", dataLeft, " Right object:", dataRight);
                }
            }
            else {
                bEqu = this.IsEqu(dataLeft[element], dataRight[element]);
            }
        }
        return bEqu;
    }

    /**
     * 创建一个继承自PbEx_Cell_Base的对象
     * @param exclassStr 
     */
    private NewCellFromExClass(message: string, player: PB_t_Player, indexId?: number): PB_Base {
        let exclassStrCell = "PB_" + message;

        const PBClassMap = window["PBClassMap"];
        if (!PBClassMap[exclassStrCell]) {
            exclassStrCell = "PB_Base";
        }

        //console.assert(m, "PlayerMgr.NewCellFromExClass.m");
        let cls = PBClassMap[exclassStrCell]
        let o = new cls(indexId, player);
        console.assert(o, "PlayerMgr.NewCellFromExClass.o");
        return o;
    }


    /**
   * 创建一个继承自PbEx_Cell_Base的对象
   * @param exclassStr 
   */
    private NewMapFromExClass(message: string, player: PB_t_Player, indexId?: number): PB_Base {
        let exclassStrCell = "PB_" + message + "_Map";

        const PBClassMap = window["PBClassMap"];
        if (!PBClassMap[exclassStrCell]) {
            exclassStrCell = "PB_BaseMap";
        }

        //console.assert(m, "PlayerMgr.NewMapFromExClass.m");
        let cls = PBClassMap[exclassStrCell]
        let o = new cls(indexId, player);
        console.assert(o, "PlayerMgr.NewMapFromExClass.o");
        return o;
    }

    //////////////////////////////////////////////////////////////////////////////
    /**
     * 同步数据
     * @param args 数据参数
     */

    private SyncData(args: ISyncData) {
        for (let key in args.netData) {
            if (args.netData.hasOwnProperty(key)) {
                const value = args.netData[key];
                let curDataPath: string | null = null;
                let info: MessageFiledInfo;
                const bParentRepeated = args.parentMsgInfo ? true : false;
                if (args.parentMsgInfo) {
                    info = GM.ProtocolMgr.GetMessageInfoByParent(args.parentMsgInfo);
                } else {
                    info = GM.ProtocolMgr.GetMessageInfo(args.message, key);
                }
                const bExtendType = GM.ProtocolMgr.IsExtendedDataType(info);
                let id = key;
                let skip = false;
                let bAdd = false;
                let bDel = false;
                const bMap = info.bMap;
                let bRecur = false;
                const bObject = typeof args.netData[key] === "object";
                const bRepeated = GM.ProtocolMgr.IsRepeated(info);
                let bClean = false;

                // 确认数据同步的关键信息  
                if (!bRepeated && bExtendType) {
                    bClean = GM.ProtocolMgr.IsClean(value);
                    if (bClean) {
                        skip = true;
                    }
                }

                if (bParentRepeated && bExtendType && !bMap) {
                    id = GM.ProtocolMgr.GetFormID(value) ?? id;
                }

                if (bParentRepeated && GM.ProtocolMgr.IsDeleteFromMap(id)) {
                    id = (-parseInt(id)).toString();  // 负数表示删除  
                    bDel = true;
                    skip = true;
                } else if (!args.dbEx[id] && bParentRepeated && (bMap || bExtendType)) {
                    bAdd = true;
                }

                if (bRepeated) {
                    bRecur = bMap || bExtendType;
                } else {
                    bRecur = bExtendType;
                }

                // 确认缓存数据空间  
                if (bClean) {
                    args.dbEx[id] = this.NewCellFromExClass(info.message, args.player, Number(id));
                } else if (bDel) {
                    delete args.dbEx[id];
                } else {
                    if (bObject) {
                        if (bExtendType) {
                            if (bRepeated) {
                                args.dbEx[id] = args.dbEx[id] ?? this.NewMapFromExClass(info.message, args.player);
                            } else {
                                args.dbEx[id] = args.dbEx[id] ?? this.NewCellFromExClass(info.message, args.player, Number(id));
                            }
                        } else if (bMap) {
                            args.dbEx[id] = args.dbEx[id] ?? {};
                        } else {
                            args.dbEx[id] = {};
                        }
                    }
                }

                // 确认数据路径  
                if (args.dataPath) {
                    curDataPath = args.dataPath + "." + id;
                } else {
                    curDataPath = id.toString();
                }

                //确认删除和添加的changeList
                if (bAdd || bDel) {
                    if (args.bBuildChangeData) {
                        args.changeList.push({
                            path: curDataPath,
                            dataObj: args.dbEx[id],
                            key: id,
                            old: null,
                            new: null,
                            mapAdd: bAdd,
                            mapDel: bDel,
                        });
                    }
                }

                // 同步数据  
                if (!skip) {
                    if (bRecur) {
                        this.SyncData({
                            netData: args.netData[key],
                            dbEx: args.dbEx[id],
                            message: info.message,
                            dataPath: curDataPath,
                            changeList: args.changeList,
                            player: args.player,
                            bBuildChangeData: args.bBuildChangeData,
                            parentMsgInfo: bRepeated || bMap ? info : null, //只有map和repeated类型才需要父信息
                        });
                        if (args.dbEx[id].bCallDataReady && bExtendType && !bRepeated && !bDel) {//让非Repeated的缓存类型数据完成同步时回调一下
                            args.dbEx[id].onDataReady();
                        }
                    } else {
                        let bDataChange = false;
                        if (bRepeated && !bMap) { //非t数组特殊处理
                            if (args.dbEx[key].length != args.netData[key].length) {
                                bDataChange = true;
                            } else {
                                bDataChange = args.netData[key] > 0;
                            }
                        } else {
                            bDataChange = args.dbEx[key] != args.netData[key]; //类型值不相等
                        }

                        if (bDataChange && args.bBuildChangeData) {
                            args.changeList.push({
                                path: curDataPath,
                                dataObj: args.dbEx,
                                key: key,
                                old: args.dbEx[key],
                                new: args.netData[key],
                                mapAdd: false,
                                mapDel: false,
                            });
                        }
                        args.dbEx[key] = args.netData[key];
                    }
                }
            }
        }
    }

    /**
     * 检查数据路径合法性
     * @param path 带类型的数据格式路径  例如：player.roles.1003.name
     */
    CheckDataPath(path: string): void {


    }
}
