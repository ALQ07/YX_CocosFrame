import { _decorator, Component, instantiate, Label, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { pb } from '../../../GM/Protobuf/pb';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { Goods } from '../Common/Item/Goods';
import { IGemTip } from '../Equipment/UIGemDetailsTip';
const { ccclass, property } = _decorator;
export interface UIHongBaoGetUIArg extends UIArg {
    redPacketId: number;
    key: number;
}
@ccclass('UIHongbaoGet')
export class UIHongbaoGet extends Component {
    @property(Label)
    /**红包详情 */
    private redPacketDetail: Label = null;
    @property(Node)
    /**红包领取人 */
    private redPacketName: Node = null;
    @property(Node)
    /**红包奖励 */
    private redPacketReward: Node = null;
    @property(Node)
    /**红包未抢到显示 */
    private redPacketNoReward: Node = null;
    @property(Label)
    /**红包领取总数 */
    private redPacketRewardCount: Label = null;
    @property(Label)
    /**红包已领取总数 */
    private redPacketRewardGetCount: Label = null;
    @property(Node)
    /**红包领取集合 */
    private redPacketRewardSet: Node = null;
    private redPacketSignReward: Node = null;
    private alreadyGetReward: boolean = false;

    private redPacketId: number;
    private key: number;
    private peopleReward: pb.It_redEnvelopeReward[];//红包领取奖励集合
    protected onLoad(): void {
        this.redPacketId = this.getComponent(UIComponent).arg.redPacketId;
        this.key = this.getComponent(UIComponent).arg.key;
        this.redPacketSignReward = instantiate(this.redPacketRewardSet.children[0]);
        this.redPacketRewardSet.removeAllChildren();
        this.node.active = false;
        GM.Network.SendMsg(11760, {
            id: this.key
        }, (proto: number, data: pb.SCRedEnvelope) => {
            if (data.code == 0) {
                this.peopleReward = data.rewardList;
                this.InitAllData();
                this.node.active = true;
            }
        }, this)
    }
    InitAllData() {
        this.InitAllRedPacketReward();
        this.InitRedPacketCount();
        this.InitRedPacketDetail();
    }
    //初始化领取红包详情
    InitRedPacketDetail(): void {
        let redPacketRow: excel.IHongBao_HongBaoRow = excel.HongBao_HongBao[this.redPacketId];
        let redPacketTypeRow: excel.IHongBao_TypeRow = excel.HongBao_Type[redPacketRow.Type2];
        let str: string = redPacketTypeRow.Content;
        if (redPacketRow.Value) {
            str = str.replace('%d', redPacketRow.Value.toString());
        }
        this.redPacketDetail.string = str;
    }
    //初始化红包领取总数
    InitRedPacketCount(): void {
        this.redPacketRewardGetCount.string = this.peopleReward.length.toString();
        let redPacketRow: excel.IHongBao_HongBaoRow = excel.HongBao_HongBao[this.redPacketId];
        this.redPacketRewardCount.string = redPacketRow.Num.toString();


    }
    //初始化所有红包奖励
    InitAllRedPacketReward(): void {
        for (const item of this.peopleReward) {
            const redPacketSignalReward: Node = instantiate(this.redPacketSignReward);
            this.redPacketRewardSet.addChild(redPacketSignalReward);
            this.InitRedPacketRewardData(redPacketSignalReward, item);
        }
        if (!this.alreadyGetReward) {
            //红包未抢到
            this.InitName(this.redPacketName, GM.player.playerInfo.name);
            this.redPacketReward.active = false;
            this.redPacketNoReward.active = true;
        }
    }
    //初始化我的领取奖励
    InitMyReward(info: pb.It_redEnvelopeReward): void {
        this.InitName(this.redPacketName, info.partner.fName);
        this.InitReward(this.redPacketReward, info.reward);
    }
    //初始化所有已领取奖励
    InitRedPacketRewardData(redPacketSignalReward: Node, info: pb.It_redEnvelopeReward): void {
        if (GM.player.playerInfo.uid == info.partner.fUid) {
            this.InitMyReward(info);
            this.alreadyGetReward = true;
        }
        this.InitName(redPacketSignalReward.getChildByName('name'), info.partner.fName);
        this.InitReward(redPacketSignalReward.getChildByName('Goods'), info.reward);
    }
    //初始化名字
    InitName(nameLabel: Node, name: string) {
        nameLabel.getComponent(Label).string = name;
    }
    //初始化奖励
    InitReward(good: Node, reward: pb.IRewards) {
        Object.values(reward.normal).forEach(item => {
            good.getComponent(Goods).init(item.itemId as number, { num: item.itemNum as number });
        })
        Object.values(reward.equip).forEach(item => {
            const itemRow: excel.IItem_itemRow = excel.Item_item[item.equipCsvId];
            good.getComponent(Goods).init(item.equipCsvId, {
                num: 1,
                stage: itemRow.stage,
                level: GM.player.equipSystem.equipLvMap[itemRow.position],
                onClick: () => {
                    GM.UIMgr.Open(UIEnum.UIEquipmentDetails, { goodId: item.equipCsvId, uuid: item.equipId } as any);
                }
            })
        })
        Object.values(reward.gem).forEach(item => {
            let goodId = item.qualityId;
            let data: IGemTip = { goodId: goodId, num: 1, gemId: item.gemId, position: item.position }

            good.getComponent(Goods).init(goodId, {
                num: item.num, onClick: () => {
                    GM.UIMgr.Open(UIEnum.UIGemDetailsTip, data);
                }
            });
        })
        Object.values(reward.chip).forEach(item => {

            good.getComponent(Goods).init(item.csvId, {
                num: false,
                level: item.lv,
                onClick: () => {
                    GM.UIMgr.Open(UIEnum.UIMechaChipOne, { mechaId: 0, chipUid: item.uniteId, type: 0 } as any);
                }
            });
        })
    }


}


