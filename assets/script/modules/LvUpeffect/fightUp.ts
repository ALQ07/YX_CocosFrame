import { _decorator, Animation, Component, instantiate, Label, math, Node, tween } from 'cc';
import GM from '../../../GM/GM';
import { PB_BaseMap } from '../../../GM/DataMgr/PlayerMgr/PB_BaseMap';
import { PB_t_Int64Message } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_Int64Message';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { access } from 'fs';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { UISpearResearch } from '../Spear/UISpearResearch';
import { UICorePeopleLevelUp } from '../Core/UICorePeopleLevelUp';
const { ccclass, property } = _decorator;

@ccclass('fightUp')
export class fightUp extends Component {
    private static beforeAttr: { [key: number]: number } = null;
    private titleLabel: Label;
    public static title: string = null;
    private beforePowerLabel: Label;
    private changePowerLabel: Label;
    private attrContent: Node;
    private showTime: number = 2;
    private beginShowTime: number = 0;
    private tempAtk: number = 0
    private aniNode: Node = null
    @property(Node)
    private lvup1: Node;
    @property(Node)
    private lvup2: Node;
    @property(Node)
    private lvup3: Node;
    // private afterAttr: PB_BaseMap<PB_t_Int64Message>;
    //private beforeAttr;
    // public static InitBeforeAttr(): void {
    //     fightUp.beforeAttr = {};
    //     Object.entries(GM.player.attrMap).forEach(([key, value]) => {
    //         fightUp.beforeAttr[key] = value.value;
    //     })
    // }
    start() {
        if (!fightUp.beforeAttr) {
            fightUp.beforeAttr = {};
            Object.entries(GM.player.attrMap).forEach(([key, value]) => {
                let attrRow: excel.IAttr_AttrRow = excel.Attr_Attr[key];
                if (attrRow.attr_type == 1) {
                    fightUp.beforeAttr[key] = value.value;
                }
            })
        }
        this.titleLabel = this.node.getChildByPath("title/Label").getComponent(Label);
        this.beforePowerLabel = this.node.getChildByPath("float/num1").getComponent(Label);
        this.changePowerLabel = this.node.getChildByPath("float/num2").getComponent(Label);
        this.attrContent = this.node.getChildByPath("upInfo");
        this.aniNode = this.node.getChildByPath("SJCG");
        // if (GM.player.powerInfo.power <= this.beforePower) {
        //     GM.UIMgr.Close(this.node);
        //     return;
        // }
        GM.EventMgr.Listen(["player.attrMap.*.value"], (id: string, data: IDataChange) => {
            let attrId: number = data.fuzzyPath.ids[0];
            let attrRow: excel.IAttr_AttrRow = excel.Attr_Attr[attrId];
            if (attrRow.attr_type == 1 && data.new != fightUp.beforeAttr[attrId]) {
                this.AttrChange();
            }
        }, this)
        this.node.active = false;
    }
    AttrChange(): void {
        GM.AudioMgr.playOneShot(`SoundRes/UI/战力提升`); //播放音效
        //  this.aniNode.active = fightUp.title == "升级成功";
        if (fightUp.title) {
            this.lvup1.active = false;
            this.lvup2.active = false;
            this.lvup3.active = false;
            this.titleLabel.node.active = false
            if (fightUp.title == "升级成功") {
                this.lvup1.active = true;
                this.lvup1.getComponent(Animation).play()
            } else if (fightUp.title == "强化成功") {
                this.lvup2.active = true;
                this.lvup2.getComponent(Animation).play()
            } else if (fightUp.title == "升品成功") {
                this.lvup3.active = true;
                this.lvup3.getComponent(Animation).play()
            } else {
                this.titleLabel.string = fightUp.title;
                this.titleLabel.node.active = true;
            }
            this.titleLabel.node.parent.active = true;
        } else {
            this.titleLabel.node.parent.active = false;
        }
        let beforePower = GM.player.attrMap[102].value;
        let change: number = GM.player.attrMap[102].value - fightUp.beforeAttr[102];
        let showFlag = false;
        let count = 0;
        // this.beforePowerLabel.children.forEach((child) => { child.active = false; })
        if (change == 0) {
            this.beforePowerLabel.node.active = true;
            this.beforePowerLabel.string = beforePower.toString();
            this.changePowerLabel.node.active = false;
        } else {
            // this.showtitleInfo()
            this.changePowerLabel.node.active = true;
            this.changePowerLabel.string = change > 0 ? `+${change}` : `${change}`;
            this.ShowAnim(this.beforePowerLabel, this.changePowerLabel, fightUp.beforeAttr[102], GM.player.attrMap[102].value, change, null);
        }
        Object.entries(GM.player.attrMap).forEach(([key, value], index) => {
            let attrRow: excel.IAttr_AttrRow = excel.Attr_Attr[key];
            if (attrRow.attr_type == 2) {
                //不显示的属性不保存
                return;
            }
            let afterValue = value.value;
            let beforeValue = fightUp.beforeAttr[key];
            if (!beforeValue) {
                beforeValue = 0;
            }
            //   if ((!beforeValue && afterValue) || afterValue > beforeValue) {
            if (beforeValue != afterValue) {
                showFlag = true;
                let attr = this.attrContent.children[count];
                if (!attr) {
                    attr = instantiate(this.attrContent.children[0]);
                    attr.parent = this.attrContent;
                }
                attr.active = true;
                let showLabelB = false
                let attrRow: excel.IAttr_AttrRow = excel.Attr_Attr[key];
                let beforeStr: string = "";
                let afterStr: string = "";
                let beforeVal: number = 0;
                let afterVal: number = 0;
                if (attrRow.IsTime) {
                    afterVal = (afterValue / attrRow.IsTime);
                    beforeVal = (beforeValue / attrRow.IsTime);
                } else {
                    afterVal = attrRow.valuetype == 1 ? afterValue : afterValue / 100;
                    beforeVal = attrRow.valuetype == 1 ? beforeValue : beforeValue / 100;
                }
                if (attrRow.valuetype != 1) {
                    showLabelB = true
                }
                afterStr = afterVal.toString();
                beforeStr = beforeVal.toString();
                let beforeLabel: Label = attr.getChildByPath("Before").getComponent(Label);
                beforeLabel.string = beforeStr;
                // this.showAttrInfo(attr.getChildByPath("Before/LabelPar"), beforeVal, afterVal);
                attr.getChildByPath("BeforeB").active = showLabelB
                let charLabel: Node = attr.getChildByName("BeforeB2");
                charLabel.active = showLabelB;
                attr.getChildByName("attrName").getComponent(Label).string = attrRow.name
                let addLabel: Label = attr.getChildByPath("After").getComponent(Label);
                addLabel.node.active = true;
                let addValue = afterVal - beforeVal;
                addLabel.string = addValue > 0 ? `+${addValue}` : `${addValue}`;
                this.ShowAnim(beforeLabel, addLabel, beforeVal, afterVal, addValue, charLabel);
                // let change: number = afterVal - beforeVal;
                // attr.getChildByName("Before").getComponent(Label).string = attrRow.name + "        " + beforeStr;
                // attr.getChildByName("After").getComponent(Label).string = change > 0 ? `+${change}` : change.toString();
                ++count;
            }
            //保存更新值
            fightUp.beforeAttr[key] = afterValue;
        })
        if (showFlag) {
            //枪械页面不需要显示
            showFlag = GM.UIMgr.FindByClass(UISpearResearch) == null;
            //小兵页面无需显示
            showFlag = GM.UIMgr.FindByClass(UICorePeopleLevelUp) == null;

        }
        if (showFlag) {
            //显示攻击变化
            if (change == 0) {
                // this.beforePowerLabel.children[0].active = true;
                // this.beforePowerLabel.children[0].getComponent(Label).string = beforePower.toString();
                this.changePowerLabel.node.active = false;
            } else {
                this.changePowerLabel.string = (change > 0 ? "+" : "-") + (Math.abs(change)).toString();
                this.changePowerLabel.node.active = true
            }
            //后面的隐藏
            for (let i = count; i < this.attrContent.children.length; ++i) {
                this.attrContent.children[i].active = false;
            }
            //显示
            this.node.active = true;
            this.beginShowTime = GM.Network.GetServerTime();
        }
    }
    private ShowAnim(beforeLabel: Label, addLabel: Label, beforeValue: number, afterValue: number, addValue: number, charLabel: Node) {
        let value = { value: beforeValue };
        tween(value)
            .to(1, { value: afterValue }, {
                onUpdate: (target, ratio) => {
                    beforeLabel.string = value.value.toFixed(0);
                }
            })
            .call(() => {
                addLabel.node.active = false;
                if (charLabel) {
                    charLabel.active = false;
                }
            }).start();
    }
    // private showAttrInfo(item: Node, nextLength: number, curLength: number) {
    //     let atkLength = curLength >= nextLength ? curLength : nextLength;
    //     let change: number = curLength - nextLength;
    //     let lengthSub = curLength.toString().length == nextLength.toString().length;
    //     let children = item.children;
    //     children.forEach((child) => { child.active = false; });
    //     let temp: Node = null
    //     for (let index = 0; index < atkLength.toString().length; index++) {
    //         temp = children[index];
    //         if (!temp) {
    //             temp = instantiate(children[0])
    //             temp.parent = item;
    //         }
    //         if (!lengthSub) {
    //             if (index == 0) {
    //                 if (change > 0) {
    //                     temp.getComponent(Label).string = "0"
    //                     temp.active = true
    //                 } else {
    //                     temp.active = false
    //                 }
    //             } else {
    //                 temp.active = true
    //                 if (change > 0) {
    //                     temp.getComponent(Label).string = nextLength.toString()[index - 1]
    //                 } else {
    //                     temp.getComponent(Label).string = nextLength.toString()[index]
    //                 }
    //             }
    //         } else {
    //             temp.active = true
    //             if (change > 0) {
    //                 temp.getComponent(Label).string = nextLength.toString()[index]
    //             } else {
    //                 temp.getComponent(Label).string = nextLength.toString()[index]
    //             }
    //         }
    //         this.showNumChange(temp, change, lengthSub, index, curLength, nextLength)
    //     }
    // }

    // private showtitleInfo() {
    //     let curLength = GM.player.attrMap[102].value.toString().length;//现在
    //     let nextLength = fightUp.beforeAttr[102].toString().length;//之前
    //     let change: number = GM.player.attrMap[102].value - fightUp.beforeAttr[102];
    //     let atkLength = curLength >= nextLength ? curLength : nextLength;
    //     let lengthSub = curLength == nextLength
    //     let temp: Node = null
    //     let children = this.beforePowerLabel.children;
    //     for (let index = 0; index < atkLength; index++) {
    //         temp = children[index];
    //         if (!temp) {
    //             temp = instantiate(children[0])
    //             temp.parent = this.beforePowerLabel;
    //         }
    //         if (!lengthSub) {
    //             if (index == 0) {
    //                 if (change > 0) {
    //                     temp.getComponent(Label).string = "0"
    //                     temp.active = true
    //                 } else {
    //                     temp.active = false
    //                 }
    //             } else {
    //                 temp.active = true
    //                 if (change > 0) {
    //                     temp.getComponent(Label).string = fightUp.beforeAttr[102].toString()[index - 1]
    //                 } else {
    //                     temp.getComponent(Label).string = fightUp.beforeAttr[102].toString()[index]
    //                 }
    //             }
    //         } else {
    //             temp.active = true
    //             if (change > 0) {
    //                 temp.getComponent(Label).string = fightUp.beforeAttr[102].toString()[index]
    //             } else {
    //                 temp.getComponent(Label).string = fightUp.beforeAttr[102].toString()[index]
    //             }
    //         }
    //         this.showNumChange(temp, change, lengthSub, index, GM.player.attrMap[102].value, fightUp.beforeAttr[102])
    //     }
    // }

    // private showNumChange(temp: Node, change: number, lengthSub: boolean, index: number, curNum?: number, nextNum?: number) {
    //     // let curNum = GM.player.attrMap[102].value
    //     // let nextNum = fightUp.beforeAttr[102]
    //     let addNum = 0
    //     let count = 0
    //     if (!lengthSub) {
    //         if (index == 0) {
    //             count = 1
    //             if (change > 0) {
    //                 this.schedule(() => {
    //                     temp.getComponent(Label).string = addNum.toString()
    //                     addNum++
    //                 }, 0.2, count)
    //             } else {
    //                 return
    //             }
    //         } else {
    //             if (change > 0) {
    //                 if (+curNum.toString()[index] == +nextNum.toString()[index - 1]) return
    //                 if (+curNum.toString()[index] < +nextNum.toString()[index - 1]) {
    //                     addNum = +nextNum.toString()[index - 1]
    //                     count = 10 + +curNum.toString()[index] - +nextNum.toString()[index]
    //                     this.schedule(() => {
    //                         addNum++
    //                         temp.getComponent(Label).string = (addNum % 10).toString()
    //                     }, 0.15, count - 1)
    //                 } else {
    //                     addNum = +nextNum.toString()[index - 1]
    //                     count = +curNum.toString()[index] - +nextNum.toString()[index]
    //                     this.schedule(() => {
    //                         addNum++
    //                         temp.getComponent(Label).string = addNum.toString()
    //                     }, 0.15, count - 1)
    //                 }
    //             } else {
    //                 if (+curNum.toString()[index - 1] == +nextNum.toString()[index]) return
    //                 if (+curNum.toString()[index - 1] < +nextNum.toString()[index]) {
    //                     addNum = +nextNum.toString()[index]
    //                     count = +nextNum.toString()[index] - +curNum.toString()[index]
    //                     this.schedule(() => {
    //                         addNum--
    //                         temp.getComponent(Label).string = addNum.toString()
    //                     }, 0.15, count - 1)
    //                 } else {
    //                     addNum = +nextNum.toString()[index]
    //                     count = +curNum.toString()[index] - +nextNum.toString()[index]
    //                     this.schedule(() => {
    //                         addNum++
    //                         temp.getComponent(Label).string = addNum.toString()
    //                     }, 0.15, count - 1)
    //                 }
    //             }
    //         }
    //     } else {
    //         if (change > 0) {
    //             if (+curNum.toString()[index] == +nextNum.toString()[index]) return
    //             addNum = +nextNum.toString()[index]
    //             if (+curNum.toString()[index] < +nextNum.toString()[index]) {
    //                 count = 10 + +curNum.toString()[index] - +nextNum.toString()[index]
    //                 this.schedule(() => {
    //                     addNum++
    //                     temp.getComponent(Label).string = (addNum % 10).toString()
    //                 }, 0.15, count - 1)
    //             } else {
    //                 count = +curNum.toString()[index] - +nextNum.toString()[index]
    //                 this.schedule(() => {
    //                     addNum++
    //                     temp.getComponent(Label).string = addNum.toString()
    //                 }, 0.15, count - 1)
    //             }
    //         } else {
    //             if (+curNum.toString()[index] == +nextNum.toString()[index]) return
    //             addNum = +nextNum.toString()[index]
    //             if (+curNum.toString()[index] < +nextNum.toString()[index]) {
    //                 count = +nextNum.toString()[index] - +curNum.toString()[index]
    //                 this.schedule(() => {
    //                     addNum--
    //                     temp.getComponent(Label).string = addNum.toString()
    //                 }, 0.15, count - 1)
    //             } else {
    //                 count = +curNum.toString()[index] - +nextNum.toString()[index]
    //                 this.schedule(() => {
    //                     addNum++
    //                     temp.getComponent(Label).string = addNum.toString()
    //                 }, 0.15, count - 1)
    //             }
    //         }
    //     }
    // }


    update(deltaTime: number) {
        if (GM.Network.GetServerTime() - this.beginShowTime > this.showTime) {
            if (this.node.active) {
                //显示一次就不需要了
                fightUp.title = null;
                this.node.active = false;
            }
        }
    }
}


