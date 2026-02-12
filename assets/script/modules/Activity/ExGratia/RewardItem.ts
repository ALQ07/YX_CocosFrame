import { _decorator, Component, Label, Node, Sprite } from 'cc';
import { excel } from '../../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../../GM/GM';
import { UIEnum } from '../../../../GM/UIMgr/UIList';
import { Goods } from '../../Common/Item/Goods';
const { ccclass, property } = _decorator;

@ccclass('RewardItem')
export class RewardItem extends Component {
    @property(Node)
    private maskNode: Node = null;
    @property(Sprite)
    private progressUp: Sprite = null;
    @property(Sprite)
    private progressDown: Sprite = null;
    @property(Sprite)
    private lvSpr: Sprite = null;
    @property(Label)
    private lvLab: Label = null;
    @property(Goods)
    private rewardGood1: Goods = null;
    @property(Goods)
    private rewardGood2: Goods = null;
    @property(Goods)
    private rewardGood3: Goods = null;

    private lv_formate: string = '';

    protected onLoad(): void {
        this.lv_formate = this.lvLab.string;
    }

    updateUI(index: number, itemData: excel.IPassReward_PassLevelRow, total: number) {
        const data = GM.player.battlePassMap.Get(itemData.PassType);
        this.maskNode.active = data.lv < itemData.Stage;
        this.progressUp.node.active = index != 0;
        this.progressUp.grayscale = data.lv < itemData.Stage;
        this.progressDown.node.active = index != (total - 1);
        this.progressDown.grayscale = data.lv <= itemData.Stage;
        this.lvSpr.grayscale = data.lv < itemData.Stage;
        this.lvLab.string = this.lv_formate.replace('%d', itemData.Stage.toString());
        const isBuy = [
            true,
            data.isPay === 1 || data.isPay === 3,
            data.isPay === 2 || data.isPay === 3
        ];
        const isUnlock = [
            isBuy[0] && data.lv >= itemData.Stage,
            isBuy[1] && data.lv >= itemData.Stage,
            isBuy[2] && data.lv >= itemData.Stage,
        ];
        const isGet = [
            !!data.base.Get(itemData.Stage).value,
            !!data.super.Get(itemData.Stage).value,
            !!data.ultra.Get(itemData.Stage).value,
        ]
        this.rewardGood1.init(itemData.Reward1[0][0], {
            num: itemData.Reward1[0][1],
            showLock: !isUnlock[0],
            showMask: isGet[0],
            showGeted: isGet[0],
            showEffect: isUnlock[0] && !isGet[0],
            onClick: isUnlock[0] && !isGet[0] ? () => {
                GM.Network.SendMsg(10900, { id: itemData.PassType, level: 0 }, (proto, data: any) => {
                    if (data.code == 0) {
                        GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                        // Utils.ShowTip('一键领取成功');
                    }
                }, this);
            } : true,
        });
        this.rewardGood2.init(itemData.Reward2[0][0], {
            num: itemData.Reward2[0][1],
            showLock: !isUnlock[1],
            showMask: isGet[1],
            showGeted: isGet[1],
            showEffect: isUnlock[1] && !isGet[1],
            onClick: isUnlock[1] && !isGet[1] ? () => {
                GM.Network.SendMsg(10900, { id: itemData.PassType, level: 0 }, (proto, data: any) => {
                    if (data.code == 0) {
                        GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                        // Utils.ShowTip('一键领取成功');
                    }
                }, this);
            } : true,
        });
        if (itemData.Reward3.length > 0) {
            this.rewardGood3.init(itemData.Reward3[0][0], {
                num: itemData.Reward3[0][1],
                showLock: !isUnlock[2],
                showMask: isGet[2],
                showGeted: isGet[2],
                showEffect: isUnlock[2] && !isGet[2],
                onClick: isUnlock[2] && !isGet[2] ? () => {
                    GM.Network.SendMsg(10900, { id: itemData.PassType, level: 0 }, (proto, data: any) => {
                        if (data.code == 0) {
                            GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
                            // Utils.ShowTip('一键领取成功');
                        }
                    }, this);
                } : true,
            });
        }
    }
}


