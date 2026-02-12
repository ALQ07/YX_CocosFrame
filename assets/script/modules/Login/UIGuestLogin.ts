import { _decorator, Button, Component, EditBox, instantiate, Label, Node, sys } from "cc";
import GM from "../../../GM/GM";
import { PlayerPMList } from "../../../GM/PlayerPrefsMgr/PlayerPrefsMgr";
import { UIComponent } from "../../../GM/UIMgr/UIComponent";
import Utils from "../../../GM/Utils/Utils";
import { LoginFun } from "./LoginFun";
// import { resolve } from "path";


// Learn TypeScript:
//  - [Chinese] https://docs.cocos.com/creator/manual/zh/scripting/typescript.html
//  - [English] http://www.cocos2d-x.org/docs/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - [Chinese] https://docs.cocos.com/creator/manual/zh/scripting/reference/attributes.html
//  - [English] http://www.cocos2d-x.org/docs/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - [Chinese] https://docs.cocos.com/creator/manual/zh/scripting/life-cycle-callbacks.html
//  - [English] http://www.cocos2d-x.org/docs/creator/manual/en/scripting/life-cycle-callbacks.html

const { ccclass } = _decorator;

export interface UserOrPassWord {
    user: string;
    pass: string;
}

@ccclass
export class UIGuestLogin extends Component {
    private user: EditBox;
    private password: EditBox;
    private changeUserPassword: EditBox;
    private changePassword1: EditBox;
    private changePassword2: EditBox;
    private changePassword3: EditBox;
    private changePasswordPar: Node;
    private signUserPar: Node;
    private userPar: Node;
    private signUser: EditBox;
    private signPassword1: EditBox;
    private signPassword2: EditBox;
    private signBtn: Node;
    private openSignBtn: Node;
    private closkSignBtn: Node;
    private randomSignUserBtn: Node;
    private closkChangePasswordBtn: Node;
    private openChangePasswordBtn: Node;
    private changePasswordBtn: Node;
    private openRecordsBtn: Node;
    private offRecordsBtn: Node;
    private recordsPar: Node;
    private version: Label;

    protected onLoad(): void {
        this.user = this.node.getChildByPath('resPar/NewNode1/User').getComponent(EditBox);
        this.password = this.node.getChildByPath('resPar/NewNode2/Pwd').getComponent(EditBox);
        this.changeUserPassword = this.node.getChildByPath('revise/NewNode4/Pwd').getComponent(EditBox);
        this.changePassword1 = this.node.getChildByPath('revise/NewNode1/Pwd').getComponent(EditBox);
        this.changePassword2 = this.node.getChildByPath('revise/NewNode2/Pwd').getComponent(EditBox);
        this.changePassword3 = this.node.getChildByPath('revise/NewNode3/Pwd').getComponent(EditBox);
        this.changePasswordPar = this.node.getChildByPath('revise');
        this.signUserPar = this.node.getChildByPath('enroll');
        this.userPar = this.node.getChildByPath('resPar');
        this.signBtn = this.node.getChildByPath('enroll/enroll');
        this.openSignBtn = this.node.getChildByPath('enroll Button');
        this.closkSignBtn = this.node.getChildByPath('enroll/Cancel');
        this.randomSignUserBtn = this.node.getChildByPath('enroll/NewNode1/New Button');
        this.openChangePasswordBtn = this.node.getChildByPath('revise/Cancel');
        this.closkChangePasswordBtn = this.node.getChildByPath('resPar/NewNode2/New Button');
        this.changePasswordBtn = this.node.getChildByPath('revise/revise');
        this.signUser = this.node.getChildByPath('enroll/NewNode1/Pwd').getComponent(EditBox);
        this.signPassword1 = this.node.getChildByPath('enroll/NewNode2/Pwd').getComponent(EditBox);
        this.signPassword2 = this.node.getChildByPath('enroll/NewNode3/Pwd').getComponent(EditBox);
        this.openRecordsBtn = this.node.getChildByPath('resPar/NewNode1/User/on');
        this.offRecordsBtn = this.node.getChildByPath('resPar/NewNode1/User/out');
        this.recordsPar = this.node.getChildByPath('resPar/NewNode1/layout');
        this.version = this.node.getChildByPath('Version').getComponent(Label);
        this.openRecordsBtn.on(Button.EventType.CLICK, () => { this.showRecordsType(true) }, this)
        this.offRecordsBtn.on(Button.EventType.CLICK, () => { this.showRecordsType(false) }, this)
        this.signBtn.on(Button.EventType.CLICK, () => { this.enrollUser() }, this)
        this.randomSignUserBtn.on(Button.EventType.CLICK, () => {
            let newUser = Math.random().toString().slice(-6);
            this.signUser.string = newUser
        }, this)
        this.openSignBtn.on(Button.EventType.CLICK, () => { this.changeSignType(true) }, this)
        this.closkSignBtn.on(Button.EventType.CLICK, () => { this.changeSignType(false) }, this)
        this.changePasswordBtn.on(Button.EventType.CLICK, () => { this.changePassword() }, this)
        this.closkChangePasswordBtn.on(Button.EventType.CLICK, () => { this.onRandom(true) }, this)
        this.openChangePasswordBtn.on(Button.EventType.CLICK, () => { this.onRandom(false) }, this)

        this.version.string = "v" + GM.ConfigMgr.GetVersion();
    }

    private showRecordsType(show: boolean) {
        this.openRecordsBtn.active = !show
        this.offRecordsBtn.active = show
        this.recordsPar.active = show
        if (show) {
            let children = this.recordsPar.children
            children.forEach(e => e.active = false)
            let data = JSON.parse(GM.PlayerPM.GetValueByKey(PlayerPMList.LastLoginUser, '', null, false))
            let length = data.length >= 5 ? 5 : data.length
            if (data && data.length) {
                for (let index = 0; index < length; index++) {
                    let temp = children[index]
                    if (!temp) {
                        temp = instantiate(children[0])
                    }
                    temp.active = true
                    temp.parent = this.recordsPar
                    temp.off(Button.EventType.CLICK)
                    temp.on(Button.EventType.CLICK, () => {
                        this.showRecordsType(false)
                        this.user.string = data[index].user;
                        this.password.string = data[index].pass;
                    }, this)
                    temp.getChildByPath('Sprite').off(Button.EventType.CLICK)
                    temp.getChildByPath('Sprite').on(Button.EventType.CLICK, () => {
                        this.deleteRecords(data[index].user)
                    }, this)
                    temp.getChildByPath('num').getComponent(Label).string = data[index].user
                }
            }
        }
    }

    private deleteRecords(user: string) {
        let data = JSON.parse(GM.PlayerPM.GetValueByKey(PlayerPMList.LastLoginUser, '', null, false))
        let userIndex = null
        data.forEach((value, idnex) => {
            if (value.user == user) {
                userIndex = idnex
            }
        });
        data.splice(userIndex, 1)
        GM.PlayerPM.SetValueByKey(PlayerPMList.LastLoginUser, '', JSON.stringify(data), false)
        this.showRecordsType(true)
        this.showUserOrPass()
    }

    start() {
        let data = JSON.parse(GM.PlayerPM.GetValueByKey(PlayerPMList.LastLoginUser, '', null, false))
        if (!data || data.length <= 0) {
            let newDataArr: UserOrPassWord[] = []
            let user = sys.localStorage.getItem("lastLoginUser", '') || null;
            let pass = sys.localStorage.getItem("lastLoginPassword", '') || null;
            if (user && pass) {
                let newData: UserOrPassWord = {
                    user: sys.localStorage.getItem("lastLoginUser", ''),
                    pass: sys.localStorage.getItem("lastLoginPassword", '')
                };
                newDataArr.push(newData)
                GM.PlayerPM.SetValueByKey(PlayerPMList.LastLoginUser, '', JSON.stringify(newDataArr), false)
                // sys.localStorage.setItem("lastLoginUser", '');
                // sys.localStorage.setItem("lastLoginPassword", '');
            }
        }
        this.showUserOrPass()
        let str = '测试账号密码统一初始化为:123456'
        // this.node.getChildByPath('bulletin/ScrollView/view/content').getComponent(UINoticeLED).showNotice(str)
        this.showInfo();
    }

    private showUserOrPass() {
        let data = JSON.parse(GM.PlayerPM.GetValueByKey(PlayerPMList.LastLoginUser, '', null, false))
        this.user.string = data?.length > 0 ? data[0].user : "";
        this.password.string = data?.length > 0 ? data[0].pass : "";
    }

    private showInfo() {
        let data = JSON.parse(GM.PlayerPM.GetValueByKey(PlayerPMList.LastLoginUser, '', null, false))
        let isenrollUser = data && data.length > 0
        this.userPar.active = isenrollUser;
        this.signUserPar.active = !isenrollUser;
        this.openSignBtn.active = isenrollUser
    }

    private changeSignType(type: boolean) {
        this.userPar.active = !type;
        this.signUserPar.active = type;
        this.openSignBtn.active = !type
        if (type) {
            this.signUser.string = '';
            this.signPassword1.string = '';
            this.signPassword2.string = '';
        }
    }

    private enrollUser() {
        const userid = this.signUser.string;
        const password1 = this.signPassword1.string;
        const password2 = this.signPassword2.string;
        if (!userid) {
            Utils.ShowTip('请输入账号')
            return
        }
        if (!password1 || !password2) {
            Utils.ShowTip('请输入密码');
            return
        }
        if (password1 != password2) {
            Utils.ShowTip('输入密码不一致')
            return
        }
        Utils.WordVerificationPassed(userid, (code) => {
            if (code) {
                LoginFun.enrollUser(userid, password1, (code) => {
                    if (code) {
                        let dataArr: UserOrPassWord[] = JSON.parse(GM.PlayerPM.GetValueByKey(PlayerPMList.LastLoginUser, '', null, false))
                        let data: UserOrPassWord = {
                            user: userid,
                            pass: password1,
                        }
                        if (dataArr && dataArr.length) {
                            dataArr.unshift(data)
                            GM.PlayerPM.SetValueByKey(PlayerPMList.LastLoginUser, '', JSON.stringify(dataArr), false)
                        } else {
                            let newDataArr: UserOrPassWord[] = []
                            newDataArr.push(data)
                            GM.PlayerPM.SetValueByKey(PlayerPMList.LastLoginUser, '', JSON.stringify(newDataArr), false)
                        }
                        const CB = this.getComponent(UIComponent).arg;
                        if (CB) {
                            CB({ account: userid, password: password1 });
                        }
                        GM.UIMgr.Close(this.node);
                        Utils.ShowTip('注册账号成功')
                    }
                })
            }
        })

    }

    private changePassword() {
        const userid = this.changeUserPassword.string;
        const password1 = this.changePassword1.string;
        const password2 = this.changePassword2.string;
        const password3 = this.changePassword3.string;
        if (!userid) {
            Utils.ShowTip('请输入账号')
            return
        }
        if (!password1 || !password2 || !password3) {
            Utils.ShowTip('请输入密码');
            return
        }
        if (password2 != password3) {
            Utils.ShowTip('输入密码不一致')
            return
        }
        if (password2 == password1) {
            Utils.ShowTip('新旧密码一致')
            return
        }
        LoginFun.changePass(userid, password1, password2, (code) => {
            if (code) {
                this.userPar.active = true;
                this.changePasswordPar.active = false;
                this.openSignBtn.active = true
                let dataArr: UserOrPassWord[] = JSON.parse(GM.PlayerPM.GetValueByKey(PlayerPMList.LastLoginUser, '', null, false))
                for (let index = 0; index < dataArr.length; index++) {
                    if (dataArr[index].user == userid) {
                        dataArr[index].pass = password2
                    }
                }
                GM.PlayerPM.SetValueByKey(PlayerPMList.LastLoginUser, '', JSON.stringify(dataArr), false)
                Utils.ShowTip('修改密码成功')
            }
        })
    }

    onOK() {
        // GM.PlayClick();
        const userid = this.user.string;
        const password = this.password.string //|| "123456";

        if (!userid) {
            Utils.ShowTip("账号不能为空！");
            return;
        }
        if (!password) {
            Utils.ShowTip("密码不能为空！");
        }
        // LoginFun.chakUin(userid, password, (code) => {
        //     if (code) {
        let dataArr: UserOrPassWord[] = JSON.parse(GM.PlayerPM.GetValueByKey(PlayerPMList.LastLoginUser, null, '[]', false))
        let data: UserOrPassWord = {
            user: userid,
            pass: password,
        }
        if (dataArr && dataArr.length) {
            // let hasUser = 0
            // let has = false
            // for (let index = 0; index < dataArr.length; index++) {
            //     if (dataArr[index].user == userid) {
            //         has = true
            //         if (index != 0) {
            //             let temp = dataArr[index]
            //             dataArr.splice(index, 1)
            //             dataArr.unshift(temp)
            //             break
            //         }
            //     }
            //     hasUser++
            // }
            // if (hasUser == dataArr.length && !has) {
            //     dataArr.unshift(data)
            // }
            let index = dataArr.findIndex(data => data.user == userid)
            if (index != -1) {
                let temp = dataArr[index]
                temp.pass = password
                dataArr.splice(index, 1);
                dataArr.unshift(temp);
            } else {
                dataArr.unshift(data)
            }
            GM.PlayerPM.SetValueByKey(PlayerPMList.LastLoginUser, '', JSON.stringify(dataArr), false)
        } else {
            let newDataArr: UserOrPassWord[] = []
            newDataArr.push(data)
            GM.PlayerPM.SetValueByKey(PlayerPMList.LastLoginUser, '', JSON.stringify(newDataArr), false)
        }
        const CB = this.getComponent(UIComponent).arg;
        if (CB) {
            CB({ account: userid, password: password });
        }
        GM.UIMgr.Close(this.node);
        //     }
        // })

    }

    onRandom(type: boolean) {
        // GM.PlayClick();
        // this.user.string = Math.random().toString().slice(-6);
        this.userPar.active = !type;
        this.openSignBtn.active = !type
        this.changePasswordPar.active = type;
        if (type) {
            this.changeUserPassword.string = '';
            this.changePassword1.string = '';
            this.changePassword2.string = '';
            this.changePassword3.string = '';
        }
    }


    // update (dt) {}
}

