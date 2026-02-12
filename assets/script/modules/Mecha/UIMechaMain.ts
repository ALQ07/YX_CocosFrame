import { _decorator, Button, Component, instantiate, Label, Node, ScrollView, tween, v2, v3 } from 'cc';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { pb } from '../../../GM/Protobuf/pb';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { Mecha2 } from '../RedPointList/Mecha2';
const { ccclass, property } = _decorator;

@ccclass('UIMechaMain')
export class UIMechaMain extends Component {
    private CloseBtn: Node;
    private ModelSrollView: ScrollView;
    private ModelContent: Node;
    private Name: Label;
    private Starts: Node;
    private MechaNode: Node;
    private MechaContent: Node;
    private BattleNode: Node;
    private BattleContent: Node;
    private BattleBtn: Node;
    private SaveBtn: Node;

    private NowId: number = 0;
    private NowArray: Array<number> = [];
    private NodePos: Array<number> = [];

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('BtnGroup/btn_tuichu');
        this.ModelSrollView = this.node.getChildByPath('mechaModel').getComponent(ScrollView);
        this.ModelContent = this.node.getChildByPath('mechaModel/view/content');
        this.Name = this.node.getChildByPath('name').getComponent(Label);
        this.Starts = this.node.getChildByPath('starGroup');
        this.MechaNode = this.node.getChildByPath('mecha');
        this.MechaContent = this.node.getChildByPath('mecha/list/view/content');
        this.BattleNode = this.node.getChildByPath('battle');
        this.BattleContent = this.node.getChildByPath('battle/list/view/content');
        this.BattleBtn = this.node.getChildByPath('btn_shangzhen');
        this.SaveBtn = this.node.getChildByPath('btn_save');

        this.NowArray = GM.player.mechaSystem.getNowArray();
        this.NowId = this.NowArray[0] || 0;
        for (let i = 0; i < 3; i++) {
            this.NodePos.push(-540 - (300 + 20) * i);//-540是ModelContent初始位置，300是子节点宽度，20是spacingX
        }

        this.CloseBtn.on(Button.EventType.CLICK, this.closeBtnClick, this);
        this.BattleBtn.on(Button.EventType.CLICK, this.battleBtnClick, this);
        this.SaveBtn.on(Button.EventType.CLICK, this.saveBtnClick, this);
        this.ModelSrollView.node.on('touch-up', this.modelTouchUp, this);

        GM.EventMgr.Listen([12900, 12901, 12903, 12904], () => {
            this.updateUI();
        }, this);
    }

    closeBtnClick() {
        GM.UIMgr.Close(this.node);
    }

    battleBtnClick() {
        this.MechaNode.active = false;
        this.BattleNode.active = true;
        this.ModelSrollView.scrollToLeft(0);
        this.SaveBtn.active = true;
        this.BattleBtn.active = false;
    }

    saveBtnClick() {
        if (this.NowArray.length == 0) {
            this.MechaNode.active = true;
            this.BattleNode.active = false;
            this.ModelSrollView.scrollToLeft(0);
            this.SaveBtn.active = false;
            this.BattleBtn.active = true;
            return;
        }
        GM.Network.SendMsg(12902, { mechaIds: this.NowArray }, (proto: number, data: pb.ISCResult) => {
            if (data.code === 0) {
                this.NowId = this.NowArray[0] || 0;
                this.MechaNode.active = true;
                this.BattleNode.active = false;
                this.BattleBtn.active = true;
                this.SaveBtn.active = false;
                this.updateModel();
                this.updateMecha();
                this.ModelSrollView.scrollToLeft(0);
                this.updateBase();
            }
        }, this);
    }

    modelTouchUp(scrollView: ScrollView) {
        let nowPos = scrollView.content.position.x;
        let closest = this.NodePos[0];
        let index = 0;
        let minDis = Math.abs(this.NodePos[0] - nowPos);
        for (let i = 0; i < this.NodePos.length; i++) {
            let dis = Math.abs(this.NodePos[i] - nowPos);
            if (dis < minDis) {
                index = i;
                minDis = dis;
                closest = this.NodePos[i];
            }
        }
        this.ModelContent.setPosition(closest, 0, 0);
        this.ModelSrollView.stopAutoScroll();
        this.NowId = this.NowArray[index] || 0;
        this.updateBase();
    }

    protected start(): void {
        this.updateUI();
    }

    updateUI() {
        this.updateModel();
        this.updateBase();
        this.updateMecha();
        this.updateBattle();
    }

    updateModel() {
        this.ModelContent.children.forEach((item, index) => {
            if (index >= 1 && index < 4) {
                let id = this.NowArray[index - 1];
                let yes = item.getChildByPath('yes');
                let no = item.getChildByPath('no');
                if (id) {
                    no.active = false;
                    yes.active = true;
                    let info = GM.player.mechaSystem.mechaInfo.Get(id);
                    let config = excel.Mecha_Mecha[info.mechaId];
                    Utils.setSpriteFrame(yes, config.ResICON);
                } else {
                    no.active = true;
                    yes.active = false;
                }
            }
        })
    }

    updateBase() {
        if (this.NowId == 0) {
            this.Name.node.active = false;
            this.Starts.active = false;
        } else {
            this.Name.node.active = true;
            this.Starts.active = true;
            let info = GM.player.mechaSystem.mechaInfo?.Get(this.NowId) || null;
            let config = excel.Mecha_Mecha[info.mechaId];
            this.Name.string = config.Name;
            this.Starts.children.forEach((item, index) => {
                let on = item.getChildByPath('on');
                let secOn = item.getChildByPath('secOn');

                on.active = info.star <= 5 && (index + 1) <= info.star;
                secOn.active = info.star > 5 && (index + 1) <= (info.star % 5 == 0 ? 5 : info.star % 5);
            })
        }
    }

    updateMecha() {
        Object.values(excel.Mecha_Mecha).forEach((item, index) => {
            let temp = this.MechaContent.children[index];
            if (!temp) {
                temp = instantiate(this.MechaContent.children[0]);
                temp.parent = this.MechaContent;
            }

            let quality = temp.getChildByPath('quailtiy');
            let icon = temp.getChildByPath('soldiericon');
            let lv = temp.getChildByPath('level').getComponent(Label);
            let select = temp.getChildByPath('select');
            let mask = temp.getChildByPath('zhezhao');
            let red = temp.getChildByPath('red');
            select.active = false;
            mask.active = false;

            let qualityConfig = Utils.getQualityInfoByType(item.Quality, item.QualityType);
            Utils.setSpriteFrame(quality, qualityConfig.QualityBg, SpriteType.quailityIcon);
            Utils.setSpriteFrame(icon, item.ResICON);
            red.getComponent(Mecha2).setId(item.ID);

            let info = GM.player.mechaSystem.mechaInfo?.Get(item.ID) || null;
            if (info && info.mechaId) {
                lv.string = `${info.lv}级`;
                select.active = this.NowArray.includes(item.ID);
            } else {
                lv.string = `${1}级`;
                mask.active = true;
            }

            temp.off(Button.EventType.CLICK);
            temp.on(Button.EventType.CLICK, () => {
                GM.UIMgr.Open(UIEnum.UIMechaUP, item.ID as any);
            }, this);
        })
    }

    updateBattle() {
        this.BattleContent.children.forEach(item => item.active = false);
        let index = 0;
        if (!GM.player.mechaSystem.mechaInfo) return;
        GM.player.mechaSystem.mechaInfo.ForEach((key, value) => {
            let temp = this.BattleContent.children[index++];
            if (!temp) {
                temp = instantiate(this.BattleContent.children[0]);
                temp.parent = this.BattleContent;
            }
            temp.active = true;

            let quality = temp.getChildByPath('quailtiy');
            let icon = temp.getChildByPath('soldiericon');
            let lv = temp.getChildByPath('level').getComponent(Label);
            let select = temp.getChildByPath('select');
            let mask = temp.getChildByPath('zhezhao');
            select.active = false;
            mask.active = false;

            let item = excel.Mecha_Mecha[value.mechaId];
            let qualityConfig = Utils.getQualityInfoByType(item.Quality, item.QualityType);
            Utils.setSpriteFrame(quality, qualityConfig.QualityBg, SpriteType.quailityIcon);
            Utils.setSpriteFrame(icon, item.ResICON);

            let info = GM.player.mechaSystem.mechaInfo.Get(item.ID);
            lv.string = `${info.lv}级`;
            select.active = this.NowArray.includes(item.ID);

            temp.off(Button.EventType.CLICK);
            temp.on(Button.EventType.CLICK, () => {
                if (this.NowArray.includes(value.mechaId)) {//如果当前阵容有该机甲，则走下阵逻辑
                    this.NowArray = this.NowArray.filter(id => id != value.mechaId);
                    select.active = false;
                } else {
                    if (this.NowArray.length >= 3) {
                        Utils.ShowTip('阵容数量达到上限');
                        return;
                    }
                    this.NowArray.push(value.mechaId);
                    select.active = true;
                }
                this.NowId = this.NowArray[0] || 0;
                this.updateModel();
                this.updateBase();
                this.ModelSrollView.scrollToLeft(0);
            })
            return true;
        })
    }
}