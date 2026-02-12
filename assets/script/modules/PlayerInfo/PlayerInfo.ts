import { _decorator, Button, Component, Label, Node, ProgressBar, Sprite } from 'cc';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils from '../../../GM/Utils/Utils';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { ShowTabData } from '../Common/ShowTab/UIShowTab';
const { ccclass, property } = _decorator;

@ccclass('PlayerInfo')
export class PlayerInfo extends Component {
    private headIconSpr: Sprite = null;
    private lvLab: Label = null;
    private nameLab: Label = null;
    private uid: Label = null;
    private expProgress: ProgressBar = null;
    private playerNode: Node = null;

    protected onLoad(): void {
        this.initNode();
        this.initEvent();
    }

    start() {
        this.showUI();
    }

    initNode() {
        let utils = CocosUtils.getInstance();
        this.headIconSpr = utils.getObj('bg/Head/Node/icon', this.node);
        this.lvLab = utils.getObj('bg/lvbg/num', this.node, Label);
        this.nameLab = utils.getObj('bg/player/name', this.node, Label);
        this.uid = utils.getObj('bg/player/uid', this.node, Label);
        this.expProgress = utils.getObj('bg/player/ProgressBar', this.node, ProgressBar);
        this.playerNode = utils.getObj('bg/Head/Node', this.node);
    }

    initEvent() {
        this.playerNode.on(Button.EventType.CLICK, () => {
            let data: ShowTabData = {
                titleNames: '个人信息',
                tabNames: ['信息', '设置'],
                views: [UIEnum.UISetSelfInfo, UIEnum.UISetting],
                defaultSelectTabIndex: 0,
                otherData: null
            };
            GM.UIMgr.Open(UIEnum.UIShowTabBottom, data as any);
        }, this);

        GM.EventMgr.Listen(['player.playerInfo.level',
            'player.playerInfo.name', 'player.playerInfo.icon', 'player.playerInfo.Exp', 101], () => {
                this.showUI();
            }, this)
        this.uid.string = `uid${GM.player.playerInfo.uid.toString()} 【${Utils.getNow().toLocaleDateString()} ${Utils.getNow().toLocaleTimeString()}】`;
        this.schedule(() => {
            this.uid.string = `uid${GM.player.playerInfo.uid.toString()} 【${Utils.getNow().toLocaleDateString()} ${Utils.getNow().toLocaleTimeString()}】`;
        }, 60);
    }

    public showUI() {
        let playerInfo = GM.player.playerInfo;
        this.uid.string = `uid${GM.player.playerInfo.uid.toString()} 【${Utils.getNow().toLocaleDateString()} ${Utils.getNow().toLocaleTimeString()}】`;
        Utils.setProfile(this.headIconSpr, playerInfo.icon);
        this.lvLab.string = playerInfo.level.toString();
        this.nameLab.string = playerInfo.name;
        excel.LevelGiftPack_Levelgiftpack
        this.expProgress.progress = playerInfo.Exp / +excel.LevelExp_levelExp[playerInfo.level].role_exp;
    }

}


