import { _decorator, Button, Component, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { Sperar3 } from '../RedPointList/Sperar3';
const { ccclass, property } = _decorator;

@ccclass('UISpearResearchItem')
export class UISpearResearchItem extends Component {
    private iconSpr: Sprite = null;
    private objNode: Node = null;
    private lineNode: Node = null;
    private lineNode2: Node = null;
    private maskNode: Node = null;
    private bigNode: Node = null;
    private red: Node = null;

    private readonly bigSpaceNum: number = 10;   //图标变大间隔值
    private _data: excel.ISpear_TechUpRow;
    private _unlockLv: number;
    private _index: number;

    protected onLoad(): void {
        let utils = CocosUtils.getInstance();
        this.iconSpr = utils.getObj('obj/icon', this.node, Sprite);
        this.objNode = utils.getObj('obj', this.node);
        this.lineNode = utils.getObj('to/state1', this.node);
        this.lineNode2 = utils.getObj('to/state2', this.node);
        this.maskNode = utils.getObj('obj/mask', this.node);
        this.bigNode = utils.getObj('obj/Big', this.node);
        this.red = utils.getObj('red', this.node);

        this.objNode.on(Button.EventType.CLICK, this.onTip, this);
        GM.EventMgr.Listen([10750], (proto: number, data: any) => {
            if (data.code == 0) {      //激活成功
                this._unlockLv = GM.player.spearTrainingList[0];
                let active = this._unlockLv > this._index;
                this.maskNode.active = !active;
                this.lineNode.active = active;
                if (active && this._unlockLv - 1 == this._index) {
                    //最后一个解锁的
                    this.lineNode2.active = false;
                } else if (active) {
                    this.lineNode2.active = true;
                } else {
                    this.lineNode2.active = false;
                }
                let bigOne = this._index % this.bigSpaceNum === 0;
                if (bigOne) {
                    this.bigNode.active = true;
                    this.bigNode.getChildByName("bgstate1").active = active;
                    this.bigNode.getChildByName("bgstate2").active = !active;
                } else {
                    this.bigNode.active = false;
                }
            }
        }, this);
    }

    start() { }

    update(deltaTime: number) { }

    initData(data: excel.ISpear_TechUpRow, index: number, unlockLv: number) {
        this._data = data;
        this._index = index;
        this._unlockLv = GM.player.spearTrainingList[0];
        let bigOne = index % this.bigSpaceNum === 0;
        //let scaleNum = bigOne ? 1.3 : 1.3;
        let path = data.Res;
        let active = this._unlockLv > index;
        if (active && this._unlockLv - 1 == index) {
            //最后一个解锁的
            this.lineNode2.active = false;
        } else if (active) {
            this.lineNode2.active = true;
        } else {
            this.lineNode2.active = false;
        }
        if (bigOne) {
            this.bigNode.active = true;
            this.bigNode.getChildByName("bgstate1").active = active;
            this.bigNode.getChildByName("bgstate2").active = !active;
        } else {
            this.bigNode.active = false;
        }
        // if (bigOne)
        //     this.objNode.setScale(scaleNum, scaleNum);

        Utils.setSpriteFrame(this.iconSpr, path, SpriteType.spear);
        this.maskNode.active = !active;
        this.lineNode.active = active;

        this.red.getComponent(Sperar3).setId(data.ID);
    }

    onTip() {
        let data = { id: this._data.ID, activeShow: this._unlockLv == this._index, pos: this.node.worldPosition };
        GM.UIMgr.Open(UIEnum.UISpearTip, data as any);
    }
}


