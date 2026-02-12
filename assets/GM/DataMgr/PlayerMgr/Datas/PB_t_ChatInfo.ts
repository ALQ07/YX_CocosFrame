
import { pb } from "../../../Protobuf/pb";
import { PB_Base } from "../PB_Base";
import { PB_BaseMap } from "../PB_BaseMap";
import { IDataChange } from "../PlayerMgr";
import { PB_t_Player } from "./PB_t_Player";
        
        
export class PB_t_ChatInfo extends PB_Base {
    //不要删除下面一行注释
    //property begin
    readonly mailUuid?: number = 0;   //// 邮件唯一id
    readonly beginTime?: number = 0;   //// 开始时间
    readonly endTime?: number = 0;   //// 结束时间
    readonly sender?: string = "";   //// 发送者
    readonly sendUid?: number = 0;   //// 发送者uid
    readonly sendHead?: string = "";   //// 发送者头像
    readonly content?: string = "";   //// 内容
    readonly state?: number = 0;   //// 0 未读 1 已读

    //property end
    //不要删除上面一行注释
        
    //method
    constructor(id: number, player: PB_t_Player) {
        super(id, player);
    }
    
    onDataChange(key: string, info: IDataChange) {
    }
}




window["PBClassMap"]["PB_t_ChatInfo"] = PB_t_ChatInfo;