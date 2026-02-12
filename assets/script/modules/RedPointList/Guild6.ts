import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;
/**
 * 军团每日一刀红点
 */
@ccclass('RPL Guild6')
export class Guild6 extends RedPointBase {
    constructor() {
        super();
        this.redName = "Guild6";
        this.list = [
            'player.guildSystem.guildPlayerSelfInfo.guildPlayerInfo.myGuildGemInfo.bargain',
            'player.guildSystem.guildBaseInfo.lv',
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (!GM.player.guildSystem.JoinInGuild()) return 0;
        if (GM.player.guildSystem.guildBaseInfo.lv < excel.Alliance_constant[43].Value1) return 0;
        if (GM.player.guildSystem.JoinInGuildToday()) return 0;
        let bargain = GM.player.guildSystem.guildPlayerSelfInfo.guildPlayerInfo.myGuildGemInfo.bargain;
        return bargain == 0 ? 1 : 0;
    }
}