import GM from "../../GM";
import { pb } from "../../Protobuf/pb";
import { PB_t_Player } from "./Datas/PB_t_Player";
import { IDataChange } from "./PlayerMgr";
window["PBClassMap"] = {};
export class PB_Base {

    public GetPlayer: () => PB_t_Player;
    protected bCallDataReady: boolean = false;

    constructor(id: number, player: PB_t_Player) {
        this.GetPlayer = () => {
            return player;
        };
    }

    /**
     * 基本数据发生改变时回调
     * @param formData 
     */
    public onDataChange(key: string, info: IDataChange) {

    }

    /**
     * 提交数据改变，如果是网络游戏，这个数据改动会被发送到服务器。
     * 这个函数是异步的，调用之后缓存不会马上更新。
     * @param data pb.IPlayer结构的数据，将改变项填入到这个结构中
     */
    protected Apply(data: pb.It_Player) {
        // window["PlayerMgr"].VerificationAndApply(data);
        GM.DataMgr.PlayerMgr["VerificationAndApply"](data, -1);
    }
}

window["PBClassMap"]["PB_Base"] = PB_Base;