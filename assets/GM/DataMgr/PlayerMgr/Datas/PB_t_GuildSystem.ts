import { PB_t_GuildExchangeInfo } from "./PB_t_GuildExchangeInfo";
import { PB_t_GuildMemberMap } from "./PB_t_GuildMemberMap";
import { PB_t_GuildFlagMap } from "./PB_t_GuildFlagMap";
import { PB_t_GuildApplyMap } from "./PB_t_GuildApplyMap";
import { PB_t_GuildGemInfo } from "./PB_t_GuildGemInfo";
import { PB_t_GuildPlayerSelfInfo } from "./PB_t_GuildPlayerSelfInfo";
import { PB_t_GuildBoss } from "./PB_t_GuildBoss";
import { PB_t_GuildBaseString } from "./PB_t_GuildBaseString";
import { PB_t_GuildBase } from "./PB_t_GuildBase";

import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
import { PB_t_PlayerBaseInfo } from "./PB_t_PlayerBaseInfo";
import GM from "../../../GM";
import Utils from "../../../Utils/Utils";
import { excel } from "../../ExcelData/excel";


export class PB_t_GuildSystem extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly guildBaseInfo?: PB_t_GuildBase = null;   //// 联盟基础信息              公会共有数据
    readonly guildBaseString?: PB_t_GuildBaseString = null;   //// string类型的基础信息      公会共有数据
    readonly guildBossBattle?: PB_t_GuildBoss = null;   //// 联盟妖兽挑战              公会共有数据
    readonly guildPlayerSelfInfo?: PB_t_GuildPlayerSelfInfo = null;   //// 自己信息                 公会私有数据
    readonly guildGemInfo?: PB_t_GuildGemInfo = null;   //// 珍宝阁信息                公会共有数据
    readonly applyMap?: PB_t_GuildApplyMap = null;   //// 申请列表 不是所有人可见的    公会共有数据
    readonly flagMap?: PB_t_GuildFlagMap = null;   //// 旗帜列表                  公会共有数据
    readonly guildMemberMap?: PB_t_GuildMemberMap = null;   //// 成员列表 登录时不同步       公会共有数据
    readonly exchangeMap?: PB_BaseMap<PB_t_GuildExchangeInfo> = null;   //// 集市交换信息              公会共有数据

    //property end
    //不要删除上面一行注释

    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }

    onDataChange(key: string, info: IDataChange) {
    }

    parseData(data: pb.It_PlayerBaseInfo) {
        return {
            level: data.lv as number,
            power: data.power as number,
            sex: data.sex,
            server: undefined,
            headIconPath: data.icon,
            headFramePath: data.headBox ? '' : '',
            name: data.name
        };
    }

    /**
     * 判断是否加入仙盟
     * @returns 返回 true 或 flase
     */
    public JoinInGuild() {
        return !!(GM.player.guildSystem?.guildBaseInfo?.guildId as number);
    }

    /**
     * 判断是否当日加入仙盟
     * @returns 返回 true 或 flase
     */
    public JoinInGuildToday() {
        const nowTime = Utils.getNowTime();
        const zero = Utils.getNow().setHours(0, 0, 0, 0) / 1000;
        const joinTime = GM.player.guildSystem?.guildPlayerSelfInfo?.guildPlayerInfo?.myGuildBaseInfo?.joinTime as number;
        if (joinTime) {
            return joinTime >= zero;
        }
    }

    /**
     * 获取仙盟妖邪挑战剩余挑战次数
     * @returns 返回剩余次数
     */
    public GuildBattleTimes() {
        const num = GM.player.guildSystem?.guildPlayerSelfInfo?.myGuildBossInfo?.challengeTimes || 0;
        return num;
    }

    /**
     * 判断仙盟妖邪挑能否挑战
     * @returns 返回 true 或 flase
     */
    public GuildCanBattle() {
        return this.JoinInGuild() && !this.JoinInGuildToday() && this.GuildBattleTimes() > 0;
    }

    /**
     * 判断当前任务是否有该权限
     * @param id 权限ID
     * @returns 
     */
    public HavePermission(id: number) {
        let pos = GM.player.guildSystem.guildPlayerSelfInfo.guildPlayerInfo.myGuildBaseInfo.pos;
        if (pos == 0) {
            return true;
        }
        const { Permission } = excel.Alliance_Permission[pos]
        return Permission.includes(id);
    }
}




window["PBClassMap"]["PB_t_GuildSystem"] = PB_t_GuildSystem;