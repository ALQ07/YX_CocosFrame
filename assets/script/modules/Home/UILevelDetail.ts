import { _decorator, Button, Component, instantiate, Label, Node, Prefab, sp, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { Goods } from '../Common/Item/Goods';
const { ccclass, property } = _decorator;

@ccclass('UILevelDetail')
export class UILevelDetail extends Component {
    private CloseBtn: Node;
    private Title: Label;
    private Challenge: Node;
    private EnemyContent: Node;
    private RewardContent: Node;
    private NomalBtn: Node;
    private EliteBtn: Node;
    private EnemyParent: Node;
    private RewardParent: Node;

    private SceneId: number;
    private rewardId: number;
    private Type: number = 1;  //1:普通  2：精英

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/btnClose')
        this.Title = this.node.getChildByPath('bg/tip/label1').getComponent(Label);
        this.Challenge = this.node.getChildByPath('bg/tip/challenge');
        this.EnemyContent = this.node.getChildByPath('bg/monster/view/content');
        this.RewardContent = this.node.getChildByPath('bg/reward/view/content');
        this.NomalBtn = this.node.getChildByPath('bg/btnGroup/btnNormal');
        this.EliteBtn = this.node.getChildByPath('bg/btnGroup/btnDifficult');
        this.EnemyParent = this.node.getChildByPath('bg/monster');
        this.RewardParent = this.node.getChildByPath('bg/reward');

        this.SceneId = this.node.getComponent(UIComponent).arg.id;
        this.rewardId = this.node.getComponent(UIComponent).arg.id;
        this.Type = this.node.getComponent(UIComponent).arg.type;

        this.CloseBtn.on(Button.EventType.CLICK, this.closeBtnClick, this);
        this.NomalBtn.on(Button.EventType.CLICK, this.nomalBtnClick, this);
        this.EliteBtn.on(Button.EventType.CLICK, this.eliteBtnClick, this);
    }

    protected start(): void {
        if (this.Type == 1) {
            this.nomalBtnClick();
        } else {
            this.eliteBtnClick();
        }
    }

    private showViewType() {
        this.EnemyParent.active = this.Type == 1
        this.RewardParent.active = this.Type != 1
    }

    closeBtnClick() {
        GM.UIMgr.Close(this.node);
    }

    nomalBtnClick() {
        if (this.Type == 2) //this.SceneId -= 10000;
            this.Type = 1;
        this.showViewType();
        this.NomalBtn.getChildByPath('check').active = true;
        this.EliteBtn.getChildByPath('check').active = false;
        this.updateUI();
    }

    eliteBtnClick() {
        if (this.Type == 1) //this.SceneId += 10000;
            this.Type = 2;
        this.showViewType();
        this.NomalBtn.getChildByPath('check').active = false;
        this.EliteBtn.getChildByPath('check').active = true;
        this.updateUI();
    }

    updateUI() {
        this.updateRewards();
        this.updateTitle();
        this.updateEnemy();
    }

    updateTitle() {
        let sceneConfig = excel.Scene_Scene[this.SceneId];
        this.Title.string = `${sceneConfig.scene_order}.${sceneConfig.Scene_name}`;
        this.Challenge.active = sceneConfig.is_challenge ? sceneConfig.is_challenge == 1 : false;
    }

    updateEnemy() {
        // let sceneConfig = excel.Scene_Scene[this.SceneId];
        let newRewardId = this.rewardId < 2001 ? this.rewardId + 1000 : this.rewardId - 1000;
        let sceneConfig = excel.Scene_Scene[this.rewardId];
        let sceneConfig1 = excel.Scene_Scene[newRewardId];
        let rewardArr = []
        if (this.rewardId < 2001) {
            rewardArr.push(sceneConfig)
            rewardArr.push(sceneConfig1)
        } else {
            rewardArr.push(sceneConfig1)
            rewardArr.push(sceneConfig)
        }
        this.EnemyContent.children.forEach(item => item.active = false);
        let temp = null
        let temp1 = null
        let cfg = null
        for (let index = 0; index < rewardArr.length; index++) {
            temp = this.EnemyContent.children[index];
            if (!temp) {
                temp = instantiate(this.EnemyContent.children[0]);
                temp.parent = this.EnemyContent;
            }
            temp.active = true;
            for (let i = 0; i < rewardArr[index].enemylist.length; i++) {
                cfg = rewardArr[index].enemylist[i];
                temp1 = this.EnemyContent.children[index].getChildByPath('monster').children[i];
                if (!temp1) {
                    temp1 = instantiate(this.EnemyContent.children[index].getChildByPath('monster').children[0]);
                    temp1.parent = this.EnemyContent.children[index].getChildByPath('monster');
                }
                temp1.active = true;
                let enemyConfig = excel.Monster_Monster[rewardArr[index].enemylist[i]];
                temp1.getChildByPath('name').getComponent(Label).string = enemyConfig.MonsterName
                let icon = temp1.getChildByPath('icon');
                icon.getComponent(Sprite).spriteFrame = null;
                // Utils.setSpriteFrame(icon, enemyConfig.Model);
                this.SetSkeleton(icon, enemyConfig.Model, enemyConfig.Scale, true, enemyConfig.illustratedScale);
                temp1.off(Button.EventType.CLICK);
                temp1.on(Button.EventType.CLICK, () => {
                    GM.UIMgr.Open(UIEnum.UIEnemyTip, { EnemyId: sceneConfig.enemylist[i] } as any);
                }, this);
            }
        }
        // this.EnemyContent.children.forEach((item, index) => {
        //     if (sceneConfig.enemylist[index]) {
        //         item.active = true;
        //         let icon = item.getChildByPath('monster/obj1/icon');
        //         let name = item.getChildByPath('monster/obj1/name').getComponent(Label);

        //         let enemyConfig = excel.Monster_Monster[sceneConfig.enemylist[index]];
        //         Utils.setSpriteFrame(icon, enemyConfig.Model);
        //         name.string = enemyConfig.MonsterName;

        //         item.off(Button.EventType.CLICK);
        //         item.on(Button.EventType.CLICK, () => {
        //             GM.UIMgr.Open(UIEnum.UIEnemyTip, sceneConfig.enemylist[index] as any);
        //         }, this);
        //     } else {
        //         item.active = false;
        //     }
        // })
    }

    updateRewards() {
        let newRewardId = this.rewardId < 2001 ? this.rewardId + 1000 : this.rewardId - 1000;
        let sceneConfig = excel.Scene_Scene[this.rewardId];
        let sceneConfig1 = excel.Scene_Scene[newRewardId];
        let rewardArr: excel.IScene_SceneRow[] = []
        if (this.rewardId < 2001) {
            rewardArr.push(sceneConfig)
            rewardArr.push(sceneConfig1)
        } else {
            rewardArr.push(sceneConfig1)
            rewardArr.push(sceneConfig)
        }
        this.RewardContent.children.forEach(item => item.active = false);
        let temp = null
        let temp1 = null
        let cfg: excel.IDrop_DropRow[] = null
        for (let index = 0; index < rewardArr.length; index++) {
            temp = this.RewardContent.children[index];
            if (!temp) {
                temp = instantiate(this.RewardContent.children[0]);
                temp.parent = this.RewardContent;
            }
            temp.active = true;
            for (let i = 0; i < rewardArr.length; i++) {
                cfg = excel.Drop_Drop_BootyID[rewardArr[index].drop_item] || [];
                for (let j = 0; j < cfg.length; j++) {
                    let Icfg = cfg[j];
                    temp1 = this.RewardContent.children[index].getChildByPath('content').children[i];
                    if (!temp1) {
                        temp1 = instantiate(this.RewardContent.children[index].getChildByPath('content').children[0]);
                        temp1.parent = this.RewardContent.children[index].getChildByPath('content');
                    }
                    temp1.active = true;
                    temp1.getComponent(Goods).init(Icfg.ItemID, { num: Icfg.ItemCnt });
                }
            }
        }
        // sceneConfig.drop_item.forEach((item, index) => {
        //     temp = this.RewardContent.children[index];
        //     if (!temp) {
        //         temp = instantiate(this.RewardContent.children[0]);
        //         temp.parent = this.RewardContent;
        //     }
        //     temp.active = true;
        //     temp.getComponent(Goods).init(item[0], { num: item[1] });
        // })
    }

    SetSkeleton(icon: Node, path: string, scale: number, show: boolean = true, illustratedScale: number) {
        if (!icon && icon.children.length > 0) return;
        GM.ResMgr.Res.load("Monster/" + path, Prefab, (err: Error, prefab) => {
            let monster = instantiate(prefab);
            let spine = monster.getChildByName("Skin").getComponent(sp.Skeleton);
            monster.setScale(illustratedScale / 100, illustratedScale / 100)
            monster.setPosition(0, -100, 0);
            monster.parent = icon
            //   spine.animation = "idle";
            // if (show) {
            //     icon.children[0].getChildByName("Skin").getComponent(sp.Skeleton).color = math.color('#FFFFFF');
            // } else {
            //     icon.children[0].getChildByName("Skin").getComponent(sp.Skeleton).color = math.color('#000000');
            // }
        }
        )
    }

}