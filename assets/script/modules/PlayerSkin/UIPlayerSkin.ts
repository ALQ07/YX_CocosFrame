import { _decorator, Button, Component, Node } from 'cc';
import GM from '../../../GM/GM';
import { PlayerSkin } from './PlayerSkin';
import { PlayerSkill } from './PlayerSkill';
const { ccclass, property } = _decorator;

enum coreIndex {
    skin = 1,
    skill = 2
}
@ccclass('UIPlayerSkin')
export class UIPlayerSkin extends Component {
    private playerSkinNode: Node;
    private playerSkinView: Node;
    private playerSkinInit: boolean = false;
    private playerSkillInit: boolean = false;
    private playerSkillView: Node;
    private playerSkinButton: Node;
    private playerSkillButton: Node;
    private playerSkinCheck: Node;
    private playerSkillCheck: Node;

    private playerSkill: Map<number, number>;
    private alreadyEquipSkin: Map<number, number>;
    private curIndex: number;
    start() {
        this.InitAllButton();
        // this.playerSkinView.getComponent(PlayerSkin).init(this.alreadyEquipSkin)
    }
    protected onLoad(): void {
        this.playerSkinNode = this.node.getChildByName("bg");
        this.playerSkinView = this.node.getChildByPath("bg/rd_skin");
        this.playerSkillView = this.node.getChildByPath("bg/rd_skill");
        this.playerSkinButton = this.playerSkinNode.getChildByPath("bottom/rd_function/btn_skin");
        this.playerSkillButton = this.playerSkinNode.getChildByPath("bottom/rd_function/btn_skill");
        this.playerSkinCheck = this.playerSkinButton.getChildByPath("sprite/rd_ckeck");
        this.playerSkillCheck = this.playerSkillButton.getChildByPath("sprite/rd_ckeck");
        this.curIndex = coreIndex.skin;
        this.alreadyEquipSkin = new Map<number, number>();
        this.playerSkill = new Map<number, number>();
        this.InitCoreSkinDetail();
    }

    /**初始化幻技装备详情 */
    InitCoreSkinDetail(): void {
        let curIndex = GM.player.characterSkin.skillId;

        for (let j = 1; j < 4; ++j) {
            for (let k = 1; k < 4; ++k) {
                let index = curIndex * 100 + j * 10 + k;
                let playerSkinId = GM.player.characterSkin.skill[index] ? GM.player.characterSkin.skill[index] : 0;
                if (playerSkinId) {
                    this.alreadyEquipSkin.set(playerSkinId, index);
                }
            }
        }

    }
    InitAllButton(): void {
        this.SetplayerSkinButton();
        this.SetplayerSkillButton();
        this.SetCloseButton();
    }
    SetCloseButton(): void {
        let closeBtn: Node = this.playerSkinNode.getChildByPath("bottom/btn_close");
        closeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }
    //切换到皮肤界面
    SetplayerSkinButton(): void {
        this.playerSkinButton.on(Button.EventType.CLICK, () => {
            if (this.curIndex == coreIndex.skin) {
                return;
            }
            this.curIndex = coreIndex.skin;
            //更新幻技装备详情
            // this.playerSkinView.getComponent(PlayerSkin).WhetherSkillEquip();
            this.playerSkillView.active = false;
            this.playerSkinView.active = true;
            this.playerSkinCheck.active = true;
            this.playerSkillCheck.active = false;
            //  this.coreSkinButton.getComponent(Coreskin);
            //  this.coreSkillButton.active = !this.coreSkillButton.active;
        })
    }
    //切换到幻技界面
    SetplayerSkillButton(): void {
        this.playerSkillButton.on(Button.EventType.CLICK, () => {
            if (this.curIndex == coreIndex.skill) {
                return;
            }
            if (!this.playerSkillInit) {
                // this.playerSkillView.getComponent(PlayerSkill).Init(this.alreadyEquipSkin);
                this.playerSkillInit = true;
            }
            this.curIndex = coreIndex.skill;
            this.playerSkinCheck.active = false;
            this.playerSkillCheck.active = true;
            this.playerSkillView.active = true;
            this.playerSkinView.active = false;

            //  this.coreSkillButton.getComponent(CoreSkill);
            /// this.coreSkinButton.active = !this.coreSkinButton.active;
        })
    }

}


