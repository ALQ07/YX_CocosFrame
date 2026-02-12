import { _decorator, Button, Component, Label, math, Node, Sprite } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UILevelUPBoxMain')
export class UILevelUPBoxMain extends Component {
    private CloseBtn: Node;
    private Name: Label;
    private RuleBtn: Node;
    private Box: Sprite;
    private BtnGroup: Node;
    private OpenBtn: Node;
    private StartBtn: Node;
    private UpLv: Node;
    private SlotGroup: Node;
    private Times: Label;
    private CoinLayout: Node;
    private Icon: Node;
    private Num: Label;
    private LvUpBtn: Node;
    private UpOpenBtn: Node

    private times_format: string;

    private ItemId: number;
    private DropId: number;

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/close');
        this.Name = this.node.getChildByPath('bg/Layout/name').getComponent(Label);
        this.RuleBtn = this.node.getChildByPath('bg/Layout/rule');
        this.Box = this.node.getChildByPath('bg/box').getComponent(Sprite);
        this.BtnGroup = this.node.getChildByPath('bg/btnGroup');
        this.OpenBtn = this.node.getChildByPath('bg/btnGroup/OpenBtn');
        this.StartBtn = this.node.getChildByPath('bg/btnGroup/StartBtn');
        this.CoinLayout = this.node.getChildByPath('bg/btnGroup/StartBtn/Layout');
        this.Icon = this.node.getChildByPath('bg/btnGroup/StartBtn/Layout/icon');
        this.Num = this.node.getChildByPath('bg/btnGroup/StartBtn/Layout/num').getComponent(Label);
        this.UpLv = this.node.getChildByPath('bg/UPLV');
        this.SlotGroup = this.node.getChildByPath('bg/UPLV/slotGroup');
        this.Times = this.node.getChildByPath('bg/UPLV/times').getComponent(Label);
        this.LvUpBtn = this.node.getChildByPath('bg/UPLV/LevelUPBtn');
        this.UpOpenBtn = this.node.getChildByPath('bg/UPLV/OpenBtn');

        this.times_format = this.Times.string;

        this.ItemId = this.node.getComponent(UIComponent).arg.id;

        let itemConfig = excel.Item_item[excel.Constant_constant[55].Value3[0][0]];
        Utils.setSpriteFrame(this.Icon, itemConfig.Icon);
        this.Num.string = excel.Constant_constant[55].Value3[0][1].toString();

        this.CloseBtn.on(Button.EventType.CLICK, this.clsoeBtnClick, this);
        this.RuleBtn.on(Button.EventType.CLICK, this.ruleBtnClick, this);
        this.OpenBtn.on(Button.EventType.CLICK, this.openBtnClick, this);
        this.StartBtn.on(Button.EventType.CLICK, this.startBtnClick, this);
        this.LvUpBtn.on(Button.EventType.CLICK, this.upLvBtnClick, this);
        this.UpOpenBtn.on(Button.EventType.CLICK, this.upOpenBtnClick, this);
    }

    clsoeBtnClick() {
        GM.UIMgr.Close(this.node);
    }

    ruleBtnClick() {
        GM.UIMgr.Open(UIEnum.UILevelUPBoxPreview, { id: this.ItemId } as any);
    }

    openBtnClick() {
        GM.Network.SendMsg(11770, { itemId: this.ItemId, num: 1, isUpgrade: 0 }, (proto: number, data: any) => {
            if (data.code == 0) {
                GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                GM.UIMgr.Close(this.node);
            }
        }, this);
    }

    startBtnClick() {
        let itemConfig = excel.Item_item[this.ItemId];
        if (itemConfig.useparameter[0][0] == 5) {
            let haveNum = GM.player.bagMap.Get(excel.Constant_constant[55].Value3[0][0])?.itemNum as number || 0;
            if (haveNum < excel.Constant_constant[55].Value3[0][1]) {
                Utils.ShowTip('道具不足');
                return;
            }
        }
        GM.Network.SendMsg(11770, { itemId: this.ItemId, num: 1, isUpgrade: 1 }, (proto: number, data: any) => {
            if (data.code == 0) {
                GM.AudioMgr.playOneShot(`SoundRes/UI/物品升级`); //播放音效
                this.updateUI();
            }
        }, this);
    }

    upLvBtnClick() {
        GM.Network.SendMsg(11770, { itemId: this.ItemId, num: 1, isUpgrade: 1 }, (proto: number, data: any) => {
            if (data.code == 0) {
                this.updateUI();
            }
        }, this);
    }

    upOpenBtnClick() {
        GM.Network.SendMsg(11770, { itemId: this.ItemId, num: 1, isUpgrade: 1 }, (proto: number, data: any) => {
            if (data.code == 0) {
                GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                GM.UIMgr.Close(this.node);
            }
        }, this);
    }

    protected start(): void {
        this.updateUI();
    }

    updateUI() {
        this.getDropId();
        let info = GM.player.upBag.IsEmpty() ? null : GM.player.upBag.Get(this.ItemId);
        let itemConfig = excel.Item_item[this.ItemId];
        let dropConfig = excel.Drop_Drop[this.DropId];
        this.Name.string = dropConfig.name;
        Utils.setSpriteFrame(this.Box, dropConfig.BoxIcon, SpriteType.boxIcon);

        if (!info) {
            this.BtnGroup.active = true;
            this.UpLv.active = false;
            this.OpenBtn.active = itemConfig.useparameter[0][0] == 5;
            this.CoinLayout.active = itemConfig.useparameter[0][0] == 5;
            let haveNum = GM.player.bagMap.Get(excel.Constant_constant[55].Value3[0][0])?.itemNum as number || 0;
            this.Num.color = haveNum >= excel.Constant_constant[55].Value3[0][1] ? math.color('#FFFFFF') : math.color('#FF0000');
        } else {
            this.BtnGroup.active = false;
            this.UpLv.active = true;
            this.LvUpBtn.active = info.value.length < excel.Constant_constant[54].Value1;
            this.UpOpenBtn.active = !this.LvUpBtn.active;

            this.SlotGroup.children.forEach((item, index) => {
                if (info.value.length - 1 < index) {
                    item.children[0].active = false;
                    item.children[1].active = false;
                } else {
                    item.children[0].active = info.value[index] == 1;
                    item.children[1].active = info.value[index] == 0;
                }
            })
            this.Times.string = this.times_format.replace('%d', `${excel.Constant_constant[54].Value1 - info.value.length}`).replace('%d', `${excel.Constant_constant[54].Value1}`);
        }
    }

    getDropId() {
        let info = GM.player.upBag.IsEmpty() ? null : GM.player.upBag.Get(this.ItemId);
        let itemConfig = excel.Item_item[this.ItemId];
        if (!info) {
            this.DropId = itemConfig.useparameter[0][1];
        } else {
            let successNum = 0;
            for (let i = 0; i < info.value.length; i++) {
                if (info.value[i] == 1) {
                    successNum++;
                }
            }
            this.DropId = itemConfig.useparameter[successNum][1];
        }
    }


}