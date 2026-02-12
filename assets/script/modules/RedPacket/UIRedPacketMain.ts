import { _decorator, Button, Component, Node } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('UIRedPacketMain')
export class UIRedPacketMain extends Component {
    @property(Node)
    /**我的红包界面 */
    private mineRedPacket: Node = null;
    @property(Node)
    /**我的红包按钮 */
    private mineRedPacketBtn: Node = null;
    @property(Node)
    /**我的红包按钮确认 */
    private mineRedPacketBtnCheck: Node = null;
    @property(Node)
    /**红包列表界面 */
    private redPacketList: Node = null;
    @property(Node)
    /**红包列表界面按钮 */
    private redPacketListBtn: Node = null;
    @property(Node)
    /**红包列表界面按钮确认 */
    private redPacketListBtnCheck: Node = null;
    /**当前页面索引 */
    private nowView: number = 0;
    start() {
        //初始显示
        this.mineRedPacket.active = true;
        this.mineRedPacketBtnCheck.active = true;
        this.nowView = 0;

        this.SetMineRedPackButton();
        this.SetRedPacketListButton();
    }
    //我的红包按钮
    SetMineRedPackButton(): void {
        this.mineRedPacketBtn.on(Button.EventType.CLICK, () => {
            if (this.nowView == 0) {
                return;
            }
            this.mineRedPacket.active = true;
            this.redPacketList.active = false;
            this.mineRedPacketBtnCheck.active = true;
            this.redPacketListBtnCheck.active = false;
            this.nowView = 0;
        });

    }
    //红包列表按钮
    SetRedPacketListButton(): void {
        this.redPacketListBtn.on(Button.EventType.CLICK, () => {
            if (this.nowView == 1) {
                return;
            }
            this.redPacketList.active = true;
            this.mineRedPacket.active = false;
            this.mineRedPacketBtnCheck.active = false;
            this.redPacketListBtnCheck.active = true;
            this.nowView = 1;
        });
    }
}


