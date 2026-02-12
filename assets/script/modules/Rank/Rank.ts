import { _decorator, Button, Component, instantiate, Label, Node, UITransform, Vec3 } from 'cc';
import GM from '../../../GM/GM';
import { PB_t_RankPlayerInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_RankPlayerInfo';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { HeadData, HeadHandler } from '../Friend/HeadHandler';
import Utils from 'db://assets/GM/Utils/Utils';
import { playerData } from '../PlayerInfo/UIPlayerInfoTip';
import { UIEnum } from 'db://assets/GM/UIMgr/UIList';
const { ccclass, property } = _decorator;
interface NeedComponent {
    rank: Label;
    name: Label;
    title: Label;
    core: Label;
    time: Label;
    head: HeadHandler;
}
@ccclass('Rank')
export abstract class Rank extends Component {
    protected rankNode: Node;
    private rankSet: Node;
    private rankShow: Node;
    private saveRankShow: { [index: string]: NeedComponent } = {};//已经初始化的节点所需要的组件

    protected rankPeople: PB_t_RankPlayerInfo[];
    protected myRank: number;
    protected myValue: number;
    protected myRankData: PB_t_RankPlayerInfo;
    protected coreString: string;
    private prevIndex: number = 2;//将要显示的下个节点
    private nextIndex: number;  //关卡索引
    private extraLength: number = 0; //存储的额外移动
    private signalHeight: number; //节点的单个高度
    private allSignalInternalHeight: number; //节点和间隔所占高度
    private allLength: number = 0;  //全部节点所占高度
    private maxLength: number;//最大宽度
    private minLength: number;//最小宽度
    private internalHeight: number = 4;//相隔的高度
    private prevHeight: number;/**上个移动子节点的坐标 */
    private showHeight: number;  //可以看的界面高度
    protected alreadyInit: boolean = false;
    InitData(): void {


        this.rankSet = this.rankNode.getChildByPath('ScrollView/view/content');
        this.rankShow = this.rankSet.children[0];
        this.coreString = this.rankShow.getChildByName('rd_txt_core').getComponent(Label).string;
        this.rankSet.removeAllChildren();
        this.showHeight = this.node.getChildByPath("ScrollView/view").getComponent(UITransform).height;
        this.signalHeight = this.rankShow.getComponent(UITransform).height;
        this.prevHeight = this.rankSet.getPosition().y;
        this.allSignalInternalHeight = this.signalHeight + this.internalHeight;
    }

    ItemUpdate() {
        if (!this.alreadyInit) {
            //未初始化完成
            return;
        }
        let curpos: number = this.rankSet.getPosition().y;
        if (this.prevHeight == curpos) {
            return;
        }
        if (curpos < this.prevHeight) {
            // //下拉
            this.ViewMoveUp(curpos);
        } else if (curpos > this.prevHeight) {
            //上拉
            this.ViewMoveDown(curpos);
        }
        //排除干扰
        if (curpos + 0.0001 < this.minLength) {
            this.prevHeight = this.minLength;
            this.extraLength = 0;
            return;
        }
        if (curpos - 0.0001 > this.maxLength) {
            this.prevHeight = this.maxLength;
            //重置额外长度，只能够上移，所以上面的超出不用记载
            this.extraLength = 0;
            return;
        }
        this.prevHeight = curpos;
    }
    //界面上移时位置操作
    ViewMoveUp(curPos: number): void {
        let upFlag: boolean = this.extraLength > 0;
        if (curPos <= this.minLength) {
            curPos = this.minLength;
            if (this.prevHeight <= curPos) {
                return;
            }
        }
        if (curPos >= this.maxLength) {
            return;

        }
        let curInternal: number = curPos - this.prevHeight;//负数
        let Allinternal: number = curInternal + this.extraLength;
        if (Allinternal < 0 && upFlag) {
            //直接下移,需要主动向上移动一个节点
            Allinternal += -this.allSignalInternalHeight
        }
        else if (Allinternal > -this.allSignalInternalHeight) {
            this.extraLength += curInternal;
            //没有移动整个节点
            return;
        }
        let changeIndex: number = (-Allinternal / this.allSignalInternalHeight) | 0;
        this.extraLength = Allinternal + changeIndex * this.allSignalInternalHeight;
        //进行移动操作
        let lastIndex: number = this.rankSet.children.length - 1;
        for (let i = 0; i < changeIndex; ++i) {
            if (this.prevIndex < 3) {
                //顶部到页面的一个节点的距离不移动
                return;
            }
            let signalNewFire: Node = this.rankSet.children[lastIndex];
            signalNewFire.removeFromParent();
            this.rankSet.insertChild(signalNewFire, 0);
            this.InitSignalShow(signalNewFire, this.prevIndex, signalNewFire.name);
            //更新排名索引
            this.prevIndex--;
            this.nextIndex--;
        }
    }
    //界面下移时位置操作
    ViewMoveDown(curPos: number): void {
        let downFlag: boolean = this.extraLength < 0;
        if (curPos <= this.minLength) {
            //无需操作
            return;
        }
        if (curPos >= this.maxLength) {
            curPos = this.maxLength;
            if (this.prevHeight >= curPos) {
                return;
            }
            //处理从页面滑倒最底部的时候的处理
        }
        let curInternal: number = curPos - this.prevHeight;
        let Allinternal: number = curInternal + this.extraLength;
        if (Allinternal > 0 && downFlag) {
            //直接上移,主动上移一个节点
            Allinternal += this.allSignalInternalHeight
        }
        else if (Allinternal < this.allSignalInternalHeight) {
            //没有移动整个节点
            this.extraLength += curInternal;
            return;
        }
        let changeIndex: number = (Allinternal / this.allSignalInternalHeight) | 0;
        //将没有移动完整个节点的距离储存
        this.extraLength = Allinternal - changeIndex * this.allSignalInternalHeight;
        //进行移动操作
        for (let i = 0; i < changeIndex; ++i) {
            if (this.nextIndex > this.rankPeople.length - 1) {
                return;
            }
            let signalNewFire: Node = this.rankSet.children[0];
            signalNewFire.removeFromParent();
            this.rankSet.addChild(signalNewFire);
            this.InitSignalShow(signalNewFire, this.nextIndex, signalNewFire.name);
            //更新排名索引
            this.prevIndex++;
            this.nextIndex++;
        }
    }
    //初始化页面最大可展示的排名数据
    InitAllRank(): void {
        let showCount: number = Math.ceil(this.showHeight / this.signalHeight) + 1;
        let beginSceneId: number = 3;//下标从0开始
        let internal: number = this.rankPeople.length - 3;//计算总个数
        internal > 0 ? internal : internal = 0;
        this.allLength = internal * this.allSignalInternalHeight;
        //锚点不同则不同
        this.maxLength = this.allLength - this.showHeight;
        this.minLength = 0;
        this.rankSet.getComponent(UITransform).height = this.allLength;
        if (showCount > internal) {
            //
            showCount = internal;
        }
        for (let i = 0; i < showCount; ++i, ++beginSceneId) {
            let rankShow: Node = instantiate(this.rankShow);
            this.rankSet.addChild(rankShow);
            rankShow.name = i.toString();
            this.saveRankShow[i] = {
                rank: rankShow.getChildByPath('rd_img_rank/num').getComponent(Label),
                name: rankShow.getChildByName("rd_txt_name").getComponent(Label),
                title: rankShow.getChildByPath("Title/rd_txt_title").getComponent(Label),
                core: rankShow.getChildByName("rd_txt_core").getComponent(Label),
                time: rankShow.getChildByPath("timebg/times").getComponent(Label),
                head: rankShow.getChildByPath("Head").getComponent(HeadHandler)
            };
            this.InitSignalShow(rankShow, beginSceneId, rankShow.name);
        }
        this.nextIndex = beginSceneId;
    }
    InitSignalShow(rankShow: Node, itemId: number, index: string): void {
        this.SetPostion(rankShow, itemId);
        this.SetRank(itemId, index);
        this.SetName(itemId, index);
        this.SetCore(itemId, index);
        this.SetTitle(itemId, index);
        this.SetTime(itemId, index);
        this.SetHead(itemId, index);
        this.setClickHead(itemId, index);
    }
    setClickHead(itemId: number, index: string) {
        this.saveRankShow[index].head.node.getChildByPath('HeadBG').off(Node.EventType.TOUCH_END)
        this.saveRankShow[index].head.node.getChildByPath('HeadBG').on(Node.EventType.TOUCH_END, () => {
            const initData: playerData = this.getClickHead(itemId);
            GM.UIMgr.Open(UIEnum.UIPlayerInfoTip, initData as any);
        }, this)
    }
    abstract getClickHead(itemId: number): playerData;
    //设置当前展示的位置
    SetPostion(rankShow: Node, itemId: number): void {
        let index: number = itemId - 3;
        //锚点不同则不同
        rankShow.setPosition(new Vec3(rankShow.position.x, -(index * this.allSignalInternalHeight/**上方的个数长度 */ /*+ this.signalHeight / 2自身的位置，锚点在上面则不需要 */), rankShow.position.z));
    }
    SetHead(itemId: number, index: string): void {
        this.saveRankShow[index].head.showUI(this.GetHead(itemId));
    }
    abstract GetHead(itemId: number): HeadData;
    SetRank(itemId: number, index: string): void {
        this.saveRankShow[index].rank.string = this.GetRank(itemId);
    }
    abstract GetRank(itemId: number): string;
    SetName(itemId: number, index: string): void {
        this.saveRankShow[index].name.string = this.GetName(itemId);
    }
    abstract GetName(itemId: number): string;
    SetCore(itemId: number, index: string): void {
        this.saveRankShow[index].core.string = this.GetCore(itemId);
    }
    abstract GetCore(itemId: number): string;
    SetTitle(itemId: number, index: string): void {
        let title: string = this.GetTiele(itemId)
        let titleLable: Label = this.saveRankShow[index].title;
        if (title) {
            titleLable.node.parent.active = true;
            titleLable.string = title;
        } else {
            titleLable.node.parent.active = false;
        }
    }
    abstract GetTiele(itemId: number): string;
    abstract GetTime(itemId: number): string;
    SetTime(itemId: number, index: string): void {
        this.saveRankShow[index].time.string = this.GetTime(itemId);
    }

    //前列排名
    InitFrontRank(): void {
        let topRank: Node = this.rankNode.getChildByPath('Top_Rank');
        for (let i = 1; i < 4; ++i) {
            let rank: Node = topRank.getChildByName('Rank' + i.toString());
            if (this.rankPeople[i - 1]) {
                //存在排名
                let have: Node = rank.getChildByName('have');
                have.off(Button.EventType.CLICK)
                have.on(Button.EventType.CLICK, () => {
                    const initData: playerData = {
                        level: this.rankPeople[i - 1].lv,
                        power: this.rankPeople[i - 1].power,
                        uid: this.rankPeople[i - 1].uid,
                        playerName: this.rankPeople[i - 1].name,
                        icon: this.rankPeople[i - 1].icon,
                    }
                    GM.UIMgr.Open(UIEnum.UIPlayerInfoTip, initData as any);
                }, this)
                have.active = true;
                have.getChildByPath('Name/Txt_Name').getComponent(Label).string = this.GetName(i - 1);
                have.getChildByName('Layer').getComponent(Label).string = this.GetCore(i - 1);
                let title: string = this.GetTiele(i - 1)
                let titleLable: Label = have.getChildByPath("Title/Txt_Title").getComponent(Label)
                if (title) {
                    titleLable.node.parent.active = true;
                    titleLable.string = title;
                } else {
                    titleLable.node.parent.active = false;
                }
                have.getChildByPath("timebg/times").getComponent(Label).string = this.GetTime(i - 1);
                continue;
            }
            let no: Node = rank.getChildByName('no');
            no.active = true;
        }
    }
    abstract GetMyCore(): string;
    //自身排名
    InitOnselfRank(): void {
        let rank: Node = this.rankNode.getChildByName("CurrentRank")
        rank.getChildByName('rd_txt_name').getComponent(Label).string = GM.player.playerInfo.name;
        if (this.myRank == 0) {
            rank.getChildByPath('rd_img_rank/num').getComponent(Label).string = "未上榜";

        } else {
            rank.getChildByPath('rd_img_rank/num').getComponent(Label).string = this.myRank.toString();
        }
        if (this.myRankData) {
            rank.getChildByPath('timebg').active = true
            rank.getChildByPath('timebg/times').getComponent(Label).string = Utils.formatSecondsToTime(this.myRankData.duration);
        } else {
            rank.getChildByPath('timebg').active = false
            // rank.getChildByPath('timebg/times').getComponent(Label).string = Utils.formatSecondsToTime(this.rankPeople[this.myRank - 1].duration);
        }
        rank.getChildByName('rd_txt_core').getComponent(Label).string = this.GetMyCore();
        let data: HeadData = {
            level: GM.player.playerInfo.level,
            power: GM.player.powerInfo.power,
            name: GM.player.playerInfo.name
        }
        rank.getChildByPath('Head').getComponent(HeadHandler).showUI(data);
        rank.getChildByPath('Head/HeadBG').off(Node.EventType.TOUCH_END)
        rank.getChildByPath('Head/HeadBG').on(Node.EventType.TOUCH_END, () => {
            const initData: playerData = {
                level: GM.player.playerInfo.level,
                power: GM.player.powerInfo.power,
                uid: GM.player.playerInfo.uid,
                playerName: GM.player.playerInfo.name,
                icon: GM.player.playerInfo.icon,
            }
            GM.UIMgr.Open(UIEnum.UIPlayerInfoTip, initData as any);
        }, this)
        let title: Label = rank.getChildByPath("Title/rd_txt_title").getComponent(Label);
        let str: string;
        let titleId = GM.player.playerInfo.title;
        if (titleId) {
            str = excel.Playerinfo_Title[titleId].TitleName;
        }
        if (str) {
            title.node.parent.active = true;
            title.string = str;
        } else {
            title.node.parent.active = false;
        }

    }
}


