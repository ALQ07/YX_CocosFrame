import { _decorator, Button, Component, instantiate, Node } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { Goods } from '../Common/Item/Goods';
import { pb } from '../../../GM/Protobuf/pb';
const { ccclass, property } = _decorator;

@ccclass('UIPubGetRewards')
export class UIPubGetRewards extends Component {
    private Content: Node;
    private OneBtn: Node;
    private TenBtn: Node;
    private SureBtn: Node;

    private Reward: any;
    private Num: number;

    protected onLoad(): void {
        this.Content = this.node.getChildByPath('bg/ScrollView/view/content');
        this.OneBtn = this.node.getChildByPath('bg/buttonGroup/Button1');
        this.TenBtn = this.node.getChildByPath('bg/buttonGroup/Button10');
        this.SureBtn = this.node.getChildByPath('bg/buttonGroup/ButtonOK');

        this.OneBtn.on(Button.EventType.CLICK, this.oneBtnClick, this);
        this.TenBtn.on(Button.EventType.CLICK, this.tenBtnClick, this);
        this.SureBtn.on(Button.EventType.CLICK, this.sureBtnClick, this);

        this.Reward = this.node.getComponent(UIComponent).arg.reward;
        this.Num = this.node.getComponent(UIComponent).arg.num;
    }

    private sureBtnClick() {
        GM.UIMgr.Close(this.node);
    }

    private oneBtnClick() {

        GM.Network.SendMsg(11100, { quality: 3, extractNum: 1, isFree: 0 }, (proto: number, data: pb.SCExtractChest) => {
            if (data.code == 0) {
                this.Reward = data.prop;
                this.updateUI();
            }
        }, this);
    }

    private tenBtnClick() {

        GM.Network.SendMsg(11100, { quality: 3, extractNum: 10, isFree: 0 }, (proto: number, data: pb.SCExtractChest) => {
            if (data.code == 0) {
                this.Reward = data.prop;
                this.updateUI();
            }
        }, this);
    }

    protected start(): void {
        this.updateUI();
    }

    updateUI() {
        let haveNum = GM.player.bagMap.Get(excel.Recruit_Constant[10].Value1[0][0])?.itemNum || 0;
        if (this.Num == 1) {
            this.OneBtn.active = haveNum >= 1;
            this.TenBtn.active = false;
        } else {
            this.OneBtn.active = false;
            this.TenBtn.active = haveNum >= 10;
        }
        this.Content.children.forEach(item => item.active = false);
        Object.keys(this.Reward).forEach((id: string, index: number) => {
            let temp = this.Content.children[index];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                this.Content.addChild(temp);
            }
            temp.active = true;
            temp.getComponent(Goods).init(parseInt(id), { num: this.Reward[id] });
        });
    }
}