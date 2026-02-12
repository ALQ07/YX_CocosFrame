import { _decorator, Button, Component, instantiate, Label, Node, UITransform, Vec3 } from 'cc';
import { HeadHandler } from '../Friend/HeadHandler';
import GM from '../../../GM/GM';
import { PB_t_SpeedRunRecord } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_SpeedRunRecord';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PlayerInfo } from '../PlayerInfo/PlayerInfo';
import Utils from '../../../GM/Utils/Utils';
import { Goods } from '../Common/Item/Goods';
import { pb } from '../../../GM/Protobuf/pb';
import { UIEnum } from '../../../GM/UIMgr/UIList';
const { ccclass, property } = _decorator;

interface NeedComponent {
    playerData: PB_t_SpeedRunRecord;
    head: HeadHandler;
    pass: Node;
    passText: Label;
    noHead: Node;
    notPass: Node;
    goodPos: Node;
    Time: Label;
}

@ccclass('LevelRankReward')
export class LevelRankReward extends Component {
    protected rankNode: Node;
    private rankSet: Node;
    private rankShow: Node;
    private good: Node;
    private saveRankShow: { [index: string]: NeedComponent } = {};//已经初始化的节点所需要的组件
    private normalLevelRow: excel.IScene_SceneRow[] = [];
    protected rankPeople;
    // protected myRank: number;
    //protected myValue: number;
    private awardLimit: number;
    protected coreString: string;
    // private prevLimit: number = 0;
    private prevIndex: number = 0;//将要显示的下个节点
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
    start(): void {
        GM.Network.SendMsg(12101, { rankType: 1 }, (proto: number, data: any) => {
            if (data.code == 0) {
                this.rankSet = this.node.getChildByPath('bg/ScrollView/view/content');
                this.rankShow = this.rankSet.children[0];
                this.good = this.rankShow.getChildByPath("goodPos/Goods");
                this.good.removeFromParent();
                this.coreString = this.rankShow.getChildByName('text').getComponent(Label).string;
                this.showHeight = this.node.getChildByPath("bg/ScrollView/view").getComponent(UITransform).height;
                this.signalHeight = this.rankShow.getComponent(UITransform).height;
                this.prevHeight = this.rankSet.getPosition().y;
                this.allSignalInternalHeight = this.signalHeight + this.internalHeight;

                this.InitData(data);
            }
        }, this);
    }
    InitData(data): void {
        this.alreadyInit = false;
        this.saveRankShow = {};
        this.normalLevelRow = [];
        this.awardLimit = data.awardProgress;
        let alreadyGet: excel.IScene_SceneRow[] = [];
        Object.entries(excel.Scene_Scene).forEach(([key, value]) => {
            if (value.Scene_type == 1) {
                if (!value.Rank_reward.length) {
                    //没有奖励，不记录
                    return;
                }
                if (value.Scene_id <= this.awardLimit) {
                    //已经领取
                    alreadyGet.push(value);
                } else {
                    //未领取或未通关
                    this.normalLevelRow.push(value);
                }
            }
        })
        this.normalLevelRow.push(...alreadyGet);
        this.rankPeople = data.speedRunMap;
        this.rankSet.removeAllChildren();
        this.InitAllRank();
        this.alreadyInit = true;
    }
    update() {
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
            if (this.prevIndex < 0) {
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
            if (this.nextIndex > this.normalLevelRow.length - 1) {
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
        let beginSceneId: number = 0;
        this.prevIndex = -1;
        let internal: number = this.normalLevelRow.length;//计算总个数
        this.allLength = internal * this.allSignalInternalHeight;
        //锚点不同则不同
        this.maxLength = this.allLength - this.showHeight;
        this.minLength = 0;
        this.rankSet.getComponent(UITransform).height = this.allLength;
        this.node.getChildByPath("bg/btn_close").on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
        // if (showCount > internal) {
        //     //
        //     showCount = internal;
        // }
        for (let i = 0; i < showCount; ++i, ++beginSceneId) {
            let rankShow: Node = instantiate(this.rankShow);
            this.rankSet.addChild(rankShow);
            rankShow.name = i.toString();
            this.saveRankShow[i] = {
                playerData: this.rankPeople[this.normalLevelRow[beginSceneId].Scene_id],
                head: rankShow.getChildByName("Head").getComponent(HeadHandler),
                pass: rankShow.getChildByPath('shouweibg'),
                passText: rankShow.getChildByPath('text').getComponent(Label),
                noHead: rankShow.getChildByName("nohead"),
                notPass: rankShow.getChildByPath("no"),
                goodPos: rankShow.getChildByName("goodPos"),
                Time: rankShow.getChildByPath("timebg/times").getComponent(Label)
            };
            rankShow.getChildByPath("timebg/detail").on(Button.EventType.CLICK, () => {
                GM.UIMgr.Open(UIEnum.UIRankMainRewardDetail, { playerData: this.saveRankShow[i].playerData.recordList } as any);
            });
            this.InitSignalShow(rankShow, beginSceneId, rankShow.name);
        }
        this.nextIndex = beginSceneId;
    }
    InitSignalShow(rankShow: Node, itemId: number, index: string): void {
        let levelRow: excel.IScene_SceneRow = this.normalLevelRow[itemId];
        let recordList: PB_t_SpeedRunRecord = this.rankPeople[this.normalLevelRow[itemId].Scene_id];
        this.saveRankShow[index].playerData = recordList;
        let playerData: pb.IRecordInfo = null;
        if (recordList) {
            playerData = recordList.recordList[0];
        }
        this.SetPostion(rankShow, itemId);
        this.SetTitle(levelRow, index)
        this.SetHead(playerData, levelRow, index);
        this.SetGood(playerData, levelRow, index);
        this.SetTime(playerData, levelRow, index);
    }
    SetPostion(rankShow: Node, itemId: number): void {
        let index: number = itemId;
        //锚点不同则不同
        rankShow.setPosition(new Vec3(rankShow.position.x, -(index * this.allSignalInternalHeight/**上方的个数长度 */ /*+ this.signalHeight / 2自身的位置，锚点在上面则不需要 */), rankShow.position.z));
    }
    SetHead(peopleInfo, excelRow: excel.IScene_SceneRow, index: string): void {
        if (peopleInfo) {
            //存在数据
            this.saveRankShow[index].head.node.active = true;
            this.saveRankShow[index].noHead.active = false;
            this.saveRankShow[index].head.showUI({ server: 0, level: peopleInfo.level, headFramePath: "", headIconPath: "", name: peopleInfo.name });
            this.saveRankShow[index].notPass.active = false;
            this.saveRankShow[index].pass.active = true;
        } else {
            this.saveRankShow[index].head.node.active = false;
            this.saveRankShow[index].noHead.active = true;
            this.saveRankShow[index].notPass.active = true;
            this.saveRankShow[index].pass.active = false;
        }
    }
    SetTitle(excelRow: excel.IScene_SceneRow, index: string) {
        let str: string = this.coreString.replace("%d", excelRow.scene_order.toString());
        str = str.replace("%s", excelRow.Scene_name);
        this.saveRankShow[index].passText.string = str;
    }
    SetTime(peopleInfo, excelRow: excel.IScene_SceneRow, index: string): void {
        if (peopleInfo) {
            this.saveRankShow[index].Time.node.parent.active = true;
            this.saveRankShow[index].Time.string = Utils.formatSecondsToTime(peopleInfo.time);
        } else {
            this.saveRankShow[index].Time.node.parent.active = false;
        }
    }
    SetGood(peopleInfo, excelRow: excel.IScene_SceneRow, index: string): void {
        if (this.saveRankShow[index].goodPos.children.length) {
            this.saveRankShow[index].goodPos.removeAllChildren();
        }
        let good: Node = instantiate(this.good);
        good.setParent(this.saveRankShow[index].goodPos);
        if (excelRow.Scene_id <= this.awardLimit) {
            //已经领取
            good.getComponent(Goods).init(excelRow.Rank_reward[0][0], { num: excelRow.Rank_reward[0][1], showGeted: true, showMask: true });
        } else if (peopleInfo) {
            //存在通关人，待领取
            good.getComponent(Goods).init(excelRow.Rank_reward[0][0], {
                num: excelRow.Rank_reward[0][1], showEffect: true, showMask: false, onClick: () => {
                    //领取奖励
                    GM.Network.SendMsg(12102, { rankType: 1 }, (proto, data: any) => {
                        GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                        GM.Network.SendMsg(12101, { rankType: 1 }, (proto: number, data: any) => {
                            if (data.code == 0) {
                                this.rankSet.removeAllChildren();
                                this.rankSet.setPosition(new Vec3(0, 0, 0));
                                this.InitData(data);
                            }
                        }, this);
                    }, this)
                }
            })
        }
        else {
            //没人通关，展示
            good.getComponent(Goods).init(excelRow.Rank_reward[0][0], { num: excelRow.Rank_reward[0][1], showMask: true });
        }

    }

}


