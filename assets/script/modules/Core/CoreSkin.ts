import { _decorator, Button, color, Component, EventTouch, instantiate, Label, math, Node, NodeEventType, ScrollView, tween, Vec3 } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UICoreUPUIarg } from './UICoreUpgrade';
import Utils from '../../../GM/Utils/Utils';
import { UIGreatItemDetailUIarg } from '../Common/Item/UIGreatItemDetail';
import { SuccessPageIndex, UIGreatItemRiseSuccessUIarg } from '../Common/Item/UIGreatItemRiseSuccess';
import { CoreSaveActive } from './CoreSaveActive';
import { CoreSkinSignalRed } from './CoreSkinSignalRed';
const { ccclass, property } = _decorator;
interface skinAttr {
    posX: number,
    posNode: Node,
    nodeId: number,
    node: Node
};
@ccclass('Coreskin')
export class Coreskin extends Component {
    //数据
    @property({ tooltip: "设置图片的宽度" })
    private iconWidth: number = 0;
    @property({ tooltip: "设置页面的宽度" })
    private pageWidth: number = 0;
    @property({ tooltip: "设置图片间隔" })
    private iconInterval: number = 0;
    //所有索引最终查的结构
    private nodeSet: skinAttr[] = [];//皮肤页面相对与scroll的positon和对应选择器与表id的节点集合
    private curSkinIndex: number = -1;//当前皮肤索引
    private curSkinId: number = -1;//当前皮肤id
    private curWearId: number = -1;//当前穿戴的皮肤id
    private whetherWear: number = -1;//当前皮肤是否穿戴
    private nodeIndex: { [key: number]: number } = {};//表id和对应节点集合的索引
    //分成两个结构
    private posIndex: { [key: number]: number } = {};//位置和节点信息索引
    private alreadyEquipSkin: Map<number, number>;
    private posSet: number[] = [];//方便进行快速查找
    private lastPosX: number = 0;
    private scrviewLastPos: number = 0;
    private alreadyInit = false;
    //节点
    private skinNode: Node;
    private skinShowSet: Node;
    private skinShowChildNode: Node;
    private skinSelectSet: Node;
    private skinSelectChildNode: Node;
    private skinName: Label;
    private skinStar: Node;
    private leftArrow: Node;
    private rightArrow: Node;
    private attrname1: Label;
    private attrvalue1: Label;
    private attrname2: Label;
    private attrvalue2: Label;
    private attrString: String = null;
    private getSkillLabel: Node;//获得技能Label
    private noGetskillLabel: Node;//未获得技能Label
    private noEquioSkillLable: Node;//技能未装备Label
    private onBtn: Node;
    private riseBtnRed: Node;
    private onBtnequipBtn: Node;
    private onBtnequipLabel1: Node;
    private onBtnequipLabel2: Node;
    private onBtnriseBtn: Node;
    private onBtnLimit: Node;
    private offBtn: Node;
    private activeBtnRed: Node;
    private offBtnCost1: Label;
    private offBtnCost2: Label;
    private offBtnCostString: string;
    protected onLoad(): void {
        this.skinNode = this.node;
        this.skinShowSet = this.skinNode.getChildByPath("imageScrollView/view/content");
        this.skinShowChildNode = this.skinShowSet.children[0];
        this.skinSelectSet = this.skinNode.getChildByPath("ScrollView/view/content");
        this.skinSelectChildNode = this.skinSelectSet.children[0];
        this.skinName = this.skinNode.getChildByName("name").getComponent(Label);
        this.skinStar = this.skinNode.getChildByName("starGroup");
        this.leftArrow = this.skinNode.getChildByName("btn_left");
        this.rightArrow = this.skinNode.getChildByName("btn_right");
        let attrGroup1: Node = this.skinNode.getChildByPath("attrGroup/attrGroup1");
        let attrGroup2: Node = this.skinNode.getChildByPath("attrGroup/attrGroup2");
        this.attrname1 = attrGroup1.getChildByName("name").getComponent(Label);
        this.attrvalue1 = attrGroup1.getChildByName("num").getComponent(Label);
        this.attrname2 = attrGroup2.getChildByName("name").getComponent(Label);
        this.attrvalue2 = attrGroup2.getChildByName("num").getComponent(Label);
        this.attrString = this.attrvalue1.string;
        this.noGetskillLabel = this.node.getChildByName("text");
        this.getSkillLabel = this.node.getChildByName("text1");
        this.noEquioSkillLable = this.node.getChildByPath("icon/text");
        this.onBtn = this.skinNode.getChildByName("onBtn");
        this.onBtnequipBtn = this.onBtn.getChildByName("btn_equip");
        this.onBtnequipLabel1 = this.onBtnequipBtn.getChildByName("Label1");
        this.onBtnequipLabel2 = this.onBtnequipBtn.getChildByName("Label2");
        this.onBtnLimit = this.onBtn.getChildByName("limit");
        this.onBtnriseBtn = this.onBtn.getChildByName("btn_rise");
        this.riseBtnRed = this.onBtnriseBtn.getChildByName('red');
        this.offBtn = this.skinNode.getChildByName("offBtn");
        this.offBtnCost1 = this.offBtn.getChildByPath("costGroup/num1").getComponent(Label);
        this.offBtnCost2 = this.offBtn.getChildByPath("costGroup/num2").getComponent(Label);
        this.offBtnCostString = this.offBtnCost2.string;
        this.activeBtnRed = this.offBtn.getChildByPath('btn_buy/red');
    }
    // protected start(): void {
    //     this.InitSkinShowAndSkinSelect();
    //     this.SetIntorduct();
    //     this.SetSelectorWear();
    //     this.InitSkinShowMoveEnd();
    //     this.InitArrowButton();
    //     this.InitOnbtnAndOffbtn();
    //     this.alreadyInit = true;
    // }
    init(alreadyEquipSkin: Map<number, number>) {
        this.alreadyEquipSkin = alreadyEquipSkin;
        this.InitSkinShowAndSkinSelect();
        this.SetSelectorWear();
        this.SetIntorduct();
        this.InitSkinShowMoveEnd();
        this.InitAllButton();
        this.alreadyInit = true;
        // this.InitSkinShowAndSkinSelect();
        // this.InitSkinName();
        // this.alreadyInit = true;
    }
    //初始化皮肤介绍UI
    SetIntorduct(): void {
        let level: number = 0;
        if (GM.player.coreInfo) {
            level = GM.player.coreInfo.coreSkin[this.curSkinId] ? GM.player.coreInfo.coreSkin[this.curSkinId] : 0;
        }
        this.InitStar(level);
        this.InitSkinName();
        this.InitAttr(level ? level : 1)
        this.WhetherActive(level);
    }
    //初始化介绍星级
    InitStar(starCount: number): void {
        this.SetStar(this.skinNode, starCount);
    }
    //初始化名字
    InitSkinName(): void {
        let name: string = excel.Core_CoreSkin[this.curSkinId].CoreName;
        this.skinName.string = name;
    }
    //初始化属性
    InitAttr(level: number): void {
        let coreSkinRow: excel.ICore_CoreSkinLevelRow = excel.Core_CoreSkinLevel[this.curSkinId + level];
        this.attrname1.string = excel.Attr_Attr[coreSkinRow.BaseAttr[0][0]].name;
        this.attrname2.string = excel.Attr_Attr[coreSkinRow.SPAttr[0][0]].name;
        this.attrvalue1.string = this.attrString.replace("%d", (coreSkinRow.BaseAttr[0][1] / 100).toString() + '%');
        this.attrvalue2.string = this.attrString.replace("%d", (coreSkinRow.SPAttr[0][1] / 100).toString() + '%');
    }
    WhetherActive(level: number): void {
        if (level) {
            //已激活
            this.onBtn.active = true;
            this.offBtn.active = false;
            this.SetwearButton();
            this.SetUpgradeButton(level);
            this.WhetherSkillEquip();

            //展示升星红点
            this.riseBtnRed.active = this.nodeSet[this.nodeIndex[this.curSkinId]].node.getChildByName('red').active;
            return;
        }
        //未激活
        this.onBtn.active = false;
        this.offBtn.active = true;
        this.InitActiveMaterial();
        this.noGetskillLabel.active = true;
        this.getSkillLabel.active = false;
        this.noEquioSkillLable.active = false;

        //展示激活红点
        this.activeBtnRed.active = this.nodeSet[this.nodeIndex[this.curSkinId]].node.getChildByName('red').active;
    }
    /**技能是否装备 */
    WhetherSkillEquip(): void {
        if (this.onBtn.active) {
            this.noGetskillLabel.active = false;
            this.getSkillLabel.active = true;
            let curindex: number = GM.player.coreInfo.coreSkill[0];
            let index: number = this.alreadyEquipSkin.get(this.curSkinId);
            if (index) {
                if (((index - index % 100) / 100) == curindex) {
                    this.noEquioSkillLable.active = false;
                    return;
                }
            }
            this.noEquioSkillLable.active = true;
        }
    }
    //初始化激活按钮数据
    SetwearButton(): void {
        //穿戴数据
        if (this.curSkinId == this.curWearId) {
            //装备已穿戴
            this.onBtnequipLabel1.active = false;
            this.onBtnequipLabel2.active = true;
            this.whetherWear = 0;
            return;
        }
        this.onBtnequipLabel1.active = true;
        this.onBtnequipLabel2.active = false;
        this.whetherWear = 1;
    }
    //初始化升级按钮
    SetUpgradeButton(level: number): void {
        if (excel.Core_CoreSkinLevel[this.curSkinId + level + 1]) {
            //下一级存在
            this.onBtnLimit.active = false;
            this.onBtnriseBtn.active = true;
            return;
        }
        //下一级不存在
        this.onBtnLimit.active = true;
        this.onBtnriseBtn.active = false;
    }
    //初始化激活按钮数据
    InitActiveMaterial(): void {
        let skinRow: excel.ICore_CoreSkinLevelRow = excel.Core_CoreSkinLevel[this.curSkinId];
        let itemId: number = skinRow.Cost[0][0];
        let havematerial: number = GM.player.bagMap[itemId] ? GM.player.bagMap[itemId].itemNum : 0;
        let costCount: number = skinRow.Cost[0][1];
        this.offBtnCost1.string = havematerial.toString();
        this.offBtnCost2.string = '/' + costCount.toString();
        if (havematerial >= costCount) {
            //材料足够
            this.offBtnCost1.color = color(0, 255, 127);
            return;
        }
        //材料不够
        this.offBtnCost1.color = color(255, 0, 0);
    }
    //初始化激活按钮和升级穿戴按钮
    InitOnbtnAndOffbtn(): void {
        //激活按钮
        let activeBtn: Node = this.offBtn.getChildByName("btn_buy");
        activeBtn.on(Button.EventType.CLICK, () => {
            let skinRow: excel.ICore_CoreSkinLevelRow = excel.Core_CoreSkinLevel[this.curSkinId];
            let itemId: number = skinRow.Cost[0][0];
            let havematerial: number = GM.player.bagMap[itemId] ? GM.player.bagMap[itemId].itemNum : 0;
            let costCount: number = skinRow.Cost[0][1];
            if (havematerial < costCount) {
                Utils.ShowTip(excel.Message_mes[100001].message_zh_CN);
                return;
            }
            GM.Network.SendMsg(11700, {
                function: 4,
                id: this.curSkinId,
                num: 1
            }, (proto, data: any) => {
                if (data.code == 0) {
                    //激活成功
                    CoreSaveActive.SaveState(this.curSkinId);

                    GM.UIMgr.Open(UIEnum.UIGreatItemRiseSucess, {
                        itemId: this.curSkinId,
                        lastChangeId: null,
                        curChangeId: this.curSkinId + 1,
                        pageIndex: SuccessPageIndex.core,
                    } as UIGreatItemRiseSuccessUIarg)
                    this.SetIntorduct();
                    //更新选择器星级
                    let index = this.nodeIndex[this.curSkinId];
                    let node: Node = this.nodeSet[index].node;
                    this.InitSkinSelectNode(node, excel.Core_CoreSkin[this.curSkinId]);
                }
            }, this)

        }
        )
        //穿戴按钮
        let wearBtn: Node = this.onBtn.getChildByName("btn_equip");
        wearBtn.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(11705, {
                function: 0,
                id: this.curSkinId,
                op1: this.whetherWear
            }, (proto, data: any) => {
                if (data.code == 0) {
                    this.SetSelectorWear();
                    this.SetwearButton();
                }
            }, this)
        })
        //升级按钮
        this.onBtnriseBtn.on(Button.EventType.CLICK, () => {
            // GM.Network.SendMsg(11700, {
            //     function: 4,
            //     id: this.curSkinId,
            //     num: 1
            // }, (proto, data: any) => {
            //     if (data.code == 0) {
            GM.UIMgr.Open(UIEnum.UICoreCoatTip, {
                skinId: this.curSkinId,
                callBack: () => {
                    this.SetIntorduct();
                    //更新选择器星级
                    let index = this.nodeIndex[this.curSkinId];
                    let node: Node = this.nodeSet[index].node;
                    this.SetStar(node, GM.player.coreInfo.coreSkin[this.curSkinId] ? GM.player.coreInfo.coreSkin[this.curSkinId] : 0)
                }
            } as UICoreUPUIarg);
            //      }
            // }, this)
        })
    }
    //穿戴后选择器的改变
    SetSelectorWear(): void {
        let wearId: number = 0;
        if (GM.player.coreInfo) {
            wearId = GM.player.coreInfo.coreSkin[0] ? GM.player.coreInfo.coreSkin[0] : -1;
        }
        let wearCoreId: number = wearId;
        if (wearCoreId == 101) {
            wearCoreId = -1;
        }
        if (wearCoreId != this.curWearId) {
            //换装备穿戴，或者新穿戴,或着已经装备
            if (this.curWearId != -1) {
                //之前穿戴过的
                this.ChangeSelectorWear(this.curWearId, false);
            }
            if (wearCoreId == -1) {
                //没有皮肤装备
                this.curWearId = -1;
                return;
            }
            //装备了皮肤
            this.ChangeSelectorWear(wearCoreId, true);
            this.curWearId = wearCoreId;
        }
    }
    //改变选择器的穿戴状态
    ChangeSelectorWear(selectId: number, active: boolean): void {
        let index = this.nodeIndex[selectId];
        let wearNode = this.nodeSet[index].node;
        let check: Node = wearNode.getChildByName("gou");
        check.active = active;
    }
    InitAllButton(): void {
        this.InitArrowButton();
        this.InitTipButton();
        this.InitIconButton();
        this.InitCoreIconButton();
        this.InitOnbtnAndOffbtn();
    }
    //初始化技能介绍按钮
    InitTipButton(): void {
        let tipButton: Node = this.node.getChildByPath("tip");
        tipButton.on(Button.EventType.CLICK, () => {
            tipButton.active = false;
        })
    }
    //初始化箭头按钮
    InitArrowButton(): void {
        this.leftArrow.on(Button.EventType.CLICK, () => {
            //左移
            this.UpdateCurIndex(this.curSkinIndex - 1, false);
        })
        this.rightArrow.on(Button.EventType.CLICK, () => {
            //右移
            this.UpdateCurIndex(this.curSkinIndex + 1, false);
        })
    }
    //初始化技能图片按钮
    InitIconButton(): void {
        let iconButton: Node = this.node.getChildByPath("icon");
        let tipButton: Node = this.node.getChildByPath("tip");
        let introductLabelGroup: Node = this.node.getChildByPath("tip/tips/LabelGroup");
        let coreSkillName: Label = introductLabelGroup.getChildByName("Label1").getComponent(Label);
        let coreSkillIntroduct: Label = introductLabelGroup.getChildByName("Label2").getComponent(Label);
        iconButton.on(Button.EventType.CLICK, () => {
            let level: number = GM.player.coreInfo.coreSkin[this.curSkinId] ? GM.player.coreInfo.coreSkin[this.curSkinId] : 1;
            let coreSkinRow: excel.ICore_CoreSkinLevelRow = excel.Core_CoreSkinLevel[this.curSkinId + level];
            coreSkillName.string = coreSkinRow.SkillName;
            coreSkillIntroduct.string = coreSkinRow.SkillDesc;
            tipButton.active = true;
        })
    }
    //设置核心材料详情图片
    InitCoreIconButton(): void {
        let iconButton: Node = this.node.getChildByPath("offBtn/icon");
        iconButton.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIGreatItemDetail, {
                itemId: excel.Core_CoreSkinLevel[this.curSkinId].Cost[0][0],
            } as UIGreatItemDetailUIarg);
        })
    }
    //设置皮肤选择监听触摸停止回调
    InitSkinShowMoveEnd(): void {
        let scrollveiw: ScrollView = this.skinNode.getChildByName("imageScrollView").getComponent(ScrollView);
        scrollveiw.node.on(NodeEventType.TOUCH_START, (event: EventTouch) => {
            this.scrviewLastPos = event.getLocationX();
        })
        scrollveiw.node.on(NodeEventType.TOUCH_END, (event: EventTouch) => {
            //当前位置
            let posX: number = event.getLocationX();;
            let interval: number = Math.abs(this.scrviewLastPos - posX);
            if (interval > 5) {
                //滑动特定距离
                if (this.scrviewLastPos < posX) {
                    //左移
                    this.UpdateCurIndex(this.curSkinIndex - 1)
                }
                if (this.scrviewLastPos > posX) {
                    //右移
                    this.UpdateCurIndex(this.curSkinIndex + 1)
                }
                return;
            }
            //恢复到初始
            this.UpdateCurIndex(this.curSkinIndex);
        })
        scrollveiw.node.on(NodeEventType.TOUCH_CANCEL, (event: EventTouch) => {
            let posX: number = event.getLocationX();;
            let interval: number = Math.abs(this.scrviewLastPos - posX);
            if (interval > 5) {
                //滑动特定距离
                if (this.scrviewLastPos < posX) {
                    //左移
                    this.UpdateCurIndex(this.curSkinIndex - 1)
                }
                if (this.scrviewLastPos > posX) {
                    //右移
                    this.UpdateCurIndex(this.curSkinIndex + 1)
                }
                return;
            }
            //恢复到初始
            this.UpdateCurIndex(this.curSkinIndex);
        }, this);
    }
    //初始化皮肤展示和皮肤选择
    InitSkinShowAndSkinSelect(): void {
        let value = Object.values(excel.Core_CoreSkin);
        let value2 = Object.keys(GM.player.coreInfo.coreSkin);
        //选择节点位置
        let pos: number = 0;
        for (let i = 0; i < value2.length; ++i) {
            let selectId: number = Number(value2[i]);
            if (selectId == 0 || selectId == 101) {
                //无效值
                continue;
            }
            //皮肤icon节点
            let showTempNode: Node = this.skinShowSet.children[pos];
            if (!showTempNode) {
                showTempNode = instantiate(this.skinShowChildNode);
                showTempNode.setParent(this.skinShowSet);
            }
            //皮肤选择节点
            let selectTempNode = this.skinSelectSet.children[pos];
            if (!selectTempNode) {
                selectTempNode = instantiate(this.skinSelectChildNode);
                selectTempNode.setParent(this.skinSelectSet);
            }

            this.InitSkinRed(selectTempNode, selectId);

            //保存选择器节点
            this.nodeIndex[selectId] = pos;
            this.InitSkinSelectNode(selectTempNode, excel.Core_CoreSkin[value2[i]]);
            this.CalculatePosition(pos, showTempNode, selectId, selectTempNode);
            ++pos;
        }
        for (let j = 0; j < value.length; ++j) {
            let selectId: number = value[j].ID;
            if (GM.player.coreInfo.coreSkin[selectId] || selectId == 101) {
                //已经创建或者无效值
                continue
            }
            let coreRow: excel.ICore_CoreSkinRow = value[j];
            let lockId: number = excel.Core_CoreSkinLevel[coreRow.ID + 1].Cost[0][0];

            if (!coreRow.DefaultShow && !GM.player.bagMap[lockId]) {
                //默认不显示
                continue;
            }
            //皮肤icon节点
            let showTempNode: Node = this.skinShowSet.children[pos];
            if (!showTempNode) {
                showTempNode = instantiate(this.skinShowChildNode);
                showTempNode.setParent(this.skinShowSet);
            }
            //皮肤选择节点
            let selectTempNode = this.skinSelectSet.children[pos];
            if (!selectTempNode) {
                selectTempNode = instantiate(this.skinSelectChildNode);
                selectTempNode.setParent(this.skinSelectSet);
            }

            this.InitSkinRed(selectTempNode, selectId);

            //保存选择器节点
            this.nodeIndex[selectId] = pos;
            this.InitSkinSelectNode(selectTempNode, value[j]);
            this.CalculatePosition(pos, showTempNode, selectId, selectTempNode);
            ++pos;
        }
        //设置初始索引
        this.UpdateCurIndex(0);
    }
    //初始化节点红点数据
    InitSkinRed(skinNode: Node, skinId: number): void {
        let redNode: Node = skinNode.getChildByName('red');
        redNode.getComponent(CoreSkinSignalRed).id = skinId;
        redNode.getComponent(CoreSkinSignalRed).start();
    }
    //初始化皮肤选择器节点
    InitSkinSelectNode(tempNode: Node, coreSkinRow: excel.ICore_CoreSkinRow): void {
        this.SetSKinSelectButton(tempNode, coreSkinRow.ID);
        let level: number = 0;
        if (GM.player.coreInfo) {
            level = GM.player.coreInfo.coreSkin[coreSkinRow.ID] ? GM.player.coreInfo.coreSkin[coreSkinRow.ID] : 0;
        }
        let star = level;
        let limitNode = tempNode.getChildByName("limit");//遮罩节点
        if (star) {
            limitNode.active = false;
            //皮肤存在
            this.SetStar(tempNode, star);
            return;
        }
        //皮肤不存在
        limitNode.active = true;
        this.SetStar(tempNode, 0);

    }
    /*设置皮肤选择器点击事件*/
    SetSKinSelectButton(tempNode: Node, selectId: number): void {
        tempNode.on(Button.EventType.CLICK, () => {
            let index: number = this.nodeIndex[selectId];
            if (index == this.curSkinIndex) {
                return;
            }
            this.UpdateCurIndex(index);
        })
    }
    //设置星级
    SetStar(tempNode: Node, starCount: number): void {
        let starSet: Node = tempNode.getChildByName("starGroup");
        if (starCount == 0) {
            starSet.active = false;
        }
        starSet.active = true;
        for (let i = 1; i <= 5; ++i) {
            let star = starSet.getChildByName("star" + i.toString());
            if (i <= starCount) {
                star.getChildByName("on").active = true;
                continue;
            }
            star.getChildByName("on").active = false;
        }
    }
    /*设置当前被选择的选择器 */
    SetCurSeletor(nextSelectorId: number) {
        if (this.curSkinId >= 0) {
            let lastTempNode = this.nodeSet[this.nodeIndex[this.curSkinId]].node;
            lastTempNode.getChildByName("selected").active = false;
        }
        let curTempNode = this.nodeSet[this.nodeIndex[nextSelectorId]].node;
        curTempNode.getChildByName("selected").active = true;
        this.curSkinId = nextSelectorId;
    }
    //保存节点位置和选择器节点
    CalculatePosition(index: number, posNode: Node, selectId: number, tempNode: Node): void {
        //图片中心侧边距离
        let iconSide = this.iconWidth / 2;
        //页面中心侧边距离
        let pageSide = (this.pageWidth - this.iconWidth) / 2;
        //起始对齐偏移量，后面的在此基础进行偏移
        if (index == 0) {
            let posX: number = this.skinShowSet.getPosition().x;
            //压入正数，方便后面计算接近值，数组即是增序
            this.posSet.push(-posX)
            this.posIndex[-posX] = index;
            this.nodeSet[index] = { posX: posX, posNode: posNode, nodeId: selectId, node: tempNode };
            return;
        }
        let posX: number = this.nodeSet[index - 1].posX + -1 * (iconSide + pageSide/*左边长度*/ + iconSide + (this.iconInterval - pageSide)/*右边长度*/);
        this.posSet.push(-posX)
        this.posIndex[-posX] = index;
        this.nodeSet[index] = { posX: posX, posNode: posNode, nodeId: selectId, node: tempNode };
    }
    //判断当前content位置，进行图片的大小变换
    protected update(dt: number): void {
        if (this.alreadyInit) {
            let posX = this.skinShowSet.getPosition().x;
            let num: number = this.FindCloseIndex(-posX);
            let nodePosX: number = this.nodeSet[num].posX;
            if (this.lastPosX == posX) {
                return;
            }
            //防止重复进入
            this.lastPosX = posX;
            let iconNode: Node = this.nodeSet[num].posNode;
            let approximate: number = Math.abs(nodePosX - posX)
            //根据近似值的大小改变节点的scale
            if (approximate <= 100) {
                //近似值已经取绝对值了
                // let scale: number = (200 - approximate) / 100;
                let scale: number = 1 - (approximate / 100.0) * 0.5
                iconNode.scale = new math.Vec3(scale, scale, 1)
                return;
            }
            // iconNode.scale = new math.Vec3(1, 1, 1)
            iconNode.scale = new math.Vec3(0.5, 0.5, 1)
        }
    }
    //通过数组的二分查找，快速找到最接近的节点的索引
    FindCloseIndex(curPosX: number): number {
        let left: number = 0;
        let right = this.posSet.length - 1;
        let closeNumber = this.posSet[0];
        let diff = Math.abs(this.posSet[0] - curPosX)
        while (left <= right) {
            let mid: number = Math.floor((left + right) / 2);
            let midDiff: number = Math.abs(this.posSet[mid] - curPosX)
            if (this.posSet[mid] == curPosX) {
                return this.posIndex[this.posSet[mid]];
            }
            if (midDiff < diff) {
                //这个值比存的值更接近
                closeNumber = this.posSet[mid];
                diff = midDiff;
            }
            if (this.posSet[mid] > curPosX) {
                --right;
            }
            else {
                ++left;
            }
        }
        //此时用户刚好在滑动，此时值是近似值
        return this.posIndex[closeNumber];
    }
    //更新索引并更新图片
    UpdateCurIndex(nextindex: number, slide: boolean = true): void {
        let update: boolean = true;
        let maxIndex = this.nodeSet.length - 1;
        do {
            //更新箭头按钮状态
            if (nextindex <= 0) {
                //左滑和箭头同时时可能进入两次，所以要小于
                //隐藏左箭头
                this.leftArrow.active = false;
            }
            else {
                //展示按钮
                this.leftArrow.active = true;
            }
            if (nextindex >= maxIndex) {
                //隐藏右箭头
                this.rightArrow.active = false;
            }
            else {
                this.rightArrow.active = true;;
            }
            if (nextindex)
                if (nextindex > maxIndex) {
                    update = false;
                    break;
                }
            if (nextindex < 0) {
                update = false;
                break;
            }
            if (this.curSkinIndex == nextindex) {
                //去更新位置
                update = false;
                break;
            }
        } while (0)
        if (update) {
            let posX = this.nodeSet[nextindex].posX;
            let position = this.skinShowSet.getPosition();
            if (slide) {
                //需要滑动
                tween(this.skinShowSet)
                    .to(0.2, {
                        position: new Vec3(posX, position.y, position.z),                   // 位置缓动
                    }
                    )
                    .start();
            }
            else {
                //无需滑动
                this.skinShowSet.setPosition(new Vec3(posX, position.y, position.z));
            }
            this.curSkinIndex = nextindex;
            let nextId: number = this.nodeSet[nextindex].nodeId;
            //先更新选择器再更新Id
            this.SetCurSeletor(nextId);
            this.curSkinId = nextId;
            //更新介绍
            this.SetIntorduct();
            return;
        }
        //恢复到特定位置
        let posX = this.nodeSet[this.curSkinIndex].posX;
        let position = this.skinShowSet.getPosition();
        if (this.rightArrow.active && this.leftArrow.active) {
            //不在边缘则恢复位置
            this.skinShowSet.setPosition(new Vec3(posX, position.y, position.z));
        }
        // this.curSkinIndex = this.curSkinIndex;
        return;
    }
}


