import { _decorator, Button, color, Component, instantiate, Label, Node, Sprite, UITransform } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { CocosUtils } from '../../../GM/Utils/CocosUtils';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { UIEnum } from '../../../GM/UIMgr/UIList';
const { ccclass, property } = _decorator;

@ccclass('UISpearTip')
export class UISpearTip extends Component {
    private titleLab: Label = null;
    private descLab: Label = null;
    private iconSpr: Sprite = null;

    private activeNode: Node = null;
    private costNode: Node = null;
    private activeBtn: Node = null;

    private _Id: number;
    private _enoughCost: boolean = true;

    protected onLoad(): void {
        this.initNode();
        this.activeBtn.on(Button.EventType.CLICK, this.onClickActive, this);
        let data = this.node.getComponent(UIComponent).arg;
        this.node.getChildByPath("bg").setPosition(this.node.getComponent(UITransform).convertToNodeSpaceAR(data.pos));
        this.showUI(data.id, data.activeShow);
    }

    start() { }

    update(deltaTime: number) { }

    initNode() {
        let utils = CocosUtils.getInstance();
        this.titleLab = utils.getObj('bg/titlebg/title', this.node, Label);
        this.descLab = utils.getObj('bg/desc', this.node, Label);
        this.iconSpr = utils.getObj('bg/jnkuang/icon', this.node, Sprite);
        this.activeNode = utils.getObj('bg/activeNode', this.node);
        this.costNode = utils.getObj('bg/activeNode/cost', this.node);
        this.activeBtn = utils.getObj('bg/activeBtn', this.node);
    }

    showUI(id: number, activeShow: boolean) {
        this._Id = id;
        let cfg = excel.Spear_TechUp[id];
        this.titleLab.string = cfg.Name;
        this.descLab.string = cfg.Desc;
        Utils.setSpriteFrame(this.iconSpr, cfg.Res, SpriteType.spear);

        this.showActiveUI(activeShow, cfg);
    }

    showActiveUI(activeShow: boolean, cfg: excel.ISpear_TechUpRow) {
        if (activeShow) {
            this.activeNode.active = true;
            this.activeBtn.active = true;
            let data = CocosUtils.getInstance().getRewardData(cfg.cost);
            let children = this.costNode.children;
            data.forEach((value, index) => {
                let item = children[index];
                if (!item) {
                    item = instantiate(children[0]);
                    item.parent = this.costNode;
                }
                let costitem: Node = item.getChildByPath("bg/item");
                Utils.setSpriteFrame(item.getChildByPath('bg/icon').getComponent(Sprite), excel.Item_item[value.itemId].Icon, SpriteType.icon);
                let hasNumLab = costitem.getChildByPath('hasNum').getComponent(Label);
                let hasNum = GM.player.getItemNum(value.itemId);

                item.getChildByPath('bg/icon').on(Button.EventType.CLICK, () => {
                    GM.UIMgr.Open(UIEnum.UIItemtip, {
                        id: value.itemId,
                        num: hasNum,
                    } as any);
                }, this);

                hasNumLab.string = hasNum + '';
                hasNumLab.color = hasNum >= value.itemNum ? color('#ffffff') : color('#EE0000');
                if (hasNum < value.itemNum) {
                    this._enoughCost = false;
                }
                costitem.getChildByPath('costNum').getComponent(Label).string = '/' + value.itemNum;
            });
        } else {
            this.activeNode.active = false;
        }
    }

    onClickActive() {
        if (!this._enoughCost) {
            Utils.ShowTip(excel.Message_mes[100001].message_zh_CN);
        }
        GM.Network.SendMsg(10750, { Id: this._Id, Op: 0 }, (proto: number, data: any) => {
            if (data.code == 0) {
                GM.UIMgr.Close(this.node);
                //显示属性变化
                let spearRow: excel.ISpear_TechUpRow = excel.Spear_TechUp[this._Id];
                if (spearRow.Attr.length) {
                    //有属性变化
                    GM.UIMgr.Open(UIEnum.UISpearLevelUp, {
                        spearId: this._Id,
                    } as any)
                }
            }
        }, this);
    }
}


