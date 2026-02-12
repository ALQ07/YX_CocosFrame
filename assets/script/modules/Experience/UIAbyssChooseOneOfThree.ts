import { _decorator, Button, Component, instantiate, Label, Node, Prefab, RichText, Sprite } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { SkillSlots } from '../Fight/SkillSlots';
import { it } from 'node:test';
import Utils from '../../../GM/Utils/Utils';
import Fighting from '../../../plugin/Fighting/Fighting';
import { EventList } from '../../../GM/EventMgr/EventList';
import { GeInfo, LevelType } from '../../../plugin/FightUtils';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { AbyssDataManager } from './AbyssDataManager';
const { ccclass, property } = _decorator;

@ccclass('UIAbyssChooseOneOfThree')
export class UIAbyssChooseOneOfThree extends Component {
    private cards: Node[] = [];
    private card1: Node;
    private card2: Node;
    private card3: Node;
    private card4: Node; //四个选项卡

    private refreshBtn: Node;//确定按钮
    private selectNum: Label;//选中的个数0/2

    private colseBtn: Node;

    private indexNodeList: Node;
    private indexNodeItem: Node;//技能选择第几次
    private monsterListNode: Node;//怪物模型列表
    private monsterNode: Node;//怪物模型节点
    private layerNode: Node;//层数
    private eyeBtn: Node;//显示隐藏按钮
    private eyeIcon: Node;
    private bg: Node;
    private mask: Node;
    private skillListNode: Node;//技能效果列表

    private curTimes: number = 1;//当前次数

    private selectIds: number[] = [];//-1为没有id

    private choseCards: number[] = [];//已经选择过的选项卡数组
    private curFourSkills: number[] = [];//当前随机出的技能数组
    private havaSkillIDs: Map<number, number> = new Map<number, number>();//已经存在的技能id
    private Skills: { [key: number]: SkillSlots };//这里是战斗页面传入进来的所有技能信息 和技能等级

    private times: number = 5;

    private arg: any;

    protected onLoad(): void {
        this.initNode();

        this.arg = this.node.getComponent(UIComponent).arg;
        this.Skills = this.arg.skills;//所有的技能数据
        this.choseCards = this.arg.choseCards;//当前游戏选择的所有选项卡ID

        Object.keys(this.Skills).forEach(key => {
            this.havaSkillIDs.set(Number(key), 1);
        });
        let historyChoseCards = AbyssDataManager.Instance.getHistoryChoseCards();
        historyChoseCards.forEach(id => {
            if (!this.choseCards.includes(id)) {
                this.choseCards.push(id);
            }
            let MainBuild = excel.ActionCard_Build[id].MainBuild;

            if (this.havaSkillIDs.get(MainBuild)) {
                this.havaSkillIDs.set(MainBuild, this.havaSkillIDs.get(MainBuild) + 1);
            } else {
                this.havaSkillIDs.set(MainBuild, 1);
            }
        });
    }



    initNode() {
        this.bg = this.node.getChildByPath("bg");
        this.layerNode = this.node.getChildByPath("bg/layer");
        this.eyeBtn = this.node.getChildByPath("EyeBtn");
        this.eyeIcon = this.node.getChildByPath("EyeBtn/icon");
        this.mask = this.node.getChildByPath("mask");

        this.card1 = this.node.getChildByPath("bg/CardLayout/card");
        this.card2 = this.node.getChildByPath("bg/CardLayout/card-001");
        this.card3 = this.node.getChildByPath("bg/CardLayout/card-002");
        this.card4 = this.node.getChildByPath("bg/CardLayout/card-003");
        this.cards = [this.card1, this.card2, this.card3, this.card4];

        this.refreshBtn = this.node.getChildByPath("bg/refreshBtn");
        this.selectNum = this.node.getChildByPath("bg/refreshBtn/num").getComponent(Label);
        this.indexNodeItem = this.node.getChildByPath("bg/Layout/times");
        this.indexNodeList = this.node.getChildByPath("bg/Layout");
        this.colseBtn = this.node.getChildByPath("bg/refreshBtn-001");
        this.monsterListNode = this.node.getChildByPath("bg/monster/content");
        this.monsterNode = this.node.getChildByPath("bg/monster");
        this.skillListNode = this.node.getChildByPath("bg/monster/skill");


    }

    start() {
        switch (this.arg.level.Scene_type) {
            case LevelType.Abyss:
                this.times = excel.Constant_constant[70].Value1
                this.initMonsterModel();
                this.layerNode.getComponent(Label).string = "第" + this.arg.level.scene_order + "层";
                break;
            case LevelType.GuildBoss:
                this.times = excel.Constant_constant[76].Value1
                this.monsterNode.active = false;
                this.layerNode.active = false;
                break;
        }
        this.colseBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        });
        this.setIndexItem();
        this.initCardUI();
        this.initClick();

    }
    initMonsterModel() {
        let monsteridList = this.arg.monsteridList;
        monsteridList.forEach((id, index) => {
            let node = this.monsterListNode.children[index];
            let monsterData = excel.Monster_Monster[id];
            node.getChildByPath("obj1/name").getComponent(Label).string = monsterData.MonsterName;
            let icon = node.getChildByPath("obj1/icon");
            GM.ResMgr.Res.load("Monster/" + monsterData.Model, Prefab, (err: Error, prefab) => {
                let monster = instantiate(prefab);
                monster.setScale(monsterData.Scale / 100, monsterData.Scale / 100)
                monster.setPosition(0, 0, 0);
                icon.removeAllChildren();
                icon.addChild(monster);
            }
            )
            node.getChildByName("obj1").on(Button.EventType.CLICK, () => {
                GM.UIMgr.Open(UIEnum.UIEnemyTip, { EnemyId: id, pos: node.worldPosition } as any);
            });
        });

        let attidList = this.arg.attidList;
        attidList.forEach((id, index) => {
            let attData = excel.Experience_AbyssLevelGE[id];
            let node = this.skillListNode.children[index];
            let icon = node.getChildByPath("icon").getComponent(Sprite);
            Utils.setSpriteFrame(icon, "UI/BulletFrame/Settlement/" + attData.icon);
            node.on(Button.EventType.CLICK, () => {
                GM.UIMgr.Open(UIEnum.UISkillDescTip, { abyss: id } as any);
            });
        })
    }

    initCardUI() {
        this.setIndexItem();
        this.randomFourSills(this.havaSkillIDs.size); //随机生成4个技能
        this.cards.forEach((item, index) => {
            item.getChildByName("select").active = false;
            item.getChildByName("zhezhao").active = false;
            let cardInfo = excel.ActionCard_Build[this.curFourSkills[index]];
            item.getChildByPath("Name").getComponent(Label).string = cardInfo.SkillName;
            item.getChildByPath("Desc").getComponent(RichText).string = cardInfo.SkillDesc1;
            let icon = item.getChildByPath("di/Icon").getComponent(Sprite);
            Utils.setSpriteFrame(icon, `UI/Skill/${cardInfo.SkillRes}`);
            let char1 = item.getChildByPath("char1");
            let char2 = item.getChildByPath("char2");
            char1.active = false;
            char2.active = false;
            if (cardInfo.Char) {
                if (cardInfo.Char == 1) {
                    char1.active = true;
                    char1.getChildByName("label").getComponent(Label).string = cardInfo.SKillChar;
                } else if (cardInfo.Char == 2) {
                    char2.active = true;
                    char2.getChildByName("label").getComponent(Label).string = cardInfo.SKillChar;
                }
            }

            let curLevel = this.havaSkillIDs.get(cardInfo.MainBuild) ?? 0;

            item.getChildByPath("LvInfo/CurLv").getComponent(Label).string = "Lv." + curLevel.toString();
            item.getChildByPath("LvInfo/NowLv").getComponent(Label).string = "Lv." + (curLevel + 1).toString();


            if (this.havaSkillIDs.get(cardInfo.MainBuild)) {
                item.getChildByName("New").active = false;
            } else {
                item.getChildByName("New").active = true;
            }

        })
    }


    setIndexItem() {
        this.indexNodeList.removeAllChildren();
        let curindex = this.curTimes - 1;
        for (let i = 0; i < this.times; i++) {
            let item = this.indexNodeList.children[i];
            if (!item) {
                item = instantiate(this.indexNodeItem);
            }
            item.getChildByPath("num").getComponent(Label).string = (i + 1).toString();
            item.getChildByPath("check/num").getComponent(Label).string = (i + 1).toString();
            if (i == curindex) {
                item.getChildByPath("check").active = true;
            } else if (i < curindex) {
                item.getChildByPath("check").active = true;
                item.getChildByPath("zhezhao").active = true;
            } else {
                item.getChildByPath("check").active = false;
                item.getChildByPath("zhezhao").active = false;
            }
            this.indexNodeList.addChild(item);
        }
    }

    initClick() {

        this.eyeBtn.on(Button.EventType.CLICK, () => {
            this.bg.active = !this.bg.active;
            this.eyeIcon.active = !this.eyeIcon.active;
        });

        this.cards.forEach((item, index) => {
            item.on(Button.EventType.CLICK, () => {
                this.clickCard(item, index);
                this.cards.forEach(it => {
                    let select = it.getChildByName("select");
                    let zhezhao = it.getChildByPath("zhezhao");
                    if (this.selectIds.length == 2 && !select.active) {
                        zhezhao.active = true;
                    } else {
                        zhezhao.active = false;
                    }
                });
            })
        });

        this.refreshBtn.on(Button.EventType.CLICK, () => {
            this.clickRefresh();
        });
    }

    clickRefresh() {
        if (this.selectIds.length < 2) {//选择未满
            return;
        }

        this.cards.forEach((item, index) => {
            let select = item.getChildByName("select");
            if (select.active) {
                let buildID = this.curFourSkills[index];
                this.choseCards.push(buildID);
                if (this.havaSkillIDs.get(excel.ActionCard_Build[buildID].MainBuild)) {
                    this.havaSkillIDs.set(excel.ActionCard_Build[buildID].MainBuild, this.havaSkillIDs.get(excel.ActionCard_Build[buildID].MainBuild) + 1);
                } else {
                    this.havaSkillIDs.set(excel.ActionCard_Build[buildID].MainBuild, 1);
                }
            }



        });
        if (this.curTimes < this.times) {
            this.curTimes++;
            this.selectIds = [];
            this.curFourSkills = [];
            this.initCardUI();
        } else {
            let choseCards2 = [...this.choseCards];
            let effects: GeInfo[] = [];
            choseCards2.forEach((id) => {
                let cardInfo = excel.ActionCard_Build[id];
                effects.push({ skillId: cardInfo.MainBuild, count: 1, geIds: cardInfo.SkillGe });
            });
            Fighting.Instance.chooseSkill(effects);


            GM.EventMgr.Emit(EventList.PLAYER_CHOOSE_SKILL, choseCards2);
            console.log(`选择：` + choseCards2.toString());
            AbyssDataManager.Instance.addShenYuanChooseSkillLimit();
            AbyssDataManager.Instance.setHistoryChoseCards(choseCards2);
            GM.UIMgr.Close(this.node);
        }


    }

    clickCard(item: Node, index: number) {

        let select = item.getChildByPath("select");
        let selectIdsIndex = -1;
        for (let i = 0; i < this.selectIds.length; i++) {
            if (this.selectIds[i] == index) {
                selectIdsIndex = i;//判断当前按钮是否被选中
            }
        }

        if (this.selectIds.length == 2 && selectIdsIndex == -1) {//已选择满 且当前按钮未选择
            return;
        }

        if (selectIdsIndex == -1) {
            //没被选中
            select.active = true;
            this.selectIds.push(index);
        } else {
            //被选中 取消选中
            this.selectIds.splice(selectIdsIndex, 1);
            select.active = false;

        }


        this.selectNum.string = this.selectIds.length + "/2";
    }

    private count = 0;
    randomFourSills(haveSkillNum: number) {
        // this.curFourSkills = [];
        let actionCardCMDropList: excel.IActionCard_ActionCardCMDropRow[] = [];//获取当前选项卡组
        Object.values(excel.ActionCard_ActionCardCMDrop).forEach(it => {
            if (it.HaveSkillNum == haveSkillNum && it.ACDropGroup == 10001) {
                actionCardCMDropList.push(it);
            }
        });

        let randomActionCardCMDropRow = this.weightedRandomActionCardCMDropRow(actionCardCMDropList);
        this.getSkillsByType(randomActionCardCMDropRow);
        let randomActionCardCMDropRow2 = this.weightedRandomActionCardCMDropRow(actionCardCMDropList);
        this.getSkillsByType(randomActionCardCMDropRow2);
        this.curFourSkills;
        if (this.curFourSkills.length < 4) {
            this.randomFourSills(this.havaSkillIDs.size);
            this.count++;
            console.log(`随机次数：${this.count}`);
        }
    }

    /**
     * 根据类型获得技能组
     * @param randomActionCardCMDropRow 随机出来的ActionCardCMDropRow
     */
    getSkillsByType(randomActionCardCMDropRow: excel.IActionCard_ActionCardCMDropRow) {
        //获取全部旧选项卡
        let oldActionCardIDs: number[] = [];
        Object.values(excel.ActionCard_ActionCardDrop).forEach(item => {
            if (randomActionCardCMDropRow.OldParam.includes(item.ActionCardTemplate)) {
                oldActionCardIDs.push(item.ActionCardID);
            }
        });
        let oldBuildIds: number[] = [];
        let keys: number[] = [];
        for (const key of this.havaSkillIDs.keys()) {
            keys.push(key);
        }
        oldActionCardIDs.forEach(it2 => {
            let item = excel.ActionCard_Build[it2];
            if (keys.includes(item.MainBuild) && this.checkIsUnlock(item)) {
                oldBuildIds.push(item.BuildID);
            }
        });
        //获取全部新选项卡
        let newActionCardIDs: number[] = [];

        Object.values(excel.ActionCard_ActionCardDrop).forEach(item => {
            if (item.ActionCardTemplate == randomActionCardCMDropRow.NewParam) {
                newActionCardIDs.push(item.ActionCardID);
            }
        });

        let newBuildIds: number[] = [];
        newActionCardIDs.forEach(id => {
            if (this.checkIsUnlock(excel.ActionCard_Build[id])) {
                newBuildIds.push(id);
            }
        });


        switch (randomActionCardCMDropRow.RandomType) {
            case 1://1个新技能+2个旧技能x升级
                // 获取一个新技能
                let new11 = this.getWeightedRandomSkills(1, newBuildIds);
                this.addcurFourSkills(new11);
                //2个旧技能x升级
                let x11 = this.randomOldSkillID(1);//随机出技能x的ID
                let x11oldBuilds: number[] = [];
                oldBuildIds.forEach(oldId => {
                    if (excel.ActionCard_Build[oldId].MainBuild == x11[0]) {
                        x11oldBuilds.push(oldId);
                    }
                });
                let old11 = this.getWeightedRandomSkills(2, x11oldBuilds);
                this.addcurFourSkills(old11);
                break;
            case 2://1个新技能+1个旧技能x升级+1个旧技能y升级
                // 获取一个新技能
                let new12 = this.getWeightedRandomSkills(1, newBuildIds);
                this.addcurFourSkills(new12);
                //1个旧技能x升级+1个旧技能y升级
                let xy12 = this.randomOldSkillID(2);//随机出技能x y的ID
                let x12oldBuilds: number[] = [];
                let y12oldBuilds: number[] = [];
                oldBuildIds.forEach(oldId => {
                    if (excel.ActionCard_Build[oldId].MainBuild == xy12[0]) {
                        x12oldBuilds.push(oldId);
                    }
                    if (excel.ActionCard_Build[oldId].MainBuild == xy12[1]) {
                        y12oldBuilds.push(oldId);
                    }
                });
                let oldx12 = this.getWeightedRandomSkills(1, x12oldBuilds);
                let oldy12 = this.getWeightedRandomSkills(1, y12oldBuilds);
                this.addcurFourSkills(oldx12);
                this.addcurFourSkills(oldy12);
                break;
            case 3://2个新技能+1个旧技能x升级
                // 获取2个新技能
                let new23 = this.getWeightedRandomSkills(2, newBuildIds);
                this.addcurFourSkills(new23);
                //1个旧技能x升级
                let x13 = this.randomOldSkillID(1);//随机出技能x的ID
                let x13oldBuilds: number[] = [];
                oldBuildIds.forEach(oldId => {
                    if (excel.ActionCard_Build[oldId].MainBuild == x13[0]) {
                        x13oldBuilds.push(oldId);
                    }
                });
                let oldx13 = this.getWeightedRandomSkills(1, x13oldBuilds);
                this.addcurFourSkills(oldx13);

                break;
            case 4://3个新技能
                let new34 = this.getWeightedRandomSkills(3, newBuildIds);
                this.addcurFourSkills(new34);
                break;
            case 5://1个旧技能x升级+1个旧技能y升级+1个旧技能z升级

                let xyz5 = this.randomOldSkillID(2);//随机出技能x y z的ID
                let x15oldBuilds: number[] = [];
                let y15oldBuilds: number[] = [];
                let z15oldBuilds: number[] = [];
                oldBuildIds.forEach(oldId => {
                    if (excel.ActionCard_Build[oldId].MainBuild == xyz5[0]) {
                        x15oldBuilds.push(oldId);
                    }
                    if (excel.ActionCard_Build[oldId].MainBuild == xyz5[1]) {
                        y15oldBuilds.push(oldId);
                    }
                    if (excel.ActionCard_Build[oldId].MainBuild == xyz5[3]) {
                        z15oldBuilds.push(oldId);
                    }
                });
                let oldx15 = this.getWeightedRandomSkills(1, x15oldBuilds);
                let oldy15 = this.getWeightedRandomSkills(1, y15oldBuilds);
                let oldz15 = this.getWeightedRandomSkills(1, z15oldBuilds);
                this.addcurFourSkills(oldx15);
                this.addcurFourSkills(oldy15);
                this.addcurFourSkills(oldz15);
                break;
            case 6://2个旧技能x升级+1个旧技能y升级

                let xy6 = this.randomOldSkillID(2);//随机出技能x y的ID
                let x26oldBuilds: number[] = [];
                let y16oldBuilds: number[] = [];
                oldBuildIds.forEach(oldId => {
                    if (excel.ActionCard_Build[oldId].MainBuild == xy6[0]) {
                        x26oldBuilds.push(oldId);
                    }
                    if (excel.ActionCard_Build[oldId].MainBuild == xy6[1]) {
                        y16oldBuilds.push(oldId);
                    }
                });
                let oldx26 = this.getWeightedRandomSkills(2, x26oldBuilds);
                let oldy16 = this.getWeightedRandomSkills(1, y16oldBuilds);
                this.addcurFourSkills(oldx26);
                this.addcurFourSkills(oldy16);

                break;
            case 7://3个旧技能x升级
                let xy7 = this.randomOldSkillID(1);//随机出技能xID
                let x37oldBuilds: number[] = [];
                oldBuildIds.forEach(oldId => {
                    if (excel.ActionCard_Build[oldId].MainBuild == xy7[0]) {
                        x37oldBuilds.push(oldId);
                    }

                });
                let old37 = this.getWeightedRandomSkills(3, x37oldBuilds);
                this.addcurFourSkills(old37);
                break;
        }
    }

    /**
     * 添加数据
     */
    addcurFourSkills(list: number[]) {
        list.forEach(it => {
            if (!this.curFourSkills.includes(it)) {
                this.curFourSkills.push(it);
            }
        });
        // this.curFourSkills = [...new Set(this.curFourSkills)];//去重

    }

    /**
     * 随机技能id
     * @param requiredNum 
     * @returns 
     */
    randomOldSkillID(requiredNum: number): number[] {
        if (requiredNum <= 0) return [];

        let oldBuildIds: number[] = [];

        let keys: number[] = [];

        for (const key of this.havaSkillIDs.keys()) {
            keys.push(key);
        }

        // 创建副本避免修改原数组
        const shuffled = [...keys].sort(() => Math.random() - 0.5);

        // 处理请求数量超过数组长度的情况
        return shuffled.slice(0, Math.min(requiredNum, shuffled.length));
    }


    /**
     * 根据权重随机抽取不重复技能
     * @param requiredNum 需要抽取的数量
     * @param skillIds 技能ID数组
     * @returns 抽取到的技能ID数组
     */
    getWeightedRandomSkills(requiredNum: number, skillIds: number[]): number[] {
        // 第一步：获取有效技能及其权重
        const validSkills = Object.values(excel.ActionCard_ActionCardDrop)
            .filter(item =>
                skillIds.includes(item.ActionCardID) && // 必须存在于输入列表中
                item.Weight > 0 // 过滤无效权重
            )
            .map(item => ({
                id: item.ActionCardID,
                weight: item.Weight
            }));

        // 边界条件处理
        if (requiredNum <= 0 || validSkills.length === 0) return [];

        const result: number[] = [];
        let remainingPool = [...validSkills]; // 创建剩余池副本

        // 核心抽取逻辑
        while (result.length < requiredNum && remainingPool.length > 0) {
            // 计算当前总权重
            const totalWeight = remainingPool.reduce((sum, item) => sum + item.weight, 0);

            // 生成随机数（0 ≤ random < totalWeight）
            const random = Math.random() * totalWeight;

            // 查找对应区间
            let current = 0;
            for (const item of remainingPool) {
                current += item.weight;
                if (random < current) {
                    result.push(item.id);
                    remainingPool = remainingPool.filter(s => s.id !== item.id);
                    break;
                }
            }
        }

        return result;
    }



    private checkIsUnlock(card: excel.IActionCard_BuildRow) {
        // if (this.teamLV < card.UnlockLv) {
        //     return false
        // }

        if (!card || !card.UnlockType) {
            console.log('传入的card：' + card)
            return false;
        }
        if (this.choseCards.includes(card.BuildID)) {
            return false;
        }

        switch (card.UnlockType) {
            case 1:
                return this.checkUnlockCore(card);
            case 2:
                return this.checkUnlockGun(card);
        }
    }

    checkUnlockCore(card: excel.IActionCard_BuildRow) {
        let MutualAndFront: number[][] = [];
        MutualAndFront.push(...card.MutualAndFront)
        for (const unlock of card.UnlockAndLock) {
            let coreLv = GM.player.coreInfo?.coreAttr[unlock[1]] || 0;
            if (unlock[0] == 1) {
                if (coreLv < unlock[2]) {
                    return false
                }
            } else if (unlock[0] == 2) {
                if (coreLv >= unlock[2]) {
                    return false
                }
            } else if (unlock[0] == 3) {
                if (coreLv >= unlock[2]) {
                    MutualAndFront = MutualAndFront.filter(subArray => subArray[0] !== 1);
                }
            } else if (unlock[0] == 4) {
                if (coreLv >= unlock[2]) {
                    MutualAndFront = MutualAndFront.filter(subArray => subArray[0] !== 2);
                }
            }
        }

        let result = true;
        for (const unlock of MutualAndFront) {
            if (unlock[0] == 1) {
                if (this.choseCards.includes(unlock[1])) {
                    return false;
                }
            } else if (unlock[0] == 2) {
                if (this.havaSkillIDs.get(unlock[1]) || this.choseCards.includes(unlock[1])) {
                    result = true;
                } else {
                    result = false;
                }
                // if (!this.choseCards.includes(unlock[1]) && !this.havaSkillIDs[unlock[1]]) {
                //     result = false;
                // }
            } else if (unlock[0] == 3) {
                if (this.choseCards.includes(unlock[1])) {
                    result = true;
                }
            }
        }

        return result
    }

    checkUnlockGun(card: excel.IActionCard_BuildRow) {
        let MutualAndFront: number[][] = [];
        MutualAndFront.push(...card.MutualAndFront)

        let gunLv = GM.player.spearTrainingList[0] || 1;
        for (const unlock of card.UnlockAndLock) {
            if (unlock[0] == 1) {
                if (gunLv < unlock[1]) {
                    return false
                }
            } else if (unlock[0] == 2) {
                if (gunLv >= unlock[1]) {
                    return false
                }
            } else if (unlock[0] == 3) {
                if (gunLv >= unlock[1]) {
                    MutualAndFront = MutualAndFront.filter(subArray => subArray[0] !== 1);
                }
            } else if (unlock[0] == 4) {
                if (gunLv >= unlock[1]) {
                    MutualAndFront = MutualAndFront.filter(subArray => subArray[0] !== 2);
                    MutualAndFront = MutualAndFront.filter(subArray => subArray[0] !== 3);
                }
            }
        }

        let result = true;
        for (const unlock of MutualAndFront) {
            if (unlock[0] == 1) {
                if (this.choseCards.includes(unlock[1])) {
                    return false;
                }
            } else if (unlock[0] == 2) {
                if (this.havaSkillIDs.get(unlock[1]) || this.choseCards.includes(unlock[1])) {
                    result = true;
                } else {
                    result = false;
                }
                // if (!this.choseCards.includes(unlock[1]) && !this.havaSkillIDs[unlock[1]]) {
                //     result = false;
                // }
            } else if (unlock[0] == 3) {
                if (this.choseCards.includes(unlock[1])) {
                    result = true;
                }
            }
        }

        return result
    }


    /**
     *  根据权重随机选择一组数据
     */
    weightedRandomActionCardCMDropRow(actionCardCMDropList: excel.IActionCard_ActionCardCMDropRow[]): excel.IActionCard_ActionCardCMDropRow {
        //计算总权重
        const totalWeight = actionCardCMDropList.reduce((sum, group) => sum + group.Weight, 0);

        // 生成随机数（范围：1 ~ totalWeight）
        const randomNum = Math.floor(Math.random() * totalWeight) + 1;
        // 遍历寻找目标组
        let currentSum = 0;
        for (const item of actionCardCMDropList) {
            currentSum += item.Weight;
            if (randomNum <= currentSum) {
                return item;
            }
        }

        return null;
    }



    update(deltaTime: number) {

    }
}


