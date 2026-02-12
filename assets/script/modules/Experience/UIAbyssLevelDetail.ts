import { _decorator, Button, Component, instantiate, Label, Node, Prefab, Sprite } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UIAbyssLevelDetail')
export class UIAbyssLevelDetail extends UIComponent {
    private levelLabel: Label;
    private monsterListNode: Node;
    private attListNode: Node;
    private attListItem: Node;
    private okBtn: Node;
    private monsteridList: number[];
    private attidList: number[];
    private id: number;


    protected onLoad(): void {
        this.initNode();
    }

    initNode() {
        this.levelLabel = this.node.getChildByPath("bg/level").getComponent(Label);
        this.monsterListNode = this.node.getChildByPath("bg/content");
        this.attListNode = this.node.getChildByPath("bg/monster/view/content");
        this.attListItem = this.node.getChildByPath("bg/monster/view/content/obj")
        this.okBtn = this.node.getChildByPath("bg/btn_yes");
        this.monsteridList = this.node.getComponent(UIComponent).arg.monsteridList;
        this.attidList = this.node.getComponent(UIComponent).arg.attidList;
        // this.id = this.node.getComponent(UIComponent).arg.id;
    }


    start() {
        this.okBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })

        // GM.Network.SendMsg(11740, {
        //     function: 101,
        //     op: 0
        // }, (proto, data: any) => {
        //     if (data.code == 0) {

        //     }
        // }, this)
        this.levelLabel.string = "第" + (GM.player.abyss.nowLv) + "层";
        this.monsteridList.forEach((id, index) => {
            let node = this.monsterListNode.children[index];
            let monsterData = excel.Monster_Monster[id];
            node.getChildByPath("obj1/name").getComponent(Label).string = monsterData.MonsterName;
            let icon = node.getChildByPath("obj1/icon");
            GM.ResMgr.Res.load("Monster/" + monsterData.Model, Prefab, (err: Error, prefab) => {
                let monster = instantiate(prefab);
                monster.setScale(monsterData.illustratedScale / 100, monsterData.illustratedScale / 100)
                monster.setPosition(0, 0, 0);
                icon.removeAllChildren();
                icon.addChild(monster);
            }
            )
            node.getChildByName("obj1").on(Button.EventType.CLICK, () => {
                GM.UIMgr.Open(UIEnum.UIEnemyTip, { EnemyId: id, pos: node.worldPosition } as any);
            });
        });

        this.attListNode.removeAllChildren();
        this.attidList.forEach((id, index) => {
            let attData = excel.Experience_AbyssLevelGE[id];
            let node = instantiate(this.attListItem);
            node.getChildByPath("name").getComponent(Label).string = attData.name;
            node.getChildByPath("desc").getComponent(Label).string = attData.desc;
            let icon = node.getChildByPath("iconbg/icon").getComponent(Sprite);
            Utils.setSpriteFrame(icon, "UI/BulletFrame/Settlement/" + attData.icon);
            this.attListNode.addChild(node);

        });
    }

    update(deltaTime: number) {

    }
}


