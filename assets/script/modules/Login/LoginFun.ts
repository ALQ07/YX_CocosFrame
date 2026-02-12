import { _decorator } from 'cc';
import GM from '../../../GM/GM';
import { eChannel } from '../../../GM/SDKMgr/SDKDefine';
import { HttpHelper } from '../../../GM/Utils/HttpHelper';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('LoginFun')
export class LoginFun {

    /**
     * 修改密码
     */
    public static changePass(uin: string, oldPwd: string, newPwd: string, callback: (status: boolean) => void) {
        const data = {
            ch: GM.ConfigMgr.GetChannel(),
            uin: uin,
            oldPwd: oldPwd,
            newPwd: newPwd
        }
        let url = GM.ConfigMgr.GetChannel() == eChannel.web1 ? 'https://cn-knight-wss.atm.run/pwd/online/reset' : 'https://cn-knight-wss.atm.run/pwd/test/reset'
        HttpHelper.Http('GET', url, data, (error, data) => {
            console.log(error);
            console.log(data);
            if (!data) return
            const json = JSON.parse(data);
            if (json.success) {
                callback(true);
            } else {
                Utils.ShowTip('原密码错误')
            }
        });
    }

    /**
     * 注册账号
     */
    public static enrollUser(uin: string, pass: string, callback: (status: boolean) => void) {
        const data = {
            ch: GM.ConfigMgr.GetChannel(),
            uin: uin,
            pwd: pass
        }
        let url = GM.ConfigMgr.GetChannel() == eChannel.web1 ? 'https://cn-knight-wss.atm.run/pwd/online/register' : 'https://cn-knight-wss.atm.run/pwd/test/register'
        HttpHelper.Http('GET', url, data, (error, data) => {
            console.log(error);
            console.log(data);
            if (!data) return
            const json = JSON.parse(data);
            if (json.success) {
                callback(true);
            } else {
                Utils.ShowTip('账号已经存在')
            }
        });
    }

    /**
     * 验证
     */

    public static chakUin(uin: string, pass: string, callback: (status: boolean) => void) {
        const data = {
            ch: GM.ConfigMgr.GetChannel(),
            uin: uin,
            pwd: pass
        }
        let url = GM.ConfigMgr.GetChannel() == eChannel.web1 ? 'https://cn-knight-wss.atm.run/pwd/online/judge' : 'https://cn-knight-wss.atm.run/pwd/test/judge'
        HttpHelper.Http('GET', url, data, (error, data) => {
            console.log(error);
            console.log(data);
            if (!data) return
            const json = JSON.parse(data);
            if (json.success) {
                callback(true);
            } else {
                if (json.errorCode == 101) {
                    Utils.ShowTip('密码错误')
                } else if (json.errorCode == 102) {
                    Utils.ShowTip('账号不存在,请前往注册')
                }
            }
        });
    }

    /**
     * 获取本地账号存贮
     */
    public static getSysUser() {

    }


}


