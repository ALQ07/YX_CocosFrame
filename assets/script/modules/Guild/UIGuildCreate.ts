import { _decorator, Button, Component, EditBox, Label, math, Node, Sprite, Toggle } from 'cc';
import GM from '../../../GM/GM';
import Utils from '../../../GM/Utils/Utils';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { pb } from '../../../GM/Protobuf/pb';
import { UIHome } from '../Home/UIHome';
import { UIGuildList } from './UIGuildList';
const { ccclass, property } = _decorator;
/**军团创建界面 */
@ccclass('UIGuildCreate')
export class UIGuildCreate extends Component {
    private CloseBtn: Node;
    private BackBtn: Node;
    private ChangeIconBtn: Node;
    private FlagIcon: Node;
    private NameInput: EditBox;
    private GuildDeclaration: EditBox;
    private GuildNotice: EditBox;
    private Toogle: Toggle;
    private IconItem: Node;
    private NumberLabel: Label;
    private CreatBtn: Node;
    private FlagID: number = 1;

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        this.BackBtn = this.node.getChildByPath('bg/btn_exit');
        this.ChangeIconBtn = this.node.getChildByPath('bg/Content/flag/btn_switch');
        this.FlagIcon = this.node.getChildByPath('bg/Content/flag');
        this.NameInput = this.node.getChildByPath('bg/Content/GuildName/EditBox').getComponent(EditBox);
        this.GuildDeclaration = this.node.getChildByPath('bg/Content/GuildDeclaration/EditBox').getComponent(EditBox);
        this.GuildNotice = this.node.getChildByPath('bg/Content/GuildNotice/EditBox').getComponent(EditBox);
        this.Toogle = this.node.getChildByPath('bg/Content/AllowCondition').getComponent(Toggle);
        this.CreatBtn = this.node.getChildByPath('bg/Content/btn_create');
        this.IconItem = this.node.getChildByPath('bg/Content/CreateGuild/Consume');
        this.NumberLabel = this.node.getChildByPath('bg/Content/CreateGuild/Label').getComponent(Label);

        this.CloseBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        }, this);

        this.BackBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        }, this);
        this.ChangeIconBtn.on(Button.EventType.CLICK, this.ChangeFlag, this);
        this.CreatBtn.on(Button.EventType.CLICK, this.Create, this);

        this.NameInput.maxLength = excel.Alliance_constant[25].Value1;
        this.GuildNotice.maxLength = excel.Alliance_constant[26].Value1;
        this.GuildDeclaration.maxLength = excel.Alliance_constant[27].Value1;
    }

    protected start(): void {
        this.updateUI();
    }

    private updateUI() {
        let constConfig = excel.Alliance_constant[4];
        let itemConfig = excel.Item_item[constConfig.Value2[0][0]];
        if (itemConfig.Icon) {
            Utils.setSpriteFrame(this.IconItem.getComponent(Sprite), itemConfig.Icon);
        }

        let nowNumber = GM.player.bagMap[constConfig.Value2[0][0]]?.itemNum as number || 0;
        let needNum = constConfig.Value2[0][1];
        this.NumberLabel.string = `${nowNumber}/${needNum}`;
        // if (needNum > nowNumber) {
        //     this.NumberLabel.color = math.color(excel.function_costnumcolor[2].Color);
        // } else {
        //     this.NumberLabel.color = math.color(excel.function_costnumcolor[1].Color);
        // }

        this.updateFlag(1);
    }

    public updateFlag(id: number) {
        this.FlagID = id;
        let flagConfig = excel.Alliance_Flag[this.FlagID];
        if (flagConfig.GuildRes) {
            Utils.setSpriteFrame(this.FlagIcon.getComponent(Sprite), flagConfig.GuildRes);
        }
    }
    Create() {
        if (GM.player.guildSystem && GM.player.guildSystem.guildPlayerSelfInfo) {
            let guildBaseInfo = GM.player.guildSystem.guildPlayerSelfInfo.guildPlayerInfo.myGuildBaseInfo;
            if (guildBaseInfo.frontExitGuildTime as number > 0) {
                if (this.residueTime(guildBaseInfo.frontExitGuildTime as number) >= 0) {
                    Utils.ShowTip(Utils.getText(150001).replace('%d', `${this.residueTime(guildBaseInfo.frontExitGuildTime as number)}`));
                    return;
                }
            }
        }

        if (!this.NameInput.string.trim()) {
            Utils.ShowTip(Utils.getText(150006));
            return
        }
        // 将三个验证转换为Promise数组
        const verifyPromises = [
            new Promise<void>((resolve, reject) => {
                Utils.WordVerificationPassed(this.GuildDeclaration.string, status =>
                    status ? resolve() : reject(), '宣言包含敏感词');
            }),
            new Promise<void>((resolve, reject) => {
                Utils.WordVerificationPassed(this.GuildNotice.string, status =>
                    status ? resolve() : reject(), '公告包含敏感词');
            }),
            new Promise<void>((resolve, reject) => {
                Utils.WordVerificationPassed(this.NameInput.string, status =>
                    status ? resolve() : reject(), '名称包含敏感词');
            })
        ];

        // 使用Promise.all同时执行三个验证
        Promise.all(verifyPromises)
            .then(() => {
                // 所有验证通过后执行创建逻辑
                let constConfig = excel.Alliance_constant[4];
                let nowNumber = GM.player.bagMap[constConfig.Value2[0][0]]?.itemNum as number || 0;
                let needNum = constConfig.Value2[0][1];

                if (nowNumber < needNum) {
                    Utils.ShowTip(Utils.getText(100001));
                    return;
                }

                let data = {
                    name: this.NameInput.string,
                    notice: this.GuildNotice.string,
                    declaration: this.GuildDeclaration.string,
                    icon: this.FlagID,
                    canRandJoin: this.Toogle.isChecked ? 1 : 0
                };
                GM.Network.SendMsg(11200, data, (proto: number, data: pb.ISCResult) => {
                    if (data.code == 0) {
                        GM.UIMgr.Close(this.node);
                        GM.UIMgr.FindByClass(UIHome).getComponent(UIHome).joinGuild();
                        GM.UIMgr.Close(GM.UIMgr.FindByClass(UIGuildList));
                        Utils.ShowTip(Utils.getText(150007));
                    } else if (data.code == 1005) {
                        Utils.ShowTip(Utils.getText(220002));
                    } else if (data.code == 407) {
                        Utils.ShowTip('名字不符合规定');
                    } else if (data.code == 1000) {
                        Utils.ShowTip('重复创建工会');
                    } else if (data.code == 405) {
                        Utils.ShowTip('工会名字太长');
                    } else if (data.code == 1002) {
                        Utils.ShowTip('工会公告太长');
                    }
                }, this);
            })
            .catch(() => { });
    }
    ChangeFlag() {
        GM.UIMgr.Open(UIEnum.UIGuildFlag, this.FlagID as any);
    }

    private residueTime(time: number) {
        let now = Utils.getNowTime() / 1000;
        if ((now - time) >= excel.Alliance_constant[37].Value1 * 60 * 60) {
            return -1;
        } else {
            return Math.ceil(excel.Alliance_constant[37].Value1 * 60 * 60 - (now - time));;
        }
    }
}


