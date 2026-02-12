import { _decorator, Button, Component, instantiate, Label, Node, Prefab } from 'cc';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import GM from 'db://assets/GM/GM';
import { UIComponent } from 'db://assets/GM/UIMgr/UIComponent';
import { UIEnum } from 'db://assets/GM/UIMgr/UIList';
import { UIArg } from 'db://assets/GM/UIMgr/UIMgr';
const { ccclass, property } = _decorator;
export interface UIFogMazeMonsterUIArg extends UIArg {
    blockId: number;
}
@ccclass('UIFogMazeMonster')
export class UIFogMazeMonster extends Component {
    private blockId: number = 0;
    start() {
        this.blockId = this.node.getComponent(UIComponent).arg.blockId;
        this.InitMonster();
        this.node.getChildByPath("bg/rd_button/btn_start").on(Button.EventType.CLICK, () => {
            GM.Network.SendMsg(13900, { id: this.blockId, optionId: 0 }, (proto: number, data: any) => {
                GM.Network.SendMsg(13901, { killList: [1002], currentHp: 100, maxHp: 110, defenseCount: 10 }, (proto: number, data: any) => {
                    GM.UIMgr.Close(this.node);
                }, this)
            }, this)
        })
        this.node.getChildByPath("bg/rd_button/btn_think").on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }
    InitMonster() {
        let monsterContent: Node = this.node.getChildByPath("bg/rd_monster");
        let monsterArr = Object.values(GM.player.fogMazeSystem.nextPositions[this.blockId].encounterContent as { [k: number]: number })
        monsterArr.forEach((item, index) => {
            let monsterNode: Node = null;
            if (monsterArr.length == 4 && index == 0) {
                //存在boss
                monsterNode = this.node.getChildByPath("bg/monster_1")
                monsterNode.active = true;
            } else {
                if (monsterArr.length == 4) {
                    monsterNode = monsterContent.children[index - 1];
                } else {
                    monsterNode = monsterContent.children[index];
                }
            }
            let monsterRow = excel.Monster_Monster[item];
            let monsterIcon = monsterNode.getChildByPath("rd_icon");
            monsterNode.on(Button.EventType.CLICK, () => {
                GM.UIMgr.Open(UIEnum.UIEnemyTip, { EnemyId: monsterRow.id, pos: monsterNode.worldPosition } as any);
            })
            monsterNode.getChildByName("rd_name").getComponent(Label).string = monsterRow.MonsterName;
            GM.ResMgr.Res.load("Monster/" + monsterRow.Model, Prefab, (err: Error, prefab) => {
                let curMonster = instantiate(prefab);
                curMonster.setScale(monsterRow.illustratedScale / 100, monsterRow.illustratedScale / 100);
                monsterIcon.removeAllChildren();
                monsterIcon.addChild(curMonster);
                curMonster.setPosition(0, -50, 0);
            })
        });

    }

    update(deltaTime: number) {

    }
}


