import GM from "../GM";
import { NetData } from "./NetData";

export interface LocalHandler {
    RecvData: (portoID: number, data: any) => void;
    SendData(portoID: number, data: any): void;
}

/**
 * 本地重载WebSocketHelper，目的是适配Network与LocalServer无缝通信
 */
export class LSWebSocketHelper {

    //
    protected ws: any = null;
    private localHandler: LocalHandler;

    public setLocalHandler(handler: LocalHandler): void { this.localHandler = handler; }

    protected connect(url: string) {
        this.TryClearClose();
        this.ws = {};

        let self = this;

        this.ws.readyState = WebSocket.OPEN;
        this.ws.onopen = (event: Event) => {
            return self.OnOpen(event);
        };
        this.ws.onmessage = (event: MessageEvent) => {
            return self.OnMessage(event);
        };
        if (this.localHandler) {
            this.localHandler.RecvData = (portoID: number, data: any) => {
                setTimeout(() => {//仿网络延迟
                    const msgtype = GM.ProtocolMgr.GetMessageSC(portoID).type;
                    const encodeData = msgtype.encode(msgtype.fromObject(data)).finish();
                    self.OnMessage({ data: new NetData(portoID, encodeData).Pack() } as MessageEvent);
                }, 0.1);
            }
        }
        this.ws.send = (data: any) => {
            this.localHandler && setTimeout(() => {//仿网络延迟
                const nd = NetData.CreateFromPackage(data);
                let msgtype = GM.ProtocolMgr.GetMessageCS(nd.proto).type;
                if (msgtype) {
                    const obj = msgtype.toObject(msgtype.decode(nd.pbMsg));
                    this.localHandler.SendData(nd.proto, obj);
                }
                else {
                    this.localHandler.SendData(nd.proto, null);
                }

            }, 0.1);


        }
        this.ws.onerror = (event: Event) => {
            return self.OnError(event);
        };
        this.ws.onclose = (event: CloseEvent) => {
            return self.OnClose(event);
        };

        this.OnOpen(null);
    }

    /**
     * 清理并断开链接
     */
    protected TryClearClose() {
        if (this.ws) {
            this.ws.onopen = null;
            this.ws.onmessage = null;
            this.ws.onerror = null;
            this.ws.onclose = null;
            this.ws = null;
        }
    }

    protected OnOpen(event: Event) {
        console.log("WebSocketHelper OnOpen");
    };

    protected OnMessage(event: MessageEvent) {
        console.log("WebSocketHelper OnMessage");
    };

    protected OnError(event: Event) {
        console.log("WebSocketHelper OnError:", event.type);
    };

    protected OnClose(event: CloseEvent) {
        console.log("WebSocketHelper OnClose");
    };

}
