
import GM from "../../../GM";
import { pb } from "../../../Protobuf/pb";
import Utils from "../../../Utils/Utils";
import { excel } from "../../ExcelData/excel";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";


export class PB_t_PopupSystem extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly startTime?: number = 0;   //// 开始时间
    readonly popupInfo?: { [k: number]: number } = null;   //// k 500101  v 剩余次数

    //property end
    //不要删除上面一行注释

    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }

    onDataChange(key: string, info: IDataChange) {
    }

    //得到第一个结束的活动id
    public getFirstEnd() {
        let list: number[] = [];
        let nowTime = Math.ceil(Utils.getNowTime() / 1000);
        GM.player.PopupSystem.ForEach((key, value) => {
            let acConfig = excel.Activity_Activity[key];
            let endTime = value.startTime + acConfig.act_hours * 3600;
            if (endTime > nowTime) {
                list.push(parseInt(key));
            }
            return true;
        })

        list.sort((a, b) => {
            let infoA = GM.player.PopupSystem.Get(a);
            let infoB = GM.player.PopupSystem.Get(b);
            let acConfigA = excel.Activity_Activity[a];
            let acConfigB = excel.Activity_Activity[b];
            let endTimeA = infoA.startTime + acConfigA.act_hours * 3600;
            let endTimeB = infoB.startTime + acConfigB.act_hours * 3600;
            let disA = endTimeA - nowTime;
            let disB = endTimeB - nowTime;

            return disA - disB;
        })

        return list[0];
    }
}




window["PBClassMap"]["PB_t_PopupSystem"] = PB_t_PopupSystem;