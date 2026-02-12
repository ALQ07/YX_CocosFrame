import { _decorator, Component, Node, ScrollView } from 'cc';
import { PB_t_PlayerInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_PlayerInfo';
import GM from '../../../GM/GM';
import { CLoopScroll } from '../Common/CLoopScroll';
import { UIServerSelectTabItem } from './UIServerSelectTabItem';
import { UIServerSelectViewItem } from './UIServerSelectViewItem';
const { ccclass, property } = _decorator;

export enum eServerState {
    new = 1001,
    normal = 1002,
    hot = 1003,
    weihu = 1004,
    daikai = 1005,
}

export class ServerRoleData {
    uid: number;
    playerInfo: PB_t_PlayerInfo;
    index: number;
    hangUpIndex: number; //多开账号下标
}

export interface togData {
    serverGroupID: number; //大区id
    type: number; //类型： 1-最近登录 2-服务器列表
}

export class ServerData {
    serverId: number;            //4384 
    roleNums: number;            //玩家在此服拥有的角色数
    serverState: eServerState;   //区服状态
    currentUid: number;       //当前正在进行的账号
    roles: ServerRoleData[];     //当前服所有的角色数据
    hangUpIndex: number; //多开账号下标
    openType: number; // 1:区服功能   2:多开功能
    serverName: string; // 区服名字
}

export type UpdateItemFunc = (index: number, item: Node) => void;

@ccclass('UIServerSelect')
export class UIServerSelect extends Component {
    @property(Node) closeBtn: Node = null;
    @property(ScrollView) tabScv: ScrollView = null;
    @property(ScrollView) viewScv: ScrollView = null;

    @property(Node) tabContent: Node = null;
    @property(Node) viewContent: Node = null;

    private viewServerTogDatas: togData[] = [];

    private viewServerDatas: ServerData[] = [];
    private viewLastServerDatas: ServerData[] = [];
    private currentServerDatas: ServerData[] = [];

    private groupNumMax: number = 100;
    private serverGroupMax: number = 20;

    private _curTabIndex: number = 0;       //当前选中左侧导航栏下标
    private _lastTabIndex: number = 0;      //上次选中左侧导航栏下标

    private _curViewIndex: number = 0;      //当前选中view下标
    private _lastViewIndex: number = 0;     //上次选中view下标

    protected onLoad(): void {
        this.closeBtn.on(Node.EventType.TOUCH_END, () => { GM.UIMgr.Close(this.node) }, this)

        this.initTogDatas();
        this.initServerData();

        this.initList<togData>(this.tabScv.getComponent(CLoopScroll), this.viewServerTogDatas, this.updateTabItem.bind(this));
        this.currentServerDatas = this.getCurrentServerDatas();
        this.initList<ServerData>(this.viewScv.getComponent(CLoopScroll), this.currentServerDatas, this.updateViewItem.bind(this));
    }



    private initTogDatas() {
        //最近登录
        const lastServerList = GM.DataMgr.ServerListMgr.GetLastLoginList();
        const serverList = GM.DataMgr.ServerListMgr.GetServerList();
        if (lastServerList.length > 0) {
            this.viewServerTogDatas.push({ serverGroupID: 0, type: 1 });
        }
        if (serverList.length > 0) {
            var remainder = serverList.length % this.groupNumMax;
            var count = Math.floor(serverList.length / this.groupNumMax);
            if (remainder > 0) {
                count += 1;
            }
            for (var i = count; i > 0; i--) {
                this.viewServerTogDatas.push({ serverGroupID: i, type: 2 });
            }
        }
    }

    private initServerData() {
        //服务器数据
        const serverList = GM.DataMgr.ServerListMgr.GetServerList();
        serverList.forEach((item, index) => {
            var infos = GM.DataMgr.ServerListMgr.GetAccountInfoList(item.id);
            this.viewServerDatas.push({
                serverId: item.id,
                roleNums: infos.length,
                serverState: item.state,
                currentUid: GM.DataMgr.PlayerMgr.player.playerInfo.uid,
                roles: infos,
                openType: 1,
                hangUpIndex: 0,
                serverName: item.Name,
            })
        })
        const lastServerList = GM.DataMgr.ServerListMgr.GetLastLoginList();
        const serverIDs = [];
        lastServerList.forEach((item, index) => {
            if (serverIDs.indexOf(item.id) < 0) {
                var infos = GM.DataMgr.ServerListMgr.GetAccountInfoList(item.id);
                this.viewLastServerDatas.push({
                    serverId: item.id,
                    roleNums: infos.length,
                    serverState: item.serverInfo.state,
                    currentUid: GM.DataMgr.PlayerMgr.player.playerInfo.uid,
                    roles: infos,
                    openType: 1,
                    hangUpIndex: 0,
                    serverName: item.serverInfo.Name,
                });
                serverIDs.push(item.id);
            }
        })
    }

    private getCurrentServerDatas() {
        if (this.viewServerTogDatas[this._curTabIndex].type == 1) {
            return this.viewLastServerDatas;
        }
        else if (this.viewServerTogDatas[this._curTabIndex].type == 2) {
            var curListData: ServerData[] = [];
            var serverGroupID = this.viewServerTogDatas[this._curTabIndex].serverGroupID;
            var minIndex = (serverGroupID - 1) * this.groupNumMax;
            var maxIndex = minIndex + this.groupNumMax;
            for (let i = minIndex; i <= maxIndex - 1; ++i) {
                if (this.viewServerDatas[i]) {
                    curListData.push(this.viewServerDatas[i]);
                }
            }
            return curListData;
        }
    }

    private initList<T>(loopScr: CLoopScroll, data: T[], callBack: UpdateItemFunc) {
        loopScr.setUpdateItem(callBack)
        loopScr.updateData(data);
    }

    private updateTabItem(index: number, item: Node) {
        item.getComponent(UIServerSelectTabItem).showUI(this.viewServerTogDatas[index], index, this._curTabIndex, (tabIndex: number) => {
            this.updateViewContent1(tabIndex);
        });
    }

    private updateViewItem(index: number, item: Node) {
        item.getComponent(UIServerSelectViewItem).showUI(this.currentServerDatas[index], index, this._curViewIndex, (viewIndex: number) => {
            this.updateViewContent2(viewIndex);
        });
    }

    updateViewContent1(tabIndex: number) {
        if (tabIndex != this._curTabIndex) {
            //更新
            this._lastTabIndex = this._curTabIndex;
            this._curTabIndex = tabIndex;
            this._curViewIndex = this._lastViewIndex || 0;

            this.clearLastSelectTab();
            this.currentServerDatas = this.getCurrentServerDatas();
            this.initList<ServerData>(this.viewScv.getComponent(CLoopScroll), this.currentServerDatas, this.updateViewItem.bind(this));
        }
    }

    updateViewContent2(viewIndex: number) {
        if (viewIndex != this._curViewIndex) {
            this._lastViewIndex = this._curViewIndex;
            this._curViewIndex = viewIndex;
        } else {
            this._curViewIndex = -1;
        }
        this.clearLastSelectView();
    }

    private clearLastSelectTab() {
        this.tabContent.children.forEach((item) => {
            let tabItem = item.getComponent(UIServerSelectTabItem);
            if (tabItem.tabIndex == this._lastTabIndex || tabItem.tabIndex == this._curTabIndex) {
                tabItem.switchSelectState(this._curTabIndex);
            }
        });
    }

    private clearLastSelectView() {
        this.viewContent.children.forEach((item) => {
            let viewItem = item.getComponent(UIServerSelectViewItem);
            viewItem.switchSelectState(this._curViewIndex, this.currentServerDatas[this._curViewIndex]?.roleNums || 0);
        })
    }

    start() {

    }

    update(deltaTime: number) {

    }
}