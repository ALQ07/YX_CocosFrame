
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_MailInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly mailUuid?: number = 0;   //// 邮件唯一id
    readonly beginTime?: number = 0;   //// 开始时间
    readonly endTime?: number = 0;   //// 结束时间
    readonly title?: string = "";   //// 标题
    readonly content?: string = "";   //// 内容
    readonly lootInfoList?: pb.ILootInfo[] = [];   //// 附件信息
    readonly state?: number = 0;   //// 0 未读 1 已读 2 已领取
    readonly index?: number = 0;   //// 邮件配置表索引
    readonly mailType?: number = 0;   //// 邮件类型 0公告消息 1系统消息
    readonly args?: string[] = [];   //// content参数列表
    readonly sender?: string = "";   //// 发送者

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_MailInfo"] = PB_t_MailInfo;