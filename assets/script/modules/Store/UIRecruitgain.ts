import { _decorator, Animation, animation, Button, Component, instantiate, Label, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_GemInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_GemInfo';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
import { IGemTip } from '../Equipment/UIGemDetailsTip';
import { UIChestUIArg } from './ChestShop';
const { ccclass, property } = _decorator;
interface GemInfo {
    uniteId: number  //// 联合id
    gemId: number,  //// 宝石id (关联宝石表)
    qualityId: number,   //// 品质id (关联item表)
    position: number,   //// 部位
}
@ccclass('UIRecruitgain')
export class UIRecruitgain extends Component {
    private inLuck: GemInfo[] = [];//抽奖宝石数据
    private equipSet: string[] = [];//抽奖装备数据
    private curQuality: Number;
    private primitiveItem: Node = null;
    private itemgather: Node = null;
    private keySignalCost: number = 0;
    private keyMultiCost: number = 0;
    private CurrencySignalCost: number = null;
    private CurrencyMultiCost: number = 0;
    private keyCount: number = 0;
    private currencyCount: number = 0;
    private keyId: number = 0;
    private currencyId: number = 0;
    private takeNum: number = 0;
    private ChestCallback: () => void;

    @property(Node) private onceDraw: Node = null;
    protected onLoad(): void {
        this.curQuality = this.getComponent(UIComponent).arg.curQuality;
        this.keySignalCost = this.getComponent(UIComponent).arg.keySignalCost;
        this.keyMultiCost = this.getComponent(UIComponent).arg.keyMultiCost;
        this.CurrencySignalCost = this.getComponent(UIComponent).arg.CurrencySignalCost;
        this.CurrencyMultiCost = this.getComponent(UIComponent).arg.CurrencyMultiCost;
        this.keyId = this.getComponent(UIComponent).arg.keyId;
        this.takeNum = this.getComponent(UIComponent).arg.takeNum;
        this.ChestCallback = this.getComponent(UIComponent).arg.ChestCallback;
        this.currencyId = this.getComponent(UIComponent).arg.currencyId;
        this.itemgather = this.node.getChildByPath("many/view/content");
        this.primitiveItem = instantiate(this.itemgather.getChildByName("obj"));
        this.itemgather.removeAllChildren();
        this.UpdateCurrency();
    }
    start() {
        this.InitButton();

        this.onceDraw.active = this.takeNum === 1;
        this.itemgather.active = this.takeNum > 1;
        this.node.active = false;
        if (this.takeNum > 1) {
            //十连
            // this.MultiTake();
            if (this.keyCount < this.keyMultiCost && this.currencyCount < this.CurrencyMultiCost) {
                Utils.ShowTip(excel.Message_mes[100002].message_zh_CN);
                GM.UIMgr.Close(this.node);
                return;
            }
            GM.Network.SendMsg(11100, { quality: this.curQuality, extractNum: 10, isFree: 0 }, (proto, data: any) => {
                if (data.code == 0) {
                    this.node.active = true;
                    GM.AudioMgr.playOneShot(`SoundRes/UI/宝石抽奖开箱`);
                    this.InitAward(data)
                    this.AfterTake();
                }
                if (data.code == 1701) {
                    GM.UIMgr.Close(this.node);
                    Utils.ShowTip("购买次数已达上限")
                }
            }, this)
            return;
        }
        if (this.takeNum == 1) {
            //单抽
            // this.SignalTake();
            if (this.keyCount < this.keySignalCost && this.currencyCount < this.CurrencySignalCost) {
                Utils.ShowTip(excel.Message_mes[100002].message_zh_CN);
                GM.UIMgr.Close(this.node);
                return;
            }
            GM.Network.SendMsg(11100, { quality: this.curQuality, extractNum: 1, isFree: 0 }, (proto, data: any) => {
                this.node.active = true;
                if (data.code == 0) {
                    GM.AudioMgr.playOneShot(`SoundRes/UI/宝石抽奖开箱`);
                    this.InitAward(data)
                    this.AfterTake();
                }
                if (data.code == 1701) {
                    GM.UIMgr.Close(this.node);
                    Utils.ShowTip("购买次数已达上限")
                }
            }, this)
            return
        }
        //视频免费
        this.FreeTake();
        //  this.InitGem();
        // this.InitButtonLabel();
    }
    InitButtonLabel(): void {
        //单抽按钮
        let signalButton = this.node.getChildByPath("buttonS/again1");
        //十连按钮
        let multiButton = this.node.getChildByPath("buttonS/again2");
        //单抽
        this.SetButtonLabel(this.keySignalCost, this.CurrencySignalCost, signalButton, this.keyId)
        //多抽宝箱
        this.SetButtonLabel(this.keyMultiCost, this.CurrencyMultiCost, multiButton, this.keyId)
    }
    SetButtonLabel(keyCost: number, currencyCost: number, signalButton: Node, keyId: number): void {
        let buttonLabel: Label = signalButton.getChildByPath("layout/num").getComponent(Label);
        let buttonIcon: Sprite = signalButton.getChildByPath("layout/icon").getComponent(Sprite);
        //设置icon
        if (this.keyCount >= keyCost) {
            buttonLabel.string = keyCost.toString();
            Utils.setSpriteFrame(buttonIcon, excel.Item_item[keyId].Icon, SpriteType.icon);
            return;
        }
        //设置label
        buttonLabel.string = currencyCost.toString();
        Utils.setSpriteFrame(buttonIcon, excel.Item_item[1001].Icon, SpriteType.icon);
    }
    InitButton(): void {
        //再抽一次
        let signalButton: Node = this.node.getChildByPath("buttonS/again1")
        signalButton.on(Button.EventType.CLICK, () => {
            // this.node.getChildByPath('GXHD_Ani').getComponent(Animation).play()
            this.SignalTake()
            this.onceDraw.active = true;
            this.itemgather.active = false;
        })
        //十连抽
        let multiButton: Node = this.node.getChildByPath("buttonS/again2")
        multiButton.on(Button.EventType.CLICK, () => {
            // this.node.getChildByPath('GXHD_Ani').getComponent(Animation).play()
            this.MultiTake();
            this.onceDraw.active = false;
            this.itemgather.active = true;
        })
        //返回
        let returnButton: Node = this.node.getChildByPath("buttonS/text")
        returnButton.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }
    //免费
    FreeTake() {
        GM.Network.SendMsg(11100, { quality: this.curQuality, extractNum: 1, isFree: 1 }, (proto, data: any) => {
            if (data.code == 0) {
                this.node.active = true;
                this.InitAward(data)
                this.AfterTake();
            }
            if (data.code == 1701) {
                GM.UIMgr.Close(this.node);
                Utils.ShowTip("购买次数已达上限")
            }
        }, this)
    }
    InitAward(data): void {
        if (data.gemInfo) {
            //抽到宝石
            Object.values(data.gemInfo as PB_t_GemInfo).forEach(item => {
                let num: number = item.num;
                while (num--) {
                    let tempGem: GemInfo = {
                        uniteId: item.uniteId,
                        gemId: item.gemId,
                        qualityId: item.qualityId,
                        position: item.position
                    }
                    this.inLuck.push(tempGem);
                }
            })



        }
        //抽到非宝石
        let equip: any = data.prop;
        for (let [key, value] of Object.entries(equip as { [key: number]: number })) {
            // //钥匙或者宝箱
            // if (key == "1001" || key == "2020" || key == "2021") {
            //     continue;
            // }
            if (typeof value === 'number')
                while (value--) {
                    this.equipSet.push(key);
                }
        }
    }
    //单抽
    SignalTake() {
        //货币不够
        if (this.keyCount < this.keySignalCost && this.currencyCount < this.CurrencySignalCost) {
            Utils.ShowTip(excel.Message_mes[100002].message_zh_CN);
            GM.UIMgr.Close(this.node);
            return;
        }
        GM.UIMgr.Close(this.node);
        GM.UIMgr.Open(UIEnum.UIRecruitgain, {
            curQuality: this.curQuality,
            CurrencySignalCost: this.CurrencySignalCost,
            CurrencyMultiCost: this.CurrencyMultiCost,
            keySignalCost: this.keySignalCost,
            keyMultiCost: this.keyMultiCost,
            keyId: this.keyId,
            currencyId: this.currencyId,
            takeNum: 1,
            ChestCallback: this.ChestCallback
        } as UIChestUIArg);
        // GM.Network.SendMsg(11100, { quality: this.curQuality, extractNum: 1, isFree: 0 }, (proto, data: any) => {
        //     if (data.code == 0) {

        //         this.InitAward(data)
        //         this.AfterTake();
        //     }
        // }, this)
    }
    //十连抽
    MultiTake() {
        //货币不够
        if (this.keyCount < this.keyMultiCost && this.currencyCount < this.CurrencyMultiCost) {
            Utils.ShowTip(excel.Message_mes[100002].message_zh_CN);
            GM.UIMgr.Close(this.node);
            return;
        }
        GM.UIMgr.Close(this.node);
        GM.UIMgr.Open(UIEnum.UIRecruitgain, {
            curQuality: this.curQuality,
            CurrencySignalCost: this.CurrencySignalCost,
            CurrencyMultiCost: this.CurrencyMultiCost,
            keySignalCost: this.keySignalCost,
            keyMultiCost: this.keyMultiCost,
            keyId: this.keyId,
            currencyId: this.currencyId,
            takeNum: 10,
            ChestCallback: this.ChestCallback
        } as UIChestUIArg);
        // GM.Network.SendMsg(11100, { quality: this.curQuality, extractNum: 10, isFree: 0 }, (proto, data: any) => {
        //     if (data.code == 0) {

        //         // GM.AudioMgr.playOneShot(`SoundRes/UI/宝石抽奖开箱`);
        //         this.InitAward(data)
        //         this.AfterTake();
        //     }
        // }, this)
    }
    //初始化抽奖之后的各种内容
    AfterTake(): void {
        this.UpdateCurrency();
        this.InitShowAward();
        this.InitButtonLabel();
        this.ChestCallback();
    }
    //初始化展示的奖励
    InitShowAward(): void {
        //单抽
        if ((this.inLuck.length + this.equipSet.length) == 1) {
            if (this.inLuck.length > 0) {
                let goodId = this.inLuck[0].qualityId;
                let data: IGemTip = { goodId: goodId, num: 1, gemId: this.inLuck[0].gemId, position: this.inLuck[0].position }

                this.onceDraw.getComponent(Goods).init(goodId, {
                    num: 1, gemPos: this.inLuck[0].position, showRewardAni: true, onClick: () => {
                        GM.UIMgr.Open(UIEnum.UIGemDetailsTip, data);
                    }
                });
                this.inLuck.length = 0;
            }
            if (this.equipSet.length > 0) {
                let item: excel.IItem_itemRow = excel.Item_item[this.equipSet[0]];
                this.onceDraw.getComponent(Goods).init(item.Item_id, { num: 1, showRewardAni: true, });
                this.equipSet.length = 0;
            }
            return;
        }
        //十连抽
        let pos = 0;
        let reflash: boolean = false;//刷新
        for (let i = 0; i < 10; ++i) {
            let gemAlready = true;
            let temp: Node = this.itemgather.children[i];
            if (!temp) {
                temp = instantiate(this.primitiveItem);
                temp.setParent(this.itemgather);
                gemAlready = false;
            }
            //获取宝石表
            if (this.inLuck.length > 0 && pos < this.inLuck.length) {
                let goodId = this.inLuck[pos].qualityId;
                let data: IGemTip = { goodId: goodId, num: 1, gemId: this.inLuck[pos].gemId, position: this.inLuck[pos].position }
                temp.getChildByName("Goods").getComponent(Goods).init(goodId, {
                    num: 1, showRewardAni: true, gemPos: this.inLuck[pos].position, onClick: () => {
                        GM.UIMgr.Open(UIEnum.UIGemDetailsTip, data);
                    }
                });
                ++pos;
                continue
            }
            if (!reflash) {
                reflash = true;
                this.inLuck.length = 0;
                //宝石已经遍历完
                pos = 0;
            }
            //开始遍历其他物品
            if (this.equipSet.length > 0 && pos < this.equipSet.length) {
                let item: excel.IItem_itemRow = excel.Item_item[this.equipSet[pos]];
                temp.getChildByName("Goods").getComponent(Goods).init(item.Item_id, { num: 1, showRewardAni: true, });
                ++pos;
                continue
            }
        }
        //初始化数据
        this.inLuck.length = 0;
        this.equipSet.length = 0;

    }
    SetGemBack(quality: number, gemNode: Node) {
        switch (quality) {
            case 1:
                gemNode.getChildByName("normal").active = true;
                gemNode.getChildByName("good").active = false;
                gemNode.getChildByName("outstanding").active = false;
                gemNode.getChildByName("perfect").active = false;
                gemNode.getChildByName("legend").active = false;
                gemNode.getChildByName("peerlessness").active = false;
                break;
            case 2:
                gemNode.getChildByName("normal").active = true;
                gemNode.getChildByName("good").active = true;
                gemNode.getChildByName("outstanding").active = false;
                gemNode.getChildByName("perfect").active = false;
                gemNode.getChildByName("legend").active = false;
                gemNode.getChildByName("peerlessness").active = false;
                break;
            case 3:
                gemNode.getChildByName("normal").active = true;
                gemNode.getChildByName("good").active = false;
                gemNode.getChildByName("outstanding").active = true;
                gemNode.getChildByName("perfect").active = false;
                gemNode.getChildByName("legend").active = false;
                gemNode.getChildByName("peerlessness").active = false;
                break;
            case 4:
                gemNode.getChildByName("normal").active = true;
                gemNode.getChildByName("good").active = false;
                gemNode.getChildByName("outstanding").active = false;
                gemNode.getChildByName("perfect").active = true;
                gemNode.getChildByName("legend").active = false;
                gemNode.getChildByName("peerlessness").active = false;
                break;
            case 5:
                gemNode.getChildByName("normal").active = true;
                gemNode.getChildByName("good").active = false;
                gemNode.getChildByName("outstanding").active = false;
                gemNode.getChildByName("perfect").active = false;
                gemNode.getChildByName("legend").active = true;
                gemNode.getChildByName("peerlessness").active = false;
                break;
            case 6:
                gemNode.getChildByName("normal").active = true;
                gemNode.getChildByName("good").active = false;
                gemNode.getChildByName("outstanding").active = false;
                gemNode.getChildByName("perfect").active = false;
                gemNode.getChildByName("legend").active = false;
                gemNode.getChildByName("peerlessness").active = true;
                break;
            default:
                break;

        }

    }
    // SetGemButton(gemButton: Node, gemId: number): void {
    //     gemButton.on(Button.EventType.CLICK, () => {
    //         let data = {
    //             itemId: gemId,
    //             num: 1
    //         }
    //         GM.UIMgr.Open(UIEnum.UIItemtip, data as any); //打开材料详情页 
    //     })
    // }
    //更新钥匙和货币
    UpdateCurrency() {
        this.keyCount = GM.player.bagMap[this.keyId] ? GM.player.bagMap[this.keyId].itemNum : 0;
        this.currencyCount = GM.player.bagMap[this.currencyId] ? GM.player.bagMap[this.currencyId].itemNum : 0;
    }
}
