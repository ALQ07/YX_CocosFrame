import { _decorator, Button, Component, EditBox, Label, math, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { pb } from '../../../GM/Protobuf/pb';
import Utils from '../../../GM/Utils/Utils';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
const { ccclass, property } = _decorator;

@ccclass('UIGuildChangeContent')
export class UIGuildChangeContent extends Component {
    private CloseBtn: Node;
    private ConfirmBtn: Node;
    private ItemNum: Label;
    private ItemIcon: Sprite;
    private Input: EditBox;
    private Name: Node;
    private WeChat: Node;
    private Notice: Node;
    private Manifesto: Node;
    private Layout: Node;
    private Title: Label;
    private State: pb.GuildConstant = 0;
    private titleArr: string[] = ['仙盟名称', '仙盟公告', '仙盟宣言']        //0改名字 1改公告 2改宣言 3改微信    

    start() {
        // this.CloseBtn = this.node.getChildByPath('bg-001/btn_close');
        this.Title = this.node.getChildByPath('bg-001/title').getComponent(Label);
        this.ConfirmBtn = this.node.getChildByPath('btn_unlock');
        this.ItemNum = this.node.getChildByPath('content/Layout/num').getComponent(Label);
        this.ItemIcon = this.node.getChildByPath('content/Layout/rd_img_cost').getComponent(Sprite);
        this.Name = this.node.getChildByPath('content/name');
        this.WeChat = this.node.getChildByPath('content/wechat');
        this.Notice = this.node.getChildByPath('content/notice');
        this.Manifesto = this.node.getChildByPath('content/manifesto');
        this.Layout = this.node.getChildByPath('content/Layout');
        this.State = this.node.getComponent(UIComponent).arg;
        this.Title.string = this.titleArr[this.State];
        this.switchState();

        const goods = excel.Alliance_constant[5].Value2;
        const diamond = GM.player.bagMap[goods[0][0]]?.itemNum as number || 0;
        //this.ItemNum.color = math.color(excel.function_costnumcolor[1].Color);
        // if (diamond < goods[1]) {
        //     this.ItemNum.color = math.color(excel.function_costnumcolor[2].Color);
        // }
        if (excel.Item_item[goods[0][0]].Icon) {
            Utils.setSpriteFrame(this.ItemIcon, excel.Item_item[goods[0][0]].Icon);
        }
        this.ItemNum.string = goods[0][1].toString();
        // this.CloseBtn.on(Button.EventType.CLICK, this.close, this);

        this.ConfirmBtn.on(Button.EventType.CLICK, () => {
            if (this.State == 0) {
                if (diamond < goods[0][1]) {
                    Utils.ShowTip(Utils.getText(100001));
                    return
                }
            }
            const input = this.Input.string.trim();
            if (!input) {
                Utils.ShowTip(Utils.getText(150006));
                return
            }
            Utils.WordVerificationPassed(input, (status: boolean) => {
                if (status) {
                    if (this.State == 0) {
                        // 改名
                        GM.Network.SendMsg(11208, { name: input }, (proto: number, data: any) => {
                            if (data.code == 0) {
                                this.close();
                                Utils.ShowTip(Utils.getText(150005));
                            } else if (data.code == 1005) {
                                Utils.ShowTip('该名字已存在');
                            }
                        }, this)
                    } else {
                        GM.Network.SendMsg(11207, { content: input, updateType: this.State }, (proto: number, data: any) => {
                            this.close();
                            if (data.code == 0) {
                                this.close();
                                Utils.ShowTip(Utils.getText(150005));
                            }
                        }, this)
                    }
                }
            });
        }, this);

        GM.EventMgr.Listen(['player.bagMap.*.itemNum'], () => {
            const goods = excel.Alliance_constant[5].Value2;
            const diamond = GM.player.bagMap[10000002]?.itemNum as number || 0;
            // this.ItemNum.color = math.color(excel.function_costnumcolor[1].Color);
            // if (diamond < goods[1]) {
            //     this.ItemNum.color = math.color(excel.function_costnumcolor[2].Color);
            // }
        }, this);
    }
    close() {
        GM.UIMgr.Close(this.node);
    }

    private switchState() {
        const { notice, declaration, weChatID, name } = GM.player.guildSystem.guildBaseString;
        switch (this.State) {
            case 0:
                this.Name.active = true;
                this.WeChat.active = false;
                this.Notice.active = false;
                this.Manifesto.active = false;
                this.Layout.active = true;
                this.Input = this.Name.getChildByPath('EditBox').getComponent(EditBox);
                this.Input.maxLength = excel.Alliance_constant[25].Value1;
                this.Input.string = name;
                break;
            case 1:
                this.Name.active = false;
                this.WeChat.active = false;
                this.Notice.active = true;
                this.Manifesto.active = false;
                this.Layout.active = false;
                this.Input = this.Notice.getChildByPath('EditBox').getComponent(EditBox);
                this.Input.maxLength = excel.Alliance_constant[26].Value1;
                this.Input.string = notice;
                break;
            case 2:
                this.Name.active = false;
                this.WeChat.active = false;
                this.Notice.active = false;
                this.Manifesto.active = true;
                this.Layout.active = false;
                this.Input = this.Manifesto.getChildByPath('EditBox').getComponent(EditBox);
                this.Input.maxLength = excel.Alliance_constant[27].Value1;
                this.Input.string = declaration;
                break;
            case 3:
                this.Name.active = false;
                this.WeChat.active = true;
                this.Notice.active = false;
                this.Manifesto.active = false;
                this.Layout.active = false;
                this.Input = this.WeChat.getChildByPath('EditBox').getComponent(EditBox);
                this.Input.string = weChatID;
                break;
        }
    }
}


