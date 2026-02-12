//

export class WebSocketHelper{

    //
    protected ws: WebSocket = null;

    protected connect(url: string)
    {
        this.TryClearClose();
        this.ws = new WebSocket(url);
        this.ws.binaryType = "arraybuffer";

        let self = this;
        this.ws.onopen = (event: Event)=>{
            return self.OnOpen(event);
        };
        this.ws.onmessage = (event: MessageEvent)=>{
            return self.OnMessage(event);
        };
        this.ws.onerror = (event: Event)=>
        {
            return self.OnError(event);
        };
        this.ws.onclose = (event: CloseEvent)=>
        {
            return self.OnClose(event);
        }; 
    }

    /**
     * 清理并断开链接
     */
    protected TryClearClose()
    {
        if(this.ws)
        {
            this.ws.onopen = null;
            this.ws.onmessage = null;
            this.ws.onerror = null; 
            this.ws.onclose = null;
            this.ws.close();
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
        console.log("WebSocketHelper OnError:",event.type);
    };

    protected OnClose(event: CloseEvent) {
        console.log("WebSocketHelper OnClose");
    };
    
}
