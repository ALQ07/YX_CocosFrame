import { Component, sys } from "cc";
import { IDataChange } from "../DataMgr/PlayerMgr/PlayerMgr";
import GM from "../GM";
import { pb } from "../Protobuf/pb";
import Utils from "../Utils/Utils";
import { MixWebSocketHelper } from "./MixWebSocketHelper";
import { NetData } from "./NetData";

/**
 * NetworkCallback 网络消息回调类型
 * @param proto 协议号
 * @param data  回调数据，一般为一个protobuf解析后的结构
 */
export type NetworkCallback = (proto: number, data: any, dclist: Readonly<IDataChange[]>) => void;

/**
 * 发消息时的选项
 */
export interface INetworkSendOption {
    repeat?: boolean;//是否允许协议没回传时，再次发送
    notSync?: boolean; //协议不同步缓存数据，ture时，不会对数据进行缓存同步处理。
    resend?: boolean; //是否在重连成功后重新发送。如果待回复队列总有需要重新发送的数据时，重新发送
}

export interface INetworkSencCache {
    sendData: NetData;
    callback?: NetworkCallback;
    targetComp?: Component;
    option?: INetworkSendOption;
}

/**
 * 连接状态枚举
 */
export enum eNetWorkConnectState {
    Success,    // 连接成功时返回的错误码
    Failed,     // 连接失败时返回的错误码
    Close,      // 连接成功后如果中途网络关闭返回的错误码
    Error,      // 连接报错时返回的错误码
}

/**
* WebSocketHelper  connect回调类型
* @param code 错误码
* @param error 错误提示
*/
export type WebSocketHelperConnectCallback = (code: eNetWorkConnectState, error: string) => void;


/**
 * 网络传输，负责与服务器连接、传输数据
 */
export default class Network extends MixWebSocketHelper {

    private static instance: Network;
    private netCheck: boolean;
    private netCheckTimer: any;
    private serverTime: number = 0; //服务器时间 秒为单位
    private serverTimeUpdateTime: number = 0;   //服务器更新时本地的时刻 毫秒为单位

    protected constructor() {
        super();
    }

    public static getInstance(): Network {
        if (!Network.instance) {
            Network.instance = new Network();
        }
        return Network.instance;
    }

    //协议发送缓存，主要用来记录回调函数，在收到同协议号的数据时，调用回调。
    private sendMsgCacheList: { [key: number]: INetworkSencCache[] } = {};

    start() {
        console.log("Network start");
    }

    /**
     * 清理网络
     */
    public Close() {
        console.log("Network close");
        this.sendMsgCacheList = {};
        this.TryClearClose();
    }

    /**
      * 连接到一个websocket 网络
      * @param url websocket 地址.
      * @param connCallback 回调 参见WebSocketHelperConnectCallback.
      */
    public Connect(url: string, connCallback: WebSocketHelperConnectCallback): void {
        console.log("Network connect:" + url);
        //连接前清空
        this.sendMsgCacheList = {};
        //
        this.OnOpen = () => {
            //连接成功后重新定义OnClose
            this.OnClose = (event: CloseEvent) => {
                console.log("Network cloes connected:" + event.code);
                connCallback(eNetWorkConnectState.Close, "Network cloes");
                GM.EventMgr.Emit(GM.EventMgr.EventList.CONNECT_CLOSE);
            }
            //回调成功
            connCallback(eNetWorkConnectState.Success, "connect success");
            this.heartBeat(true);
        }
        //定义OnClose
        this.OnClose = (event: CloseEvent) => {
            console.log("Network cloes connecting:" + event.code);
            connCallback(eNetWorkConnectState.Failed, "Network connect falied");
        }

        this.OnError = (event: Event) => {
            console.log("Network error:" + event);
            connCallback(eNetWorkConnectState.Error, "Network connect error");
        }
        //
        super.connect(url);

    }

    // 发心跳包
    private heartBeat(first?: boolean) {

        this.SendMsg(100, { ping: Utils.getNowTime() }, (proto: number, data: any) => {
            // if (first) {
            //     const data100 = data as pb.ISCPING;
            //     this.serverTime = data100.pong as number;
            // }
            const data100 = data as pb.ISCPING;
            this.serverTime = data100.pong as number;
            this.serverTimeUpdateTime = sys.now();
            setTimeout(() => {
                this.heartBeat();
            }, 3000);
        }, null);
    }

    private checkSending(proto: number) {
        return this.sendMsgCacheList[proto] && this.sendMsgCacheList[proto].length > 0;
    }

    /**
      * 发送一个消息,协议回包时会自动同步其中包含的缓存数据
      * @param proto 协议号
      * @param msg 与对应协议号 pb message 相同结构的数据 没有可传null
      * @param callback 回调    没有可传 null，为null时，target参数无效
      * @param target 绑定目标组件   如果绑定了组件，当有消息回调到来时，会先判断组件是否失效（isValid为false），失效则不会收到协议返回的回调
      * @param option 发送协议的选项 
      */
    public SendMsg(proto: number, msg: any, cb: NetworkCallback, target: Component, option?: INetworkSendOption): void {
        if (!this.ws || this.ws.readyState != WebSocket.OPEN) {
            // GM.EventMgr.Emit(GM.EventMgr.EventList.CONNECT_CLOSE);
            console.log(0, "Network is closed or not connected");
            return;
        }

        let isSending = this.checkSending(proto);
        if (isSending && (!option || !option.repeat)) {
            console.log("wating server ret:" + proto);
            return;
        }

        let msgArray8 = null;
        if (msg) {
            const MessageCS = GM.ProtocolMgr.GetMessageCS(proto);
            if (MessageCS) {
                let msgtype = GM.ProtocolMgr.GetMessageCS(proto).type;
                msgArray8 = msgtype.encode(msg).finish();
            } else {
                console.error(`协议号${proto}缺失请检查pb文件是否同步！`);
            }
        }

        let nd = new NetData(proto, msgArray8);
        if (nd.proto != 100) {
            console.log(" SendMsg!", sys.now(), nd.proto, nd.len, JSON.stringify(msg));
        }
        this.ws.send(nd.Pack());

        cb = cb || function () { };
        //cache
        if (!this.sendMsgCacheList[proto]) {
            this.sendMsgCacheList[proto] = [];
        }
        this.sendMsgCacheList[proto].push({ sendData: nd, callback: cb, targetComp: target, option: option, });
        this.netCheck = false;
        if (this.netCheckTimer) {
            clearTimeout(this.netCheckTimer);
            this.netCheckTimer = null;
        }
        this.netCheckTimer = setTimeout(() => {
            if (!this.netCheck) {
                console.log('网络超时！');
                //GM.EventMgr.Emit(GM.EventMgr.EventList.CONNECT_CLOSE);
            }
        }, 2000);
    }

    protected OnMessage(event: MessageEvent): void {
        this.netCheck = true;

        let nd: NetData //网络包
        let msg //解析后的pb msg消息
        let sendCacheInfo: INetworkSencCache //CS消息的缓存信息（除推送外，所有消息都是CS、SC配对的）
        let unpackNetDataError = false;
        try {
            //解包
            nd = NetData.CreateFromPackage(event.data as ArrayBuffer);
            const msgType = GM.ProtocolMgr.GetMessageSC(nd.proto).type;
            msg = msgType.toObject(msgType.decode(nd.pbMsg), { defaults: true });
            if (nd.proto != 100) {
                console.log("OnMessage data:", sys.now(), nd.proto, nd.len, msg);
            }
        } catch (e) {
            unpackNetDataError = true;
            throw e;//直接抛出异常
        } finally {
            if (this.sendMsgCacheList[nd.proto]) {//如果是推送消息，这个是没有值的。
                sendCacheInfo = this.sendMsgCacheList[nd.proto].shift();//找到最早一个该协议号的发送信息
            }
        }

        if (unpackNetDataError //如果解包有错误
            //    || (sendCacheInfo && nd.OnlyHead())
        )//请求消息发过去返回来空消息时（空消息是服务器端有报错时强制返回来的），不需要做当前函数后续的操作了
        {
            if (unpackNetDataError) {
                console.error("NetWork.OnMessage: unpack data error, proto id:" + nd.proto);
            }
            // if (nd.OnlyHead()) {
            //     console.error("NetWork.OnMessage: msg is null, proto id:" + nd.proto);
            // }
            return;
        }

        //定义回调给外界的函数
        const callback = (dclist: Readonly<IDataChange[]>) => {
            //回调给消息发起者
            if (!sendCacheInfo
                || (sendCacheInfo.targetComp
                    && sendCacheInfo.targetComp instanceof Component
                    && !sendCacheInfo.targetComp.isValid)) {
                //sendCacheInfo为null 
                //如果是组件，而且组件失效时，不能回调
                //console.log("Skip message callback");
            }
            else {
                sendCacheInfo.callback(nd.proto, msg, dclist);
            }
            //发消息给所有协议监听者
            GM.EventMgr.Emit(nd.proto, msg, dclist);
        };

        if (sendCacheInfo && sendCacheInfo.option && sendCacheInfo.option.notSync) {
            callback(null);
        }
        else {
            //交由数据缓存来处理
            GM.DataMgr.ProcessData(nd.proto, msg, (dclist: Readonly<IDataChange[]>, bNotify: boolean) => {
                callback(dclist);
                if (bNotify) {
                    GM.DataMgr.EmitChangeNotify(dclist);
                }
            });
        }
    }

    /**
     * 获取当前服务器时间
     * @returns 服务器时间
     */
    GetServerTime(): number {
        return this.serverTime + Math.floor((sys.now() - this.serverTimeUpdateTime) / 1000);
    }

    /**
     * 获取发送消息的缓存列表
     * @returns 发送消息的缓存列表
     */
    GetSendMsgCacheList(): { [key: number]: INetworkSencCache[] } {
        return this.sendMsgCacheList;
    }
}
