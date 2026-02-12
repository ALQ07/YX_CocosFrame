import { _decorator, Color, Component, Label, Node, Sprite } from 'cc';
import { LoginLogic } from '../../../GM/Network/LoginLogic';
import Utils from '../../../GM/Utils/Utils';
import { ServerData, ServerRoleData } from './UIServerSelect';
import { UIServerSelectRoleItem } from './UIServerSelectRoleItem';
const { ccclass, property } = _decorator;

@ccclass('UIServerSelectViewItem')
export class UIServerSelectViewItem extends Component {
    private normalBg: Node = null;
    private selectBg: Node = null;
    private hasRoleIconNode: Node = null;
    private informationNode: Node = null;

    private serverNameLab: Label;
    private playerNameLab: Label;
    private playerPowerLab: Label;
    private hasRoleNumLab: Label;
    private serverTipNode: Node = null;
    private serverTipDesc: Label;
    private serverTipTag: Sprite;
    private roleNode1: Node = null;
    private roleNode2: Node = null;
    private roleNode3: Node = null;

    public viewIndex: number;
    public index: number = 0;
    public cb: (tabIndex: number) => void = null;
    private roleNum: number = 0;
    private serverID: number = 0;
    private openType: number = 0;

    protected onLoad(): void {
        this.initNode();
        this.node.on(Node.EventType.TOUCH_END, this.onClickServer, this);
    }

    initNode() {
        this.normalBg = this.node.getChildByPath('Node/normal_bg');
        this.selectBg = this.node.getChildByPath('Node/select_bg');
        this.hasRoleIconNode = this.node.getChildByPath('Node/num_icon');
        this.serverNameLab = this.node.getChildByPath('Node/server_num').getComponent(Label);
        this.playerNameLab = this.node.getChildByPath('Node/name').getComponent(Label);
        this.playerPowerLab = this.node.getChildByPath('Node/power_num').getComponent(Label);
        this.hasRoleNumLab = this.node.getChildByPath('Node/num').getComponent(Label);
        this.serverTipNode = this.node.getChildByPath('Node/server_tips_bg');
        this.serverTipDesc = this.node.getChildByPath('Node/server_tips_bg/server_tips').getComponent(Label);
        this.serverTipTag = this.node.getChildByPath('Node/server_tips_bg').getComponent(Sprite);

        this.informationNode = this.node.getChildByPath('information');
        this.roleNode1 = this.node.getChildByPath('information/Node/cell1');
        this.roleNode2 = this.node.getChildByPath('information/Node/cell2');
        this.roleNode3 = this.node.getChildByPath('information/Node/cell3');
    }


    showUI(data: ServerData, index: number, selectIndex: number, cb: (tabIndex: number) => void) {
        this.viewIndex = index;
        this.roleNum = data.roleNums;
        this.serverID = data.serverId;
        this.openType = data.openType;
        this.cb = cb;
        this.serverNameLab.string = data.serverName;
        this.hasRoleIconNode.active = data.roleNums > 0;
        this.hasRoleNumLab.string = data.roleNums.toString();
        this.hasRoleNumLab.node.active = data.roleNums > 0;

        var index = 0;
        for (let i = 0; i < data.roles.length; i++) {
            if ((data.roles[index].playerInfo?.level || 0) < (data.roles[i].playerInfo?.level || 0)) {
                index = i;
            }
        }
        this.playerNameLab.string = data.roleNums > 0 ? data.roles[index].playerInfo?.name || "无" : '暂无角色';
        this.playerPowerLab.string = data.roleNums > 0 ? '等级:' + Utils.numConvertUnit(data.roles[index].playerInfo?.level || 0) : "";
        this.serverTipDesc.string = data.serverState == 1003 ? '火爆' : '新服';
        this.serverTipDesc.color = data.serverState == 1003 ? new Color().fromHEX('#5A5149') : new Color().fromHEX('#EBDDD2');
        this.serverTipTag.color = data.serverState == 1003 ? new Color(246, 201, 102) : new Color(245, 29, 29);

        this.serverTipNode.active = true;
        if (data.roleNums > 0) {
            this.roleNode1.getComponent(UIServerSelectRoleItem).showUI(data.roles[0], data.currentUid, 0, this.serverID, data.roleNums, data.openType);
            this.roleNode2.getComponent(UIServerSelectRoleItem).showUI(data.roles[1], data.currentUid, 1, this.serverID, data.roleNums, data.openType);
            this.roleNode3.getComponent(UIServerSelectRoleItem).showUI(data.roles[2], data.currentUid, 2, this.serverID, data.roleNums, data.openType);
        }
        this.selectBg.active = this.isCurrentUid(data.roles, data.currentUid);

        this.switchSelectState(selectIndex, data.roleNums);
    }

    isCurrentUid(roles: ServerRoleData[], currentUid: number) {
        for (let i = 0; i < roles.length; i++) {
            if (roles[i].uid == currentUid) {
                return true;
            }
        }
        return false;
    }

    switchSelectState(selectIndex: number, roleNums: number) {
        this.informationNode.active = selectIndex == this.viewIndex && roleNums > 0;
    }

    onClickServer() {
        //展开自己的，关闭其他节点的展开（如果有的话）
        if (this.roleNum > 0) {
            this.cb(this.viewIndex);
        }
        else {
            if (this.openType == 1) {
                //打开切换账号二次弹框
                // GM.UIMgr.Open(UIEnum.UICharactereletePop, {
                //     viewType: viewType.common, callBack: () => {
                //发送切换协议
                LoginLogic.changeAccount(this.serverID, 0);
                //     }, string: '是否切换服务器?'
                // } as UIArg)
            }
        }
    }

    start() {

    }
}


