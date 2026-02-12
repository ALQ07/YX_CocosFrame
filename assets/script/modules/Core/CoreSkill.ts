import { _decorator, Button, Component, instantiate, Label, Node, ScrollView } from 'cc';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UIRuleUIArg } from '../agreement/UIRule';
import { CoreSignalRed } from './CoreSignalRed';
import { CoreSaveActive } from './CoreSaveActive';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;
interface HoleSkillNode {
    //技能节点
    icon: Node;
    text: Node;
    have: Node[];
    allhave: Node;
    no: Node;
}
//保存没有装备的普通技能
interface SkillNormalState {
    normalNode: Node
    skinId: number;
    skinlevelId: number;
}
//已经装备了的普通技能
interface SkillNodeState {
    lightNode: Node;
    node: Node;
    skillNormalState: SkillNormalState;
}
@ccclass('CoreSkill')
export class CoreSkill extends Component {
    private limitLv1: number;
    private limitLv2: number;
    private playerLv: number;
    private curHoleCount: number;//一个孔位有几个槽位
    private alreadyEquipSkin: Map<number, number>;
    private curIndex: number = 1;//当前配置
    private holeSelectIndex: number = -1;//孔位选择
    private curEquipSkillShowNode: Map<number, SkillNodeState>;//孔位装备技能的节点SkillNodeState[][] = []
    private curEquipSKillShowLightGroup: Node[] = [];//孔位装备节点的灯父节点
    private curHaveSkillShowNode: Node[][] = [];//已经存在技能装备的节点,方便分段插入
    private haveSkillShowNodeIndex: Map<number, Node>;//已经存在技能的节点,方便索引查找
    //private holeSkillShowNode:Map<number,Node>;//已经装备的技能节点，方便在幻形界面升级

    private holelessContent: Node;
    private holeSkillNode: Map<number, HoleSkillNode>;//技能展示节点HoleSkillNode>[][] = []
    private holeSkillCount: number[] = [0, 0, 0];
    private holeContent: Node;
    private skillInfoSet: Node;
    private holeSkillChild: Node;
    private skillnormalChild: Node;
    private holeView: Node;
    private selectView: Node;
    private iconSelect: Node[] = [];
    private iconSKill: Node[] = [];
    private normalViewBtn: Node;//点击返回到普通技能展示
    //private iconHoleSet: Node[] = [];//
    private iconHole: Map<number, Node>;//每个节点的槽位
    private configurationNode: Node[] = [];//配置节点
    InitNode(): void {
        this.holelessContent = this.node.getChildByPath("skillDesc/view/content1");
        this.holeContent = this.node.getChildByPath("skillDesc/view/content2");
        this.skillInfoSet = this.node.getChildByPath("skillList/view/content");
        this.normalViewBtn = this.node;
        this.holeSkillChild = instantiate(this.skillInfoSet.children[0]);
        this.skillnormalChild = instantiate(this.skillInfoSet.children[1]);
        this.skillInfoSet.removeAllChildren();
        this.holeView = this.node.getChildByPath("skillDesc");
        this.selectView = this.node.getChildByPath("skillList");
    }
    InitValue(): void {
        this.limitLv1 = excel.Constant_constant[35].Value1;
        this.limitLv2 = excel.Constant_constant[28].Value1;
        this.playerLv = GM.player.playerInfo.level;
        this.curIndex = GM.player.coreInfo.coreSkill[0] - 1;
        this.haveSkillShowNodeIndex = new Map<number, Node>();
        this.curEquipSkillShowNode = new Map<number, SkillNodeState>();
        this.holeSkillNode = new Map<number, HoleSkillNode>();
        this.iconHole = new Map<number, Node>();
        if (this.playerLv < this.limitLv1) {
            this.InitHoleless();
            this.curHoleCount = 1;
        }
        else if (this.playerLv < this.limitLv2) {
            this.curHoleCount = 2;
            this.InitHole();
        }
        else {
            this.curHoleCount = 3;
            this.InitHole();
        }
    }
    Init(alreadyEquipSkin: Map<number, number>) {
        this.InitNode();
        this.InitValue();
        this.InitIntroductButton();
        this.InitHoleSKillShowNode();
        this.InitIconHole();
        this.InitSelectNode();
        this.RetNormalView();
        this.alreadyEquipSkin = alreadyEquipSkin;
        this.InitSkillInfo()
        this.SetHoleSkillNode();
        this.ListenSkillChange();

    }
    //监听装备，卸载技能
    ListenSkillChange(): void {
        GM.EventMgr.Listen(["player.coreInfo.coreSkill.*"], (proto, data: any) => {
            let index: number = Number(data.key);
            if (index == 0) {
                //改变配置
                return;
            }
            if (data.mapDel == true) {
                //删除卸下或者顺位
                this.DischargeSkill(index);
                return;
            }
            //装备或者顺位
            let newSkinid: number = data.new;
            this.equipSkill(index, newSkinid);
        }, this)
        GM.EventMgr.Listen(["player.coreInfo.coreSkin.*"], (proto, data: any) => {
            //打开幻技界面后激活幻形
            let level: number = data.new;
            let skinId: number = Number(data.key)
            let skinLevelId: number = skinId + level;
            if (skinId == 0 || skinId == 101) {
                return;
            }
            if (level == 1) {
                //激活新幻形
                let curAttr: number = excel.Core_CoreSkinLevel[skinLevelId].SkillType;
                //默认没装备时的排序
                let skillNode = instantiate(this.skillnormalChild);
                this.haveSkillShowNodeIndex.set(skinId, skillNode);
                if (!this.curHaveSkillShowNode[curAttr]) {
                    //没有内层数组时
                    this.curHaveSkillShowNode[curAttr] = [];
                }
                this.curHaveSkillShowNode[curAttr].push(skillNode);
                this.InitNormalSkillNode(skillNode, skinId, skinLevelId);

                //重新插入到显示节点
                //获取子节点位置
                let pos = 0;
                for (let i = 1; i <= curAttr; ++i) {
                    pos += this.curHaveSkillShowNode[i] ? this.curHaveSkillShowNode[i].length : 0;
                }
                let index: number = 3 + pos;
                this.skillInfoSet.insertChild(skillNode, index);
                return;
            }
            //在幻形节点升级幻形
            let skillNode: Node = this.haveSkillShowNodeIndex.get(skinId);
            //更新节点文字
            this.InitNormalSkillNodeText(skillNode, skinLevelId);
            let index: number = this.alreadyEquipSkin.get(skinId);
            if (index) {
                index = index % 100;
                let j: number = index % 10;
                let i: number = (index - j) / 10;
                //已经装备,更新数据
                this.UpdateHoleSkillNode(i - 1, j - 1, {
                    skinId: skinId,
                    skinlevelId: skinLevelId,
                    normalNode: skillNode
                });
            }
        }, this)
    }
    //卸下幻技
    DischargeSkill(index: number): void {
        let indexs: number[] = this.GetSkillState(index);
        this.UpdateHoleSkillNode(indexs[1] - 1, indexs[2] - 1, null);
    }
    //装备幻技
    equipSkill(index: number, skinId: number): void {
        let indexs: number[] = this.GetSkillState(index);
        this.UpdateHoleSkillNode(indexs[1] - 1, indexs[2] - 1, {
            skinId: skinId,
            skinlevelId: GM.player.coreInfo.coreSkin[skinId] + skinId,
            normalNode: this.haveSkillShowNodeIndex.get(skinId)
        });
    }
    //点击返回到普通展示
    RetNormalView(): void {
        this.normalViewBtn.on(Button.EventType.CLICK, () => {
            if (this.holeSelectIndex == -1) {
                return;
            }
            //隐藏孔位选择
            this.iconSelect[this.holeSelectIndex].active = false;
            this.holeSelectIndex = -1;
            this.holeView.active = true;
            this.selectView.active = false;
        })
    }
    /**保存图片孔位的孔节点 */
    InitIconHole(): void {
        for (let i = 0; i < 3; ++i) {
            //保存每个图片的选择节点
            this.SetCurHoleConfigurationButton(i);
            for (let j = 0; j < 3; ++j) {
                //显示几个洞
                let holeNode = this.node.getChildByPath("btn_skill" + (i + 1).toString() + "/stateGroup/off" + (j + 1).toString())
                if (this.playerLv >= this.limitLv1 && this.playerLv < this.limitLv2 && (j == 0 || j == 1)) {
                    //显示两个洞
                    holeNode.active = true;
                }
                if (this.playerLv >= this.limitLv2) {
                    //显示三个洞
                    holeNode.active = true;
                }
                //每个图片的洞
                this.iconHole.set(i * 10 + j, holeNode.getChildByName("on"));
            }
        }
    }
    /**设置配置选择 */
    InitSelectNode() {
        for (let i = 0; i < 3; ++i) {
            let selectButton: Node = this.node.getChildByPath("btn_plan" + (i + 1).toString())
            this.configurationNode[i] = selectButton.getChildByPath("selected");
            selectButton.on(Button.EventType.CLICK, () => {
                if (this.curIndex == i) {
                    return;
                }
                GM.Network.SendMsg(11705, {
                    function: 1,
                    op1: i + 1,
                }, (proto, data: any) => {
                    this.curIndex = i;
                    this.SetHoleSkillNode();
                    for (let i = 0; i < 3; ++i) {
                        if (this.curIndex == i) {
                            this.configurationNode[i].active = true;
                            continue;
                        }
                        this.configurationNode[i].active = false;
                    }
                }, this)

            })
        }
        //展示默认保存的配置
        this.configurationNode[this.curIndex].active = true;
    }
    //设置当前孔洞位置选择按钮
    SetCurHoleConfigurationButton(index: number): void {
        let iconButton: Node = this.node.getChildByPath("btn_skill" + (index + 1).toString())
        this.iconSelect[index] = iconButton.getChildByPath("selected")
        iconButton.on(Button.EventType.CLICK, () => {
            if (this.holeSelectIndex == index) {
                return;
            }
            this.holeSelectIndex = index;
            for (let i = 0; i < 3; ++i) {
                if (this.holeSelectIndex == i) {
                    //  this.curEquipSkillShowNode.get(i * 10).node.active = true;
                    this.iconSelect[i].active = true;
                    this.iconSKill[i].active = true;
                    continue;
                }
                // this.curEquipSkillShowNode.get(i * 10).node.active = false;
                this.iconSelect[i].active = false;
                this.iconSKill[i].active = false;
            }
            this.holeView.active = false;
            this.selectView.active = true;
        })
    }
    // /**获取技能在第几个坑位的第几个槽位 */
    GetSkillState(index: number): number[] {
        let selectIndex: number = (index - (index % 100)) / 100;
        let curindex: number = index % 100;
        let holeId: number = (curindex - curindex % 10) / 10;
        curindex = curindex % 10;
        return [selectIndex, holeId, curindex]
    }
    //判断孔位插入位置
    GetNextInsertHole(skillType: number): number {
        let i: number = 0;
        for (; i < this.curHoleCount; ++i) {
            if (this.curEquipSkillShowNode.get(this.holeSelectIndex * 10 + i).skillNormalState == null) {
                return i;
            }
        }
        //没有孔位进行插入，替换操作
        let haveSkillType: number = excel.Core_CoreSkinLevel[this.curEquipSkillShowNode.get(this.holeSelectIndex * 10 + this.curHoleCount - 1).skillNormalState.skinId].SkillType;
        if (haveSkillType == skillType) {
            //替换最后一个
            return this.curHoleCount - 1;
        }
        //替换全部
        return 0;

    }
    /**初始化技能装备情况 */
    InitSkillInfo(): void {
        let values = Object.entries(GM.player.coreInfo.coreSkin)
        for (let [key, value] of values) {
            let skinId: number = Number(key);
            if (skinId == 0 || skinId == 101) {
                continue;
            }
            let skinLevelId: number = skinId + value;
            let curAttr: number = excel.Core_CoreSkinLevel[skinLevelId].SkillType;
            //默认没装备时的排序
            let skillNode = instantiate(this.skillnormalChild);
            this.haveSkillShowNodeIndex.set(skinId, skillNode);
            if (!this.curHaveSkillShowNode[curAttr]) {
                //没有内层数组时
                this.curHaveSkillShowNode[curAttr] = [];
            }
            this.curHaveSkillShowNode[curAttr].push(skillNode);
            this.InitNormalSkillNode(skillNode, skinId, skinLevelId);
        }
        this.AddSkillNodetoView();
    }
    /**初始化初始普通节点 */
    InitNormalSkillNode(normalSkillNode: Node, skinId: number, skinLevelId: number): void {
        let newNode: Node = normalSkillNode.getChildByName('new')
        newNode.getComponent(CoreSignalRed).id = skinId;
        // newNode.getComponent(CoreSignalRed).start();
        // this.newNode.push(redNode);
        // redNode.active = true;
        this.InitNormalSkillNodeText(normalSkillNode, skinLevelId);
        this.InitNoramlSkillNodeButton(normalSkillNode, skinId);
    }
    /**初始化普通节点的文字 */
    InitNormalSkillNodeText(normalSkillNode: Node, skinLevelId: number): void {
        let text: Label = normalSkillNode.getChildByName("text").getComponent(Label);
        text.string = excel.Core_CoreSkinLevel[skinLevelId].SkillDesc;
    }
    /**初始化普通节点的按钮 */
    InitNoramlSkillNodeButton(normalSkillNode: Node, skinId: number) {
        let equipBtn: Node = normalSkillNode.getChildByName("btn_equip");
        let coreRow: excel.ICore_CoreSkinLevelRow = excel.Core_CoreSkinLevel[skinId];
        equipBtn.on(Button.EventType.CLICK, () => {
            let holeIndex: number = this.GetNextInsertHole(coreRow.SkillType);
            // if (holeIndex == -1) {
            //     holeIndex = 0;
            //     //直接替换
            // }
            GM.Network.SendMsg(11705, {
                function: 1,
                id: skinId,
                op1: (this.curIndex + 1) * 100 + (this.holeSelectIndex + 1) * 10 + (holeIndex + 1),
                op2: 1
            }, (proto, data: any) => {
                if (data.code == 0) {
                    // if (CoreSaveActive.HaveState()) {
                    //     //查看时将所有新获得提示的删掉
                    CoreSaveActive.RemoveTip();
                    // }
                }
            }, this)
        })
    }
    /**根据属性进行插入父节点 */
    AddSkillNodetoView(): void {
        //类型从1开始
        for (let i = 1; i < this.curHaveSkillShowNode.length; ++i) {
            if (!this.curHaveSkillShowNode[i]) {
                continue;
            }
            for (let j = 0; j < this.curHaveSkillShowNode[i].length; ++j) {
                this.skillInfoSet.addChild(this.curHaveSkillShowNode[i][j]);
            }
        }
    }
    /**初始化介绍按钮 */
    InitIntroductButton(): void {
        let introductBtn: Node = this.node.getChildByPath("btn_rule");
        if (this.playerLv < this.limitLv1) {
            introductBtn.active = false;
        }
        introductBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIRule, {
                text: excel.Message_mes[130001].message_zh_CN,
                title: excel.Message_mes[120001].message_zh_CN
            } as UIRuleUIArg)
        })
    }
    /**初始化技能槽位的技能节点 */
    InitHoleSKillShowNode(): void {
        for (let i = 0; i < 3; ++i) {
            let holeSkillNode: Node = instantiate(this.holeSkillChild);
            this.iconSKill[i] = holeSkillNode;
            if (this.playerLv >= this.limitLv2) {
                //显示第三个灯
                holeSkillNode.getChildByPath("desc1/on/di/stateGroup/off3").active = true;
            }
            this.skillInfoSet.addChild(holeSkillNode);
            this.curEquipSKillShowLightGroup[i] = holeSkillNode.getChildByPath("desc1/on/di");
            holeSkillNode.getChildByPath("desc1/on/num").getComponent(Label).string = (i + 1).toString();
            for (let j = 0; j < this.curHoleCount; ++j) {
                this.curEquipSkillShowNode.set(i * 10 + j, {
                    lightNode: holeSkillNode.getChildByPath("desc1/on/di/stateGroup/off" + (j + 1).toString()),
                    node: holeSkillNode.getChildByPath("desc" + (j + 1).toString()),
                    skillNormalState: null
                })
            }
        }
    }
    /**根据现在槽位设置槽位技能 */
    SetHoleSkillNode(): void {
        for (let i = 0; i < 3; ++i) {
            for (let j = 0; j < this.curHoleCount; ++j) {
                let skinId: number = GM.player.coreInfo.coreSkill[(this.curIndex + 1) * 100 + (i + 1) * 10 + (j + 1)];
                if (skinId) {
                    this.UpdateHoleSkillNode(i, j, {
                        skinId: skinId,
                        skinlevelId: GM.player.coreInfo.coreSkin[skinId] + skinId,
                        normalNode: this.haveSkillShowNodeIndex.get(skinId)
                    });
                    continue;
                }
                //全都没显示就不需要隐藏了
                this.UpdateHoleSkillNode(i, j, null);
            }
            if (this.playerLv < this.limitLv1) {
                //当前等级低于等级显示不了灯
                this.curEquipSKillShowLightGroup[i].active = false;
            }
        }


    }
    /**是否是顺位 切换配置时可能会因为其他洞有而冲突 */
    FindHave(skinId: number): boolean {
        let curIndex = (this.curIndex + 1) * 100;
        for (let holeId = 0; holeId < 3; ++holeId) {
            let curHoleIndex = (holeId + 1) * 10;
            for (let i = 0; i < this.curHoleCount; ++i) {
                if (GM.player.coreInfo.coreSkill[curIndex + curHoleIndex + i + 1] == skinId) {
                    return true;
                }
            }
        }
        return false;
    }
    /**设置装备在几号槽位 */
    UpdateHoleSkillNode(holeIndex: number, index: number, skillNormalState: SkillNormalState): void {
        let tempSkillNodeState: SkillNodeState = this.curEquipSkillShowNode.get(holeIndex * 10 + index);
        if (skillNormalState) {
            let coreLevelRow: excel.ICore_CoreSkinLevelRow = excel.Core_CoreSkinLevel[skillNormalState.skinlevelId];
            if (tempSkillNodeState.skillNormalState) {
                //顺位时将之前装备的技能先显示
                if (!this.FindHave(tempSkillNodeState.skillNormalState.skinId)) {
                    //判断是否被占了，没占普通技能节点就显示
                    let beforeTempSkillRow: excel.ICore_CoreSkinLevelRow = excel.Core_CoreSkinLevel[tempSkillNodeState.skillNormalState.skinlevelId];
                    if (index == 0 && beforeTempSkillRow.SkillType != coreLevelRow.SkillType) {
                        //如果是满了替换其他类型，将同类型的移出去
                        let coreLevelRow: excel.ICore_CoreSkinLevelRow = excel.Core_CoreSkinLevel[tempSkillNodeState.skillNormalState.skinlevelId];
                        this.SameSkillMoveout(coreLevelRow.SkillType);
                    }
                    this.alreadyEquipSkin.delete(tempSkillNodeState.skillNormalState.skinId);
                    tempSkillNodeState.skillNormalState.normalNode.active = true;
                    tempSkillNodeState.skillNormalState = null;
                }
            }
            let tempNode: Node = tempSkillNodeState.node;
            if (index == 0 && !tempSkillNodeState.skillNormalState) {
                //将该类型的节点全部放到一起
                let coreType: number = coreLevelRow.SkillType;
                this.SameSkillMove(tempNode.parent, coreType);
            }
            //装备上
            tempSkillNodeState.skillNormalState = skillNormalState;
            //亮对应的灯
            tempSkillNodeState.lightNode.getChildByName("on").active = true;
            tempNode.active = true;
            let text: string = coreLevelRow.SkillDesc;
            this.InitHoleSkillText(tempNode, text);
            this.InitHoleSkillButton(holeIndex, index, tempNode, tempSkillNodeState.skillNormalState.skinId);
            tempSkillNodeState.skillNormalState.normalNode.active = false;
            //显示了技能就保存
            let allIndex: number = (this.curIndex + 1) * 100 + (holeIndex + 1) * 10 + index + 1;
            this.alreadyEquipSkin.set(GM.player.coreInfo.coreSkill[allIndex], allIndex);
            if (this.playerLv >= this.limitLv1) {
                //当前等级低于等级显示不了孔位的灯
                this.iconHole.get(holeIndex * 10 + index).active = true;
            }
            //更新技能展示
            this.updateAllSkillShow(holeIndex, index, text);
            return;
        }
        //卸下或者顺位
        tempSkillNodeState.lightNode.getChildByName("on").active = false;
        if (tempSkillNodeState.skillNormalState) {
            //将普通的技能节点显示出来
            if (!this.FindHave(tempSkillNodeState.skillNormalState.skinId)) {
                //没有被占就显示（前面的被顺位，后面的再删会出bug)
                this.alreadyEquipSkin.delete(tempSkillNodeState.skillNormalState.skinId);
                tempSkillNodeState.skillNormalState.normalNode.active = true;
            }
            if (index == 0 && tempSkillNodeState.skillNormalState) {
                //将同类型的移出去
                let coreLevelRow: excel.ICore_CoreSkinLevelRow = excel.Core_CoreSkinLevel[tempSkillNodeState.skillNormalState.skinlevelId];
                this.SameSkillMoveout(coreLevelRow.SkillType);
            }
            tempSkillNodeState.skillNormalState = null;
        }
        tempSkillNodeState.node.active = false;
        if (this.playerLv >= this.limitLv1) {
            //当前等级低于等级显示不了槽位的灯
            this.iconHole.get(holeIndex * 10 + index).active = false;
        }
        this.updateAllSkillShow(holeIndex, index, null);
    }
    //初始化槽位节点文字
    InitHoleSkillText(holeSkillNode: Node, text: string): void {
        holeSkillNode.getChildByName("text").getComponent(Label).string = text;
    }
    //初始化槽位节点按钮
    InitHoleSkillButton(hole: number, index: number, holeSkillNode: Node, skinId: number): void {
        let holeSkillBtn: Node = holeSkillNode.getChildByName("btn_down");
        holeSkillBtn.off(Button.EventType.CLICK);
        holeSkillBtn.on(Button.EventType.CLICK, () => {

            GM.Network.SendMsg(11705, {
                function: 1,
                id: skinId,
                op1: (this.curIndex + 1) * 100 + (hole + 1) * 10 + (index + 1),
                op2: 0
            }, (proto, data: any) => {

            }, this)
        })
    }
    /**初始化无洞时的情况 */
    InitHoleless() {
        this.holeView.getComponent(ScrollView).content = this.holelessContent;
        this.holelessContent.active = true;
        for (let i = 0; i < 3; ++i) {
            //保存技能展示页面节点
            let skillNode: Node = this.holelessContent.getChildByPath("obj" + (i + 1).toString());
            this.holeSkillNode.set(i * 10 + 0, {
                icon: skillNode.getChildByPath("have/icon"),
                text: skillNode.getChildByPath("have/desc/text"),
                have: [],//[skillNode.getChildByName("have")],
                allhave: null,
                no: skillNode.getChildByName("no")
            })
        }
    }
    //初始化有洞时的技能显示
    InitHole(): void {
        this.holeView.getComponent(ScrollView).content = this.holeContent;
        this.holeContent.active = true;
        for (let i = 0; i < 3; ++i) {
            //保存技能展示页面节点
            let skillNode: Node = this.holeContent.getChildByPath("obj" + (i + 1).toString());
            for (let j = 0; j < 3; ++j) {
                let descNode: Node = skillNode.getChildByName("desc" + (j + 1).toString());
                this.holeSkillNode.set(i * 10 + j, {
                    icon: skillNode.getChildByPath("icon"),
                    text: descNode.getChildByPath("text"),
                    have: [descNode.getChildByPath("off/on"), skillNode.getChildByPath("icon/stateGroup/off" + (j + 1).toString() + "/on")],
                    allhave: skillNode.getChildByPath("icon/stateGroup"),
                    no: descNode.getChildByName("no")
                });
                if (j == 2) {
                    //第三个槽位锁还是不锁
                    if (this.playerLv >= this.limitLv2) {
                        descNode.getChildByName("lock").active = false;
                        // descNode.getChildByName("text").active = true;
                        skillNode.getChildByPath("icon/stateGroup/off3").active = true;
                    }
                    else {
                        let lockLabel: Label = descNode.getChildByPath("lock/Label").getComponent(Label);
                        lockLabel.string = lockLabel.string.replace("%d", this.limitLv2.toString());
                        lockLabel.string = lockLabel.string.replace("%d", this.playerLv.toString());
                        lockLabel.string = lockLabel.string.replace("%d", this.limitLv2.toString());
                    }
                }
            }
        }
    }
    /**更新技能展示 */
    updateAllSkillShow(hole: number, index: number, text: string): void {
        let holeSkill: HoleSkillNode = this.holeSkillNode.get(hole * 10 + index);
        if (text == null) {
            //卸下技能
            //设置文字
            let wetherHave: boolean = false;
            if (holeSkill.text.active) {
                //曾经装备过，计数
                wetherHave = true;
                holeSkill.text.active = false;
            }
            holeSkill.no.active = true;
            //闭灯
            for (let i = 0; i < holeSkill.have.length; ++i) {
                holeSkill.have[i].active = false;
            }
            //设置图片
            if (wetherHave) {
                --this.holeSkillCount[hole];
            }
            if (this.holeSkillCount[hole] == 0) {
                if (this.playerLv >= this.limitLv1) {
                    //只删图片
                    //隐藏所有灯节点
                    holeSkill.allhave.active = false;
                    return
                }
                holeSkill.icon.active = false;
                //隐藏节点
            }
            return;
        }
        //装备技能
        //设置文字
        let wetherHave: boolean = false;
        if (!holeSkill.text.active) {
            //没有装备过
            wetherHave = true;
            holeSkill.text.active = true;
        }
        holeSkill.no.active = false;
        holeSkill.text.getComponent(Label).string = text;
        //开灯
        for (let i = 0; i < holeSkill.have.length; ++i) {
            holeSkill.have[i].active = true;
        }
        if (wetherHave) {
            ++this.holeSkillCount[hole];
        }
        if (this.holeSkillCount[hole] == 1) {
            if (this.playerLv >= this.limitLv1) {
                //只加图片
                //显示灯节点
                holeSkill.allhave.active = true;
                return
            }
            //显示节点并加图片
            holeSkill.icon.active = true;
        }

    }
    //将同类型的技能移进大槽位里
    SameSkillMove(soltNode: Node, skillType: number): void {
        if (this.playerLv < this.limitLv1) {
            //等级不够不全部显示
            return;
        }
        let sameSkill: Node[] = this.curHaveSkillShowNode[skillType];
        for (const node of sameSkill) {
            soltNode.addChild(node);
        }
    }
    //将相同类型技能移出
    SameSkillMoveout(skillType: number): void {
        if (this.playerLv < this.limitLv1) {
            //等级不够不全部显示
            return;
        }
        //获取子节点位置
        let pos = 0;
        for (let i = 1; i < skillType; ++i) {
            pos += this.curHaveSkillShowNode[i] ? this.curHaveSkillShowNode[i].length : 0;
        }
        let index: number = 3 + pos;
        for (let i = this.curHaveSkillShowNode[skillType].length - 1; i >= 0; --i) {
            let skillNode: Node = this.curHaveSkillShowNode[skillType][i];
            this.skillInfoSet.insertChild(skillNode, index);
        }
    }

}
