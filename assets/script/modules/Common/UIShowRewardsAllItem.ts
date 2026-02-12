import { _decorator, Component, instantiate, Label, Layout, Node, tween, Tween, UITransform, Vec3, Widget } from 'cc';
import { UIComponent } from '../../../GM/UIMgr/UIComponent';
import { Goods } from './Item/Goods';
import { pb } from '../../../GM/Protobuf/pb';
import { IGemTip } from '../Equipment/UIGemDetailsTip';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import Utils, { SpriteType } from 'db://assets/GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UIShowRewardsAllItem')
export class UIShowRewardsAllItem extends Component {
    private Content: Node;
    private bg_big: Node;
    private bg_small: Node;
    private itemPar: Node;
    private count: number = 0

    protected onLoad(): void {

        this.bg_big = this.node.getChildByPath('bg');
        this.bg_small = this.node.getChildByPath('bg_s');
        this.itemPar = this.node.getChildByPath('CoinBox');
        GM.AudioMgr.playOneShot(`SoundRes/UI/恭喜获得`); //播放音效
    }

    protected start(): void {
        const arg: pb.Rewards = this.node.getComponent(UIComponent).arg.player.reward;
        let count = 0;
        let itemLength = 0; //道具数量
        let itemArr: number[] = [];
        arg.normal.forEach((item) => {
            if (itemArr.indexOf(item.itemId) == -1) {
                itemArr.push(item.itemId);
                itemLength++;
            }
        });
        count += itemLength;
        count += arg.gem.length;
        count += arg.equip.length;
        count += arg.chip.length;
        this.count = count;
        if (count <= 5) {
            this.bg_big.active = false;
            this.bg_small.active = true;
            this.Content = this.node.getChildByPath('bg_s/ScrollView/view/content');
        } else {
            this.bg_big.active = true;
            this.bg_small.active = false;
            this.Content = this.node.getChildByPath('bg/ScrollView/view/content');
        }

        let index = 0;

        let normalRewards: { [key: number]: number } = {};

        arg.normal.forEach((item) => {
            if (normalRewards[item.itemId]) {
                normalRewards[item.itemId] += item.itemNum as number;
            } else {
                normalRewards[item.itemId] = item.itemNum as number;
            }

        });

        let hasGood = false;
        let hasDaoJin = false
        let hasTiLi = false
        Object.keys(normalRewards).forEach(key => {
            let temp = this.Content.children[index++];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                this.Content.addChild(temp);
            }
            if (parseInt(key) == 1002) {
                hasGood = true
            }
            if (parseInt(key) == 1001) {
                hasDaoJin = true
            }
            if (parseInt(key) == 1003) {
                hasTiLi = true
            }
            temp.active = true;
            temp.getComponent(Goods).init(parseInt(key), { num: normalRewards[key], showRewardAni: true, });
        })
        this.itemPar.active = hasGood
        arg.gem.forEach(item => {
            let temp = this.Content.children[index++];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                this.Content.addChild(temp);
            }
            temp.active = true;

            let info = item;
            let goodId = info.qualityId;
            let data: IGemTip = { goodId: goodId, num: 1, gemId: info.gemId, position: info.position }

            temp.getComponent(Goods).init(goodId, {
                num: item.num as number, gemPos: info.position, showRewardAni: true, onClick: () => {
                    GM.UIMgr.Open(UIEnum.UIGemDetailsTip, data);
                }
            });
        })

        arg.equip.forEach(one => {
            let temp = this.Content.children[index++];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                this.Content.addChild(temp);
            }
            temp.active = true;

            let info = one;
            const item = excel.Item_item[info.equipCsvId];
            temp.getComponent(Goods).init(info.equipCsvId, {
                num: 1,
                stage: item.stage,
                showRewardAni: true,
                onClick: () => {
                    GM.UIMgr.Open(UIEnum.UIEquipmentDetailsSelf, { uuid: info.equipId } as any);
                }
            });

        })

        arg.chip.forEach(one => {
            let temp = this.Content.children[index++];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                this.Content.addChild(temp);
            }
            temp.active = true;

            let info = one
            const item = excel.Item_item[info.csvId];
            temp.getComponent(Goods).init(info.csvId, {
                num: false,
                level: info.lv,
                showRewardAni: true,
                onClick: () => {
                    GM.UIMgr.Open(UIEnum.UIMechaChipOne, { mechaId: 0, chipUid: info.uniteId, type: 0 } as any);
                }
            });
        })

        this.adjustContentLayout();
        let itemId = [1001, 1002, 1003]
        for (let n = 0; n < this.itemPar.children.length; n++) {
            this.itemPar.children[n].getChildByPath('num').getComponent(Label).string = GM.player.bagMap.Get(itemId[n]).itemNum.toString();
            let icon = this.itemPar.children[n].getChildByPath('icon')
            Utils.setSpriteFrame(icon, excel.Item_item[itemId[n]].Icon, SpriteType.icon)
        }
        if (hasDaoJin) {
            this.scheduleOnce(() => {
                this.flyItem(this.node.getChildByPath('flyNode1'), 0)
            }, 0.7)
        }
        if (hasGood) {
            this.scheduleOnce(() => {
                this.flyItem(this.node.getChildByPath('flyNode'), 1)
            }, 0.7)
        }
        if (hasTiLi) {
            this.scheduleOnce(() => {
                this.flyItem(this.node.getChildByPath('flyNode2'), 2)
            }, 0.7)
        }
    }

    private flyItem(flyParent: Node, itemIndex: number) {
        let itemId = [1001, 1002, 1003]
        let starPos = null
        let child = null
        for (let k = 0; k < this.Content.children.length; k++) {
            if (this.Content.children[k].getComponent(Goods).getIiemId() == itemId[itemIndex]) {
                child = this.Content.children[k]
                starPos = flyParent.getComponent(UITransform).convertToNodeSpaceAR(child.getWorldPosition())
            }
        }
        let iconNode = this.itemPar.children[itemIndex].getChildByPath('icon')
        let temp = null;
        let endWordPos = iconNode.getWorldPosition()
        let endNodePos = flyParent.getComponent(UITransform).convertToNodeSpaceAR(endWordPos)
        let deleteTime = 0.2
        let baseX = 0
        let paseY = 0
        for (let i = 0; i < 9; i++) {
            temp = instantiate(iconNode);
            temp.active = true
            temp.parent = flyParent
            Utils.setSpriteFrame(temp, excel.Item_item[itemId[itemIndex]].Icon, SpriteType.icon)
            baseX = Math.random() * (50 + 50 + 1) - 50
            paseY = Math.random() * (50 + 50 + 1) - 50
            temp.setPosition(starPos.x + baseX, starPos.y + paseY)
            temp.scale = new Vec3(1, 1, 1)
        }
        for (let j = 0; j < flyParent.children.length; j++) {
            deleteTime += 0.2
            this.scheduleOnce(() => {
                tween(flyParent.children[j])
                    .to(0.2, { position: endNodePos })
                    .call(() => {
                        flyParent.children[j].active = false
                        flyParent.children[j].destroy()
                        Tween.stopAllByTarget(iconNode)
                        tween(iconNode)
                            .to(0.1, { scale: new Vec3(1.2, 1.2, 1.2) })
                            .to(0.1, { scale: new Vec3(1, 1, 1) })
                            .start()
                    })
                    .start()
            }, deleteTime)
        }
    }

    private adjustContentLayout(): void {
        const layout = this.Content.getComponent(Layout);
        if (!layout) return;
        if (this.Content.children.length <= 5) {
            layout.type = Layout.Type.HORIZONTAL;
        } else {
            layout.type = Layout.Type.GRID;
        }
    }
}


