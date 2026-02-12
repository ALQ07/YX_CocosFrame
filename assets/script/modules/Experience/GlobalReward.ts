import { _decorator, Button, Component, instantiate, Label, Node } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import { Goods } from '../Common/Item/Goods';
import GM from 'db://assets/GM/GM';
const { ccclass, property } = _decorator;

@ccclass('GlobalReward')
export class GlobalReward extends Component {
    @property(Node)
    private scrollView: Node = null;
    @property(Node)
    private scrollviewNode: Node = null;
    @property(Node)
    private ownNode: Node = null;
    @property(Label)
    private coutDown: Label = null;
    private curRank: number = 0;
    private initFlag: boolean = false;


    start() {
        this.curRank = GM.player.rescueSystem.rank.rank;

        this.scrollView.removeAllChildren();
        Object.values(excel.GlobalRescue_GlobalRescueRank).forEach(item => {
            let curNode = instantiate(this.scrollviewNode);
            if (this.curRank >= item.Rank[0] && this.curRank <= item.Rank[1]) {
                //当前排名
                this.SetReward(this.ownNode, item.Rank[0], item.Rank[1], item.AchieveRewards, this.curRank);
                this.initFlag = true;
            }
            this.SetReward(curNode, item.Rank[0], item.Rank[1], item.AchieveRewards);
            curNode.setParent(this.scrollView);
        });
        if (!this.initFlag) {
            this.ownNode.getChildByName("goodPos").active = false;
            this.ownNode.getChildByPath("rd_img_rank/num").getComponent(Label).string = "无";
        }
        this.schedule(() => {
            let coutDown: {
                days: number;
                hours: number;
                minutes: number;
                seconds: number;
            } = this.getTimeToNextSunday();
            this.coutDown.string = `结算倒计时${coutDown.days}天${coutDown.hours}时${coutDown.minutes}分${coutDown.seconds}秒`;
        }, 1)
        this.node.getChildByPath("bg/btn_close").on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }

    SetReward(reward: Node, rank1: number, rank2: number, rewardId: number[][], myRank: number = 0) {
        if (myRank) {
            reward.getChildByPath("rd_img_rank/num").getComponent(Label).string = `${myRank}`;
        } else {


            switch (rank1) {
                case 1:
                    reward.getChildByPath("rd_img_rank/num").getComponent(Label).string = "1";
                    break;
                case 2:
                    reward.getChildByPath("rd_img_rank/num").getComponent(Label).string = "2";

                    break;
                case 3:
                    reward.getChildByPath("rd_img_rank/num").getComponent(Label).string = "3";

                    break;
                default:
                    reward.getChildByPath("rd_img_rank/num").getComponent(Label).string = `${rank1}-${rank2}`;
                    break;
            }
        }
        for (let i = 0; i < rewardId.length; i++) {
            reward.getChildByName("goodPos").children[i].getComponent(Goods).init(rewardId[i][0], { num: rewardId[i][1] })
        }
    }
    getTimeToNextSunday(): {
        days: number;
        hours: number;
        minutes: number;
        seconds: number;
    } {
        // 1. 将秒级时间戳转换为毫秒并创建 Date 对象
        const currentDate = new Date(GM.Network.GetServerTime() * 1000);

        // 2. 获取当前是星期几 (0 = 周日, 1 = 周一, ... 6 = 周六)
        const currentDay = currentDate.getDay();

        // 3. 计算到下一个周日需要增加的天数
        const daysToAdd = currentDay === 0 ? 7 : 7 - currentDay;

        // 4. 创建目标日期 (下一个周日的 00:00:00)
        const targetDate = new Date(currentDate);
        targetDate.setDate(currentDate.getDate() + daysToAdd);
        targetDate.setHours(0, 0, 0, 0); // 设置为周日0点整

        // 5. 计算时间差 (毫秒)
        const diffMs = targetDate.getTime() - currentDate.getTime();

        // 6. 将毫秒转换为天、小时、分钟、秒
        const diffSeconds = Math.floor(diffMs / 1000);
        const days = Math.floor(diffSeconds / 86400);
        const hours = Math.floor((diffSeconds % 86400) / 3600);
        const minutes = Math.floor((diffSeconds % 3600) / 60);
        const seconds = diffSeconds % 60;

        return { days, hours, minutes, seconds };
    }

    update(deltaTime: number) {

    }
}


