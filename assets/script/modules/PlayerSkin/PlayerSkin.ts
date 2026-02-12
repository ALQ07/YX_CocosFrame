import { _decorator, Button, color, Component, EventTouch, instantiate, Label, math, Node, NodeEventType, ScrollView, Tween, tween, Vec2, Vec3 } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import { UIGreatItemDetailUIarg } from '../Common/Item/UIGreatItemDetail';
import { SuccessPageIndex, UIGreatItemRiseSuccessUIarg } from '../Common/Item/UIGreatItemRiseSuccess';
import { UIPlayerSkinUpUIArg } from './PlayerSkinUp';
import { PlayerSkinSaveActive } from './PlayerSkinSaveActive';
import { PlayerSkinSignalRed } from './PlayerSkinSignalRed';
const { ccclass, property } = _decorator;
interface skinAttr {
    posX: number,
    posNode: Node,
    nodeId: number,
    node: Node
};
@ccclass('PlayerSkin')
export class PlayerSkin extends Component {
    //数据
    @property({ tooltip: "设置图片左边的宽度" })
    private leftIconWidth: number = 0;
    @property({ tooltip: "设置图片右边的宽度" })
    private rightIconWidth: number = 0;
    @property({ tooltip: "设置页面的宽度" })
    private pageWidth: number = 0;
    @property({ tooltip: "设置图片左边的宽度,页面宽度的一半减去左边占的宽度" })
    private leftInterval: number = 0;
    @property({ tooltip: "设置图片右边的宽度" })
    private rightInterval: number = 0;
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
    private isTouch = false;
    private touchAct: Tween<Node>[][] = [];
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
        let attrGroup1: Node = this.skinNode.getChildByPath("attrGroup");
        this.attrname1 = attrGroup1.getChildByName("name").getComponent(Label);
        this.attrvalue1 = attrGroup1.getChildByName("num").getComponent(Label);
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
        if (GM.player.characterSkin) {
            level = GM.player.characterSkin.skin[this.curSkinId] ? GM.player.characterSkin.skin[this.curSkinId] : 0;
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
        let name: string = excel.Skin_Skin[this.curSkinId].SkinName;
        this.skinName.string = name;
    }
    //初始化属性
    InitAttr(level: number): void {
        let playerSkinRow: excel.ISkin_SkinLevelRow = excel.Skin_SkinLevel[this.curSkinId + level];
        this.attrname1.string = excel.Attr_Attr[playerSkinRow.BaseAttr[0][0]].name;
        this.attrvalue1.string = this.attrString.replace("%d", playerSkinRow.BaseAttr[0][1].toString());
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
            let curindex: number = GM.player.characterSkin.skillId;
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
        if (excel.Skin_SkinLevel[this.curSkinId + level + 1]) {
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
        let skinRow: excel.ISkin_SkinLevelRow = excel.Skin_SkinLevel[this.curSkinId];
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
            let skinRow: excel.ISkin_SkinLevelRow = excel.Skin_SkinLevel[this.curSkinId];
            let itemId: number = skinRow.Cost[0][0];
            let havematerial: number = GM.player.bagMap[itemId] ? GM.player.bagMap[itemId].itemNum : 0;
            let costCount: number = skinRow.Cost[0][1];
            if (havematerial < costCount) {
                Utils.ShowTip(excel.Message_mes[100001].message_zh_CN);
                return;
            }
            GM.Network.SendMsg(11705, {
                function: 2,
                id: this.curSkinId,
                op1: 0
            }, (proto, data: any) => {
                if (data.code == 0) {
                    //激活成功
                    PlayerSkinSaveActive.SaveState(this.curSkinId);

                    GM.UIMgr.Open(UIEnum.UIGreatItemRiseSucess, {
                        itemId: this.curSkinId,
                        lastChangeId: null,
                        curChangeId: this.curSkinId + 1,
                        pageIndex: SuccessPageIndex.playerSkin,
                    } as UIGreatItemRiseSuccessUIarg)
                    this.SetIntorduct();
                    //更新选择器星级
                    let index = this.nodeIndex[this.curSkinId];
                    let node: Node = this.nodeSet[index].node;
                    this.InitSkinSelectNode(node, excel.Skin_Skin[this.curSkinId]);
                }
            }, this)

        }
        )
        //穿戴按钮
        let wearBtn: Node = this.onBtn.getChildByName("btn_equip");
        wearBtn.on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(11705, {
                function: 2,
                id: this.curSkinId,
                op1: -1,
                op2: this.whetherWear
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
            GM.UIMgr.Open(UIEnum.UIPlayerSkinCoatTip, {
                skinId: this.curSkinId,
                callBack: () => {
                    this.SetIntorduct();
                    //更新选择器星级
                    let index = this.nodeIndex[this.curSkinId];
                    let node: Node = this.nodeSet[index].node;
                    this.SetStar(node, GM.player.characterSkin.skin[this.curSkinId] ? GM.player.characterSkin.skin[this.curSkinId] : 0)
                }
            } as UIPlayerSkinUpUIArg);
            //      }
            // }, this)
        })
    }
    //穿戴后选择器的改变
    SetSelectorWear(): void {
        let wearId: number = 0;
        if (GM.player.characterSkin) {
            wearId = GM.player.characterSkin.dressId ? GM.player.characterSkin.dressId : -1;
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
        this.InitSwitchButton();
    }
    //切换人物展示按钮
    InitSwitchButton(): void {
        let switchBtn: Node = this.node.getChildByPath("btn_switch");

        switchBtn.on(NodeEventType.TOUCH_START, (event: any) => {
            this.isTouch = true;
            this.GetAction(this.curSkinIndex, 0).start();
            this.GetAction(this.curSkinIndex, 1).start();
            this.GetAction(this.curSkinIndex, 2).start();
        })
        switchBtn.on(NodeEventType.TOUCH_END, this.ClickEnd, this)
        switchBtn.on(NodeEventType.TOUCH_CANCEL, this.ClickEnd, this);
    }
    //获取动作
    GetAction(index: number, actionIndex: number): Tween<Node> {
        if (!this.touchAct[index]) {
            let viewContent: Node = this.skinShowSet.children[index];
            let genderPicture1: Node = viewContent.getChildByPath("image1");
            let genderPicture2: Node = viewContent.getChildByPath("image2");
            let pos: Vec3 = viewContent.getPosition();
            let picture1Pos: Vec3 = genderPicture1.getPosition();
            let picture2Pos: Vec3 = genderPicture2.getPosition();
            let initialPos: Vec3 = new Vec3(pos);
            pos.x -= picture2Pos.x - picture1Pos.x;
            let endPos: Vec3 = new Vec3(pos);
            this.touchAct[index] = [];
            //动作不存在
            this.touchAct[index][0] = tween(viewContent).
                to(0.3,
                    { position: endPos }, { easing: 'sineInOut' }

                )
            this.touchAct[index][1] = tween(genderPicture1).
                to(0.3,
                    { scale: new Vec3(0, 0, 1) }, { easing: 'quadInOut' }
                )
            this.touchAct[index][2] = tween(genderPicture2).
                to(0.3,
                    { scale: new Vec3(1, 1, 1) }, { easing: 'quadInOut' }
                )
            //松开时触发的三种动作
            this.touchAct[index][3] = tween(viewContent).
                to(0.3,
                    { position: initialPos }, { easing: 'sineInOut' }

                )
            this.touchAct[index][4] = tween(genderPicture1).
                to(0.3,
                    { scale: new Vec3(1, 1, 1) }, { easing: 'quadInOut' }
                )
            this.touchAct[index][5] = tween(genderPicture2).
                to(0.3,
                    { scale: new Vec3(0, 0, 1) }, { easing: 'quadInOut' }
                )
        }
        return this.touchAct[index][actionIndex];
    }
    //取消点击
    ClickEnd(): void {
        if (this.isTouch) {
            this.GetAction(this.curSkinIndex, 0).stop();
            this.GetAction(this.curSkinIndex, 1).stop();
            this.GetAction(this.curSkinIndex, 2).stop();
            this.GetAction(this.curSkinIndex, 3).start();
            this.GetAction(this.curSkinIndex, 4).start();
            this.GetAction(this.curSkinIndex, 5).start();
            this.isTouch = false;
        }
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
            let level: number = GM.player.characterSkin.skin[this.curSkinId] ? GM.player.characterSkin.skin[this.curSkinId] : 1;
            let coreSkinRow: excel.ISkin_SkinLevelRow = excel.Skin_SkinLevel[this.curSkinId + level];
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
                itemId: excel.Skin_SkinLevel[this.curSkinId].Cost[0][0],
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
        let value = Object.values(excel.Skin_Skin);
        let value2 = Object.keys(GM.player.characterSkin.skin);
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
            this.InitSkinSelectNode(selectTempNode, excel.Skin_Skin[value2[i]]);
            this.CalculatePosition(pos, showTempNode, selectId, selectTempNode);
            ++pos;
        }
        for (let j = 0; j < value.length; ++j) {
            let selectId: number = value[j].ID;
            if (GM.player.characterSkin.skin[selectId] || selectId == 101) {
                //已经创建或者无效值
                continue
            }
            let skinRow: excel.ISkin_SkinRow = value[j];
            let lockId: number = excel.Skin_SkinLevel[skinRow.ID + 1].Cost[0][0];

            if (!skinRow.DefaultShow && !GM.player.bagMap[lockId]) {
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
        redNode.getComponent(PlayerSkinSignalRed).id = skinId;
        redNode.getComponent(PlayerSkinSignalRed).start();
    }
    //初始化皮肤选择器节点
    InitSkinSelectNode(tempNode: Node, coreSkinRow: excel.ISkin_SkinRow): void {
        this.SetSKinSelectButton(tempNode, coreSkinRow.ID);
        let level: number = 0;
        if (GM.player.characterSkin) {
            level = GM.player.characterSkin.skin[coreSkinRow.ID] ? GM.player.characterSkin.skin[coreSkinRow.ID] : 0;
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
        if (index == 0) {
            let posX: number = this.skinShowSet.getPosition().x;
            //压入正数，方便后面计算接近值，数组即是增序
            this.posSet.push(-posX)
            this.posIndex[-posX] = index;
            this.nodeSet[index] = { posX: posX, posNode: posNode, nodeId: selectId, node: tempNode };
            return;
        }
        let posX: number = this.nodeSet[index - 1].posX + -1 * (this.leftIconWidth + this.leftInterval/*左边长度*/ + this.rightIconWidth/*右边长度*/ + this.iconInterval - this.leftInterval/*左边预留长度*/);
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
                let scale: number = 1 - (approximate / 100.0) * 0.5
                iconNode.scale = new math.Vec3(scale, scale, 1)
                return;
            }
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


