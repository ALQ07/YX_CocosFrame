import GM from "../GM";
import Utils from "../Utils/Utils";
import { UIEnum } from "./UIList";

export default class UIJumpUtils {
    /**
     * 跳转指定系统
     * @param systemID 系统id
     * @param arg 打开界面参数
     */
    public static JumpUI(systemID: number, arg: any) {
        if (UIJumpEnum[systemID]) {
            if (Utils.systemIsUnlock(systemID, arg.generalID)) {
                switch (systemID) {
                    case 7:
                        UIJumpUtils.JumpDreamland(systemID, arg);
                        break;
                    case 31:
                        UIJumpUtils.JumpClub(systemID, arg);
                        break;
                    default:
                        GM.UIMgr.Open(UIJumpEnum[systemID], arg);
                        break;
                }
            }
            else {
                Utils.ShowTip("系统未解锁");
            }
        }
        else {
            Utils.ShowTip("系统id未配置:" + systemID);
        }
    }

    //不符合直接跳转逻辑的复杂跳转，再下面封装函数实现跳转的分支处理//

    //咸王梦境跳转
    public static JumpDreamland(systemID: number, arg: any) {
        let playerData = GM.DataMgr.PlayerMgr.player.dreammonSystem;
        if (playerData && playerData.isOpen) {
            if (playerData.isFirst) { //未选将
                GM.UIMgr.Open(UIJumpEnum[systemID], arg);
            }
            else {
                GM.UIMgr.Open(UIEnum.UIDreamlandChoose, arg);
            }
        }
        else {//未开启
            GM.UIMgr.Open(UIEnum.UICopy, arg);
        }
    }

    //俱乐部跳转
    public static JumpClub(systemID: number, arg: any) {
        if (!GM.DataMgr.PlayerMgr.player.guildInfo.guildBase) {
            GM.UIMgr.Open(UIEnum.UIClubList);
        }
        else {
            GM.UIMgr.Open(UIJumpEnum[systemID], arg);
        }
    }

}