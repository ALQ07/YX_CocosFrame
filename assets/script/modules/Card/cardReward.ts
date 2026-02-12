import { _decorator, Component, instantiate, Label, Node } from 'cc';
import { UIArg } from '../../../GM/UIMgr/UIMgr';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;
export interface UICardRewardUIarg extends UIArg {
    specialPower: number[][];
}
@ccclass('cardReward')
export class cardReward extends Component {
    @property(Node)
    private rewardSet: Node;//奖励集合
    private specialPower: number[][];
    protected onLoad(): void {
        this.specialPower = this.node.getComponent(UIComponent).arg.specialPower;
    }
    start() {
        this.InitAllReward()
    }

    InitAllReward(): void {
        for (let i = 0; i < this.specialPower.length; ++i) {
            let reward: Node = this.rewardSet.children[i];
            if (!reward) {
                reward = instantiate(this.rewardSet.children[0]);
                this.rewardSet.addChild(reward);
            }
            let specialPowerRow: excel.ISpecialPower_SpecialPowerRow = excel.SpecialPower_SpecialPower[this.specialPower[i][0]];
            let powerLabel: string = specialPowerRow.PrivilegeName;
            if (specialPowerRow.NumType == 1) {
                //常数
                powerLabel = powerLabel.replace('%d', this.specialPower[i][1].toString())
            } else if (specialPowerRow.NumType == 2) {
                //万分比
                powerLabel = powerLabel.replace('%d', (this.specialPower[i][1] / 100).toString())
            }
            reward.getChildByName('Label').getComponent(Label).string = powerLabel;
        }
    }
}


