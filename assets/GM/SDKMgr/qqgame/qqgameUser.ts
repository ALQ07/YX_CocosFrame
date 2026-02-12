import { wxgameUser } from "../wxgame/wxgameUser";

const wx = window["qq"]
export class qqgameUser extends wxgameUser {

    Share(data: { title: string, imageUrl: string, query: string }, cb?: Function) {
        if (cb) {
            this.shareStartTime = new Date().getTime();
            let func: Function = (_res: any) => {
                let isShareSuccess: boolean = false;
                if (this.shareStartTime <= 0) {
                    // 不处理
                } else {
                    // 判断转发成功与否，按时间处理
                    let interval: number = new Date().getTime() - this.shareStartTime;
                    this.shareStartTime = -1;
                    // 我这里间隔设置为2.5s
                    if (interval / 1000 >= 2) {
                        isShareSuccess = true;
                    }
                    cb(isShareSuccess);
                }
                // 取消监听小游戏回到前台的事件
                wx.offShow(func);
            };
            // 监听小游戏回到前台的事件
            wx.onShow(func);
        }
        return wx.shareAppMessage(data);
    }

}