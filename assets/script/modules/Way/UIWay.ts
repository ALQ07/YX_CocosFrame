import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { Goods } from '../Common/Item/Goods';
import { WaySignalRed } from './WaySignalRed';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
const { ccclass, property } = _decorator;
//用来排序
interface MyItemChild {
    node: Node,
    isLock: number,
    /*
    可领取=1
    不可领取=0
    已领取=-1
    */
    order: number,
    good: number[]
};
@ccclass('UIWay')
export class UIWay extends Component {
    private itemGather: Node;
    private itemChild: Node;
    private childNumber: MyItemChild[] = [];
    private waitToClaim: MyItemChild[] = [];
    private nameString: string = null;
    private contentString: string = null;
    protected onLoad(): void {
        this.itemGather = this.node.getChildByPath("ScrollView/view/content")
        this.itemChild = instantiate(this.itemGather.children[0]);
        let childNameLabel: Label = this.itemChild.getChildByPath("functionicon/name").getComponent(Label);
        let childContentLabel: Label = this.itemChild.getChildByPath("functionicon/content").getComponent(Label);
        this.contentString = childContentLabel.string;
        this.nameString = childNameLabel.string;
    }
    start() {
        this.InitButton();
        this.InitItem();
    }
    InitButton(): void {
        let closeButton: Node = this.node.getChildByPath("bg/Top/btn_close");
        closeButton.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        });
    }
    InitItem(): void {
        this.childNumber.length = 0;
        this.InitChildNumber();
        this.SortAndRefresh();
    }
    //初始化节点数组
    InitChildNumber(): void {
        //遍历表信息
        Object.values(excel.Fuction_function).forEach(item => {
            if (!item.is_show) {
                //不显示
                return;
            }
            if (!item.is_regular) {
                //不显示
                return;
            }
            let tempNode: Node = instantiate(this.itemChild);
            //设置孩子字符信息
            let childNameLabel: Label = tempNode.getChildByPath("functionicon/name").getComponent(Label);
            let childContentLabel: Label = tempNode.getChildByPath("functionicon/content").getComponent(Label);
            childNameLabel.string = this.nameString.replace("%s", item.FunctionName);
            childContentLabel.string = this.contentString.replace("%s", item.text);
            //设置红点信息
            tempNode.getChildByName('red').getComponent(WaySignalRed).id = item.ID;
            let icon = tempNode.getChildByName('functionicon');
            if (item.icon) {
                Utils.setSpriteFrame(icon, item.icon, SpriteType.Fuction);
            }
            //保存功能状态
            let tmpIsLock = GM.player.functionMap[item.ID].isLock != 2 ? GM.player.functionMap[item.ID].isLock : -1;
            let tmpOrder = item.order;
            let good: Node = tempNode.getChildByName('Goods');
            let maskNode: Node = tempNode.getChildByName("mask");

            let tempMyItemChild: MyItemChild = {
                node: tempNode,
                isLock: tmpIsLock,
                order: tmpOrder,
                good: [item.Reward[0][0], item.Reward[0][1]]
            };
            //根据状态设置节点
            switch (tmpIsLock) {
                case 1:
                    //可领取
                    good.getComponent(Goods).init(item.Reward[0][0], {
                        num: item.Reward[0][1], showEffect: true, onClick: () => {
                            GM.Network.SendMsg(11700, { function: 0, id: item.ID }, (proto, data: any) => {
                                if (data.code == 0) {
                                    GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                                    this.RefreshClaim();
                                }
                            }, this)
                        }
                    })
                    this.waitToClaim.push(tempMyItemChild);
                    break;
                case 0:
                    //只显示
                    good.getComponent(Goods).init(item.Reward[0][0], {
                        num: item.Reward[0][1], onClick: () => {
                            GM.UIMgr.Open(UIEnum.UIItemtip, {
                                id: item.Reward[0][0],
                                num: item.Reward[0][1],
                            } as any);
                        }
                    });
                    if (item.condition[0] == 1) {
                        //等级限制
                        let conditionNode: Node = tempNode.getChildByName('condition1');
                        let condition: Label = conditionNode.getChildByName('condition1').getComponent(Label);
                        condition.string = condition.string.replace('%d', item.condition_num[0].toString());
                        conditionNode.active = true;
                    } else if (item.condition[0] == 2) {
                        //关卡限制
                        let conditionNode: Node = tempNode.getChildByName('condition2');
                        let condition: Label = conditionNode.getChildByName('condition1').getComponent(Label);
                        condition.string = condition.string.replace('%d', excel.Scene_Scene[item.condition_num[0]].scene_order.toString());
                        conditionNode.active = true;
                    }
                    maskNode.active = true;
                    break;
                case -1:
                    //已领取
                    good.getComponent(Goods).init(item.Reward[0][0], {
                        num: item.Reward[0][1], showGeted: true, showMask: true, onClick: () => {
                            GM.UIMgr.Open(UIEnum.UIItemtip, {
                                id: item.Reward[0][0],
                                num: item.Reward[0][1],
                            } as any);
                        }
                    });
                    break;
                default:
                    break;
            }
            //保存节点相关信息
            this.childNumber.push(tempMyItemChild);
        })
    }
    //领取所有待领取
    RefreshClaim(): void {
        for (const claim of this.waitToClaim) {
            claim.node.getChildByName('Goods').getComponent(Goods).init(claim.good[0], { num: claim.good[1], showGeted: true, showMask: true, showEffect: false });
            claim.isLock = -1;
        }
        this.waitToClaim.length = 0;
        this.SortAndRefresh();
    }
    //给节点数组排序
    SortItem(): void {
        this.childNumber.sort(this.Comparefunc);
    }
    //比较节点
    Comparefunc(a: MyItemChild, b: MyItemChild): number {
        if (a.isLock > b.isLock) {
            return -1;
        }
        if (a.isLock < b.isLock) {
            return 1
        }
        return a.order - b.order;
    }
    //更新数组并刷新节点
    SortAndRefresh(): void {
        this.SortItem();
        //添加到父亲
        this.itemGather.removeAllChildren();
        for (let item of this.childNumber) {
            this.itemGather.addChild(item.node);
        }
    }
}


