import { _decorator, Component, macro, Node, tween, Vec3 } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_EquipInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_EquipInfo';
import { PB_t_ArrayAttr } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_ArrayAttr';
const { ccclass, property } = _decorator;

@ccclass('equipRed')
export class equipRed extends RedPointBase {
    private primePos: Vec3;
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "RedWallUp";
        this.list = ['player.equipSystem.equipIdMap.*'];
    }
    protected onLoad(): void {
        this.primePos = this.node.getPosition();

    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        let equipInfo: PB_t_EquipInfo = GM.player.equipSystem.equipInfoMap[this.id];
        let itemRow: excel.IItem_itemRow = excel.Item_item[equipInfo.equipCsvId];
        let postion = itemRow.position;
        let equip2Info: PB_t_EquipInfo = GM.player.equipSystem.equipInfoMap[GM.player.equipSystem.equipIdMap[postion]];
        let itemRow2 = excel.Item_item[equip2Info.equipCsvId];
        let equipAttack: number = itemRow.EquipAttr[0][1];
        let attack: number = itemRow2.EquipAttr[0][1];
        Object.values(equip2Info.refine).forEach((item: PB_t_ArrayAttr) => {
            if (item.AttrId == 102)
                equipAttack += item.AttrNum;
        });
        Object.values(equipInfo.refine).forEach((item: PB_t_ArrayAttr) => {
            if (item.AttrId == 102)
                attack += item.AttrNum;
        });
        if (equipAttack > attack) {
            this.unscheduleAllCallbacks();
            this.node.setPosition(this.primePos)
            this.playarrow();
            return 1;
        } else if (attack == equipAttack && (itemRow.Quality > itemRow2.Quality || itemRow.stage > itemRow2.stage)) {
            this.unscheduleAllCallbacks();
            this.node.setPosition(this.primePos)
            this.playarrow();
            return 1;
        }
        this.unscheduleAllCallbacks();
        return 0;
    }
    private playarrow() {

        // this.arrow.active = true;
        // 获取节点的初始位置
        let post = this.node.getPosition();
        let post2 = this.node.getPosition();
        post.y += 15;
        //post2.y -= 15;
        tween(this.node)
            .to(0.5, { position: post }, { easing: 'sineInOut' })
            .call(() => {
                // 动画完成一半时调用，准备移动到下方
                tween(this.node)
                    .to(0.5, { position: post2 }, { easing: 'sineInOut' })
                    .start(); // 开始下半部分的动画，并设置为循环
            }).start(); // 开始上半部分的动画
        this.schedule(() => {
            // 创建一个 tween 动作，将节点移动到上方
            this.node.setPosition(this.primePos);
            tween(this.node)
                .to(0.5, { position: post }, { easing: 'sineInOut' })
                .call(() => {
                    // 动画完成一半时调用，准备移动到下方
                    tween(this.node)
                        .to(0.5, { position: post2 }, { easing: 'sineInOut' })
                        .start(); // 开始下半部分的动画，并设置为循环
                }).start(); // 开始上半部分的动画
        }, 1, macro.REPEAT_FOREVER, 1);
    }
}



