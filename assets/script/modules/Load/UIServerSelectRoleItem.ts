import { _decorator, Component, Label, Node, Sprite } from 'cc';
import GM from '../../../GM/GM';
import Utils from '../../../GM/Utils/Utils';
import { ServerRoleData } from './UIServerSelect';
// import { viewType } from '../Character/UICharactereletePop';
import { PlayerPMList } from '../../../GM/PlayerPrefsMgr/PlayerPrefsMgr';
// import { UIOptionalMain } from '../Optional/UIOptionalMain';
const { ccclass, property } = _decorator;

@ccclass('UIServerSelectRoleItem')
export class UIServerSelectRoleItem extends Component {
    private addNode: Node = null;
    private infoNode: Node = null;
    private infoDesc: Label = null;
    private nowNode: Node = null;
    private headNode: Node = null;
    private nameNode: Node = null;
    private hangUpNode: Node = null;

    private roleUid: number = 0;
    private currentUid: number = 0;
    private currentIndex: number = 0;
    private serverID: number = 0;
    private hasRole: boolean = false;
    private currentRoleNum: number = 0;
    private openType: number;
    private hangUpInfos: any = {};
    private hangUpIndex: number = 0;

    protected onLoad(): void {
        this.initNode();
        this.node.on(Node.EventType.TOUCH_END, this.clickRoleHandler, this);
    }

    initNode() {
        this.addNode = this.node.getChildByPath('add');
        this.infoNode = this.node.getChildByPath('Node');
        this.infoDesc = this.node.getChildByPath('Node').getComponent(Label);
        this.nowNode = this.node.getChildByPath('now');
        this.headNode = this.node.getChildByPath('head');
        this.nameNode = this.node.getChildByPath('name');
        this.hangUpNode = this.node.getChildByPath('multu');
        this.hangUpInfos = JSON.parse(GM.PlayerPM.GetValueByKey(PlayerPMList.HangUpInfo, null, JSON.stringify({ 1: {}, 2: {} }), true));
    }

    getHangUpInfo(serverID: number, roleUid: number) {
        for (var key in this.hangUpInfos) {
            const info = this.hangUpInfos[key];
            if (info.serverID == serverID && info.uid == roleUid) {
                return info;
            }
        }
        return null;
    }

    private clickRoleHandler() {
        // if (this.roleUid == this.currentUid) {
        //     if (this.openType == 1) {
        //         Utils.ShowTip("您当前正在此服务器");

        //     }
        //     else if (this.openType == 2) {
        //         Utils.ShowTip("主账号无需加入多开");
        //     }
        //     return;
        // }
        // if (this.hasRole) {
        //     if (this.openType == 1) {
        //         //区服切换
        //         GM.UIMgr.Open(UIEnum.UICharactereletePop, {
        //             viewType: viewType.common, callBack: () => {
        //                 //发送切换协议
        //                 LoginLogic.changeAccount(this.serverID, this.currentIndex);
        //             }, string: '是否切换服务器?'
        //         } as UIArg)
        //     }
        //     else if (this.openType == 2) {
        //         //多开切换
        //         var info = this.getHangUpInfo(this.serverID, this.roleUid);
        //         if (info) {
        //             Utils.ShowTip("当前账号正在多开中");
        //         }
        //         else {
        //             this.hangUpInfos[this.hangUpIndex] = { serverID: this.serverID, uid: this.roleUid, index: this.currentIndex };
        //             GM.PlayerPM.SetValueByKey(PlayerPMList.HangUpInfo, null, JSON.stringify(this.hangUpInfos), true);
        //             GM.UIMgr.Close(GM.UIMgr.FindByClass(UIOptionalMain));
        //         }
        //     }

        //     return;
        // }
        // if (this.openType == 1) {
        //     GM.UIMgr.Open(UIEnum.UICharactereletePop, {
        //         viewType: viewType.common, callBack: () => {
        //             //发送切换协议
        //             LoginLogic.changeAccount(this.serverID, this.currentRoleNum);
        //         }, string: '是否切换服务器?'
        //     } as UIArg)

        // }
        // else if (this.openType == 2) {
        //     Utils.ShowTip("选服界面创建角色后才可添加至多开");
        // }
        // return;
    }

    showUI(data: ServerRoleData, currentUid: number, currentIndex: number, serverID: number, currentRoleNum: number, openType: number) {
        this.currentUid = currentUid;
        this.currentIndex = currentIndex;
        this.serverID = serverID;
        this.currentRoleNum = currentRoleNum;
        this.openType = openType;
        this.hangUpIndex = data?.hangUpIndex || 0;
        if (data) {
            this.hasRole = true;
            this.roleUid = data.uid;
            this.addNode.active = false;
            this.infoNode.active = true;
            let playerHead = this.headNode.getComponent(Sprite);
            Utils.setProfile(playerHead, data.playerInfo?.icon)
            this.headNode.active = true;
            this.nowNode.active = data.uid == currentUid;
            if (this.hangUpNode) {
                this.hangUpNode.active = this.getHangUpInfo(this.serverID, data.uid) ? true : false;
            }
            if (this.nameNode) {
                this.nameNode.active = true;
                this.nameNode.getComponent(Label).string = data.playerInfo?.name || '';
            }
            if (data.uid == currentUid || this.getHangUpInfo(this.serverID, this.roleUid)) {
                this.infoDesc.string = `第${data.playerInfo?.battleIndex || 0}关`;
            }
            else {
                this.infoDesc.string = `等级:${Utils.numConvertUnit(data.playerInfo?.level || 0)}`
            }
        }
        else {
            this.addNode.active = true;
            this.infoNode.active = false;
            this.nowNode.active = false;
            this.headNode.active = false;
            if (this.nameNode) {
                this.nameNode.active = false;
            }
            if (this.hangUpNode) {
                this.hangUpNode.active = false;
            }
        }
    }

    start() {

    }

    update(deltaTime: number) {

    }
}


