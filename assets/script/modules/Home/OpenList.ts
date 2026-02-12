import { _decorator, Component, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
const { ccclass, property } = _decorator;

@ccclass('OpenList')
export class OpenList extends Component {
    private list: {
        name: string,
        prefab: string
    }[] = [];

    private listData: Array<any> = [];//打开页面需要的参数数据，如果该页面不需参数就添加0

    start() {
        this.init();
    }

    init() {
        //根据需求添加  根据页面顺序依次添加
        this.FirstRechargeCheck();
        this.GuildExchangeNotice();

        this.showOne();
    }

    private FirstRechargeCheck() {
        let sys = GM.player.firstCharge;
        let getAll = true;;
        Object.values(excel.FirstRecharge_FirstRecharge).forEach(item => {
            if (!sys[item.Id] || sys[item.Id] != 2) {
                getAll = false;
            }
        })
        if (!getAll) {
            if (excel.Activity_Activity[1001].needlevel > GM.player.playerInfo.level) {
                //不可开启
                return;
            }
            this.list.push(UIEnum.UIFirstRecharge);
            this.listData.push(0);
        }
    }

    private GuildExchangeNotice() {
        let Info: {
            getId: number,
            getNum: number,
            lostIdAry: Array<number>,
            lostNum: number
        } = { getId: 0, getNum: 0, lostIdAry: [], lostNum: 0 };

        let info = GM.player.guildSystem?.guildPlayerSelfInfo?.guildPlayerInfo?.myGuildExchangeInfo;
        if (info && info.wantItemMap?.GetLen() > 0) {
            info.wantItemMap.ForEach((key, value) => {
                Info.getId = value.itemId;
                Info.getNum = value.itemNum;
                return true;
            })

            info.offerItemMap.ForEach((key, value) => {
                Info.lostIdAry.push(value.itemId);
                Info.lostNum = value.itemNum;
                return true;
            })

            this.list.push(UIEnum.UIGuildExchangeNotice);
            this.listData.push(Info);
        }

    }

    showOne() {
        if (this.list.length == 0) {
            return;
        }
        const current = this.list.shift();
        const data = this.listData.shift();
        GM.UIMgr.Open(current, data, () => {
            this.showOne();
        });
    }
}