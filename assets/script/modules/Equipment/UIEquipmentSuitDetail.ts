import { _decorator, Button, Component, instantiate, Label, math, Node } from 'cc';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
const { ccclass, property } = _decorator;

@ccclass('UIEquipmentSuitDetail')
export class UIEquipmentSuitDetail extends Component {
    private CloseBtn: Node;
    private NowHave: Node;
    private NowNot: Node;
    private NowTitle: Label;
    private NowAttr: Node;
    private next: Node;
    private NextHave: Node;
    private NextTitle: Label;
    private NextAttr: Node;

    private title_format: string;

    protected onLoad(): void {
        this.CloseBtn = this.node.getChildByPath('bg/btn_close');
        this.NowHave = this.node.getChildByPath('bg/now/have');
        this.NowNot = this.node.getChildByPath('bg/now/not');
        this.NowTitle = this.node.getChildByPath('bg/now/have/title').getComponent(Label);
        this.NowAttr = this.node.getChildByPath('bg/now/have/layout');
        this.next = this.node.getChildByPath('bg/next');
        this.NextHave = this.node.getChildByPath('bg/next/have');
        this.NextTitle = this.node.getChildByPath('bg/next/have/title').getComponent(Label);
        this.NextAttr = this.node.getChildByPath('bg/next/have/layout');

        this.CloseBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        }, this);

        this.title_format = this.NowTitle.string;
    }

    protected start(): void {
        this.updateUI();
    }

    updateUI() {
        let nowLeastStage = GM.player.equipSystem.getLeastStage();
        let nowLeastQuality = GM.player.equipSystem.getLeastQuality();

        let nowSuit = nowLeastStage * 100;
        Object.values(excel.Equip_Suit).forEach(item => {
            if (item.condition[0][1] == nowLeastStage && item.condition[0][2] <= nowLeastQuality) {
                nowSuit = item.id;
            }
        })


        let nowConfig = excel.Equip_Suit[nowSuit];

        if (nowConfig) {//当前符合套装
            let qualityConfig = excel.Quality_quality[nowConfig.quality];
            this.NowNot.active = false;
            this.NowHave.active = true;
            this.NowTitle.string = this.title_format.replace('%s', nowConfig.name);
            this.NowTitle.color = math.color(qualityConfig.QualityColor);
            nowConfig.effect.forEach((item, index) => {
                let temp = this.NowAttr.children[index];
                if (!temp) {
                    temp = instantiate(this.NowAttr.children[0]);
                    temp.parent = this.NowAttr;
                }

                let attr = temp.getChildByPath('attr').getComponent(Label);
                let num = temp.getChildByPath('num').getComponent(Label);

                let attrConfig = excel.Attr_Attr[item[0]];
                attr.string = attrConfig.name;

                num.string = `${item[1] / 100}%`;
            })
        } else {
            this.NowNot.active = true;
            this.NowHave.active = false;
        }

        let nextConfig = excel.Equip_Suit[nowSuit + 1];
        if (nextConfig) {//当前符合套装
            let qualityConfig = excel.Quality_quality[nextConfig.quality];
            this.next.active = true;
            this.NextHave.active = true;
            this.NextTitle.string = this.title_format.replace('%s', nextConfig.name);
            this.NextTitle.color = math.color(qualityConfig.QualityColor);
            nextConfig.effect.forEach((item, index) => {
                let temp = this.NextAttr.children[index];
                if (!temp) {
                    temp = instantiate(this.NextAttr.children[0]);
                    temp.parent = this.NextAttr;
                }

                let attr = temp.getChildByPath('attr').getComponent(Label);
                let num = temp.getChildByPath('num').getComponent(Label);

                let attrConfig = excel.Attr_Attr[item[0]];
                attr.string = attrConfig.name;

                num.string = `${item[1] / 100}%`;
            })
        } else {
            this.NextHave.active = false;
            this.next.active = false;
        }
    }
}