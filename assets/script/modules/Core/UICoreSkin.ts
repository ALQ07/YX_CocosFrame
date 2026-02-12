import { _decorator, Button, Component, Node } from 'cc';
import GM from '../../../GM/GM';
import { Coreskin } from './CoreSkin';
import { CoreSkill } from './CoreSkill';
import { CoreSaveActive } from './CoreSaveActive';
const { ccclass, property } = _decorator;

enum coreIndex {
    skin = 1,
    skill = 2
}
@ccclass('UICoreSkin')
export class UICoreSkin extends Component {
    private coreSkinNode: Node;
    private coreSkinView: Node;
    private coreSkinInit: boolean = false;
    private coreSkillInit: boolean = false;
    private coreSkillView: Node;
    private coreSkinButton: Node;
    private coreSkillButton: Node;
    private coreSkinCheck: Node;
    private coreSkillCheck: Node;

    private coreSkill: Map<number, number>;
    private alreadyEquipSkin: Map<number, number>;
    private curIndex: number;
    start() {
        this.InitAllButton();
        this.coreSkinView.getComponent(Coreskin).init(this.alreadyEquipSkin)
    }
    protected onLoad(): void {
        this.coreSkinNode = this.node.getChildByName("bg");
        this.coreSkinView = this.node.getChildByPath("bg/skin");
        this.coreSkillView = this.node.getChildByPath("bg/skill");
        this.coreSkinButton = this.coreSkinNode.getChildByName("btn_skin");
        this.coreSkillButton = this.coreSkinNode.getChildByName("btn_skill");
        this.coreSkinCheck = this.coreSkinButton.getChildByName("check");
        this.coreSkillCheck = this.coreSkillButton.getChildByName("check");
        this.curIndex = coreIndex.skin;
        this.alreadyEquipSkin = new Map<number, number>();
        this.coreSkill = new Map<number, number>();
        this.InitCoreSkinDetail();
    }

    /**初始化幻技装备详情 */
    InitCoreSkinDetail(): void {
        let curIndex = GM.player.coreInfo.coreSkill[0];

        for (let j = 1; j < 4; ++j) {
            for (let k = 1; k < 4; ++k) {
                let index = curIndex * 100 + j * 10 + k;
                let coreSkinId = GM.player.coreInfo.coreSkill[index] ? GM.player.coreInfo.coreSkill[index] : 0;
                if (coreSkinId) {
                    this.alreadyEquipSkin.set(coreSkinId, index);
                }
            }
        }

    }
    InitAllButton(): void {
        this.SetCoreSkinButton();
        this.SetCoreSkillButton();
        this.SetCloseButton();
    }
    SetCloseButton(): void {
        let closeBtn: Node = this.coreSkinNode.getChildByName("close");
        closeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }
    //切换到皮肤界面
    SetCoreSkinButton(): void {
        this.coreSkinButton.on(Button.EventType.CLICK, () => {
            if (this.curIndex == coreIndex.skin) {
                return;
            }
            this.curIndex = coreIndex.skin;
            //更新幻技装备详情
            this.coreSkinView.getComponent(Coreskin).WhetherSkillEquip();
            this.coreSkillView.active = false;
            this.coreSkinView.active = true;
            this.coreSkinCheck.active = true;
            this.coreSkillCheck.active = false;
            //  this.coreSkinButton.getComponent(Coreskin);
            //  this.coreSkillButton.active = !this.coreSkillButton.active;
        })
    }
    //切换到幻技界面
    SetCoreSkillButton(): void {
        this.coreSkillButton.on(Button.EventType.CLICK, () => {
            if (this.curIndex == coreIndex.skill) {
                return;
            }
            if (!this.coreSkillInit) {
                this.coreSkillView.getComponent(CoreSkill).Init(this.alreadyEquipSkin);
                this.coreSkillInit = true;
            }
            this.curIndex = coreIndex.skill;
            this.coreSkinCheck.active = false;
            this.coreSkillCheck.active = true;
            this.coreSkillView.active = true;
            this.coreSkinView.active = false;

            //  this.coreSkillButton.getComponent(CoreSkill);
            /// this.coreSkinButton.active = !this.coreSkinButton.active;
        })
    }
    //监听幻形激活
    ListenCoreActive(): void {
        GM.EventMgr.Listen(["player.coreInfo.coreSkin.*"], (proto, data: any) => {
            let level: number = data.new;
            let skinId: number = Number(data.key)
            if (level == 1) {
                //新激活
                CoreSaveActive.SaveState(skinId);
            }
        }, this);
    }

}


