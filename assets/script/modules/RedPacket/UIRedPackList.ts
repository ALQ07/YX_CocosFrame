import { _decorator, Button, Component, instantiate, Label, macro, Node } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { PB_t_redEnvelope } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_redEnvelope';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { UIHongBaosendUIArg } from './UIHongBaosend';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UIRedPackList')
export class UIRedPackList extends Component {
    @property(Node)
    /**红包集合 */
    private redPacketSet: Node = null;
    private RedPacket: Node = null;
    //节点表
    private redPacketMap: Map<number, Node> = new Map<number, Node>();
    //时间表
    private redPacketTimeMap: Map<number, { timeStamp: number, timeLabel: Label }> = new Map<number, { timeStamp: number, timeLabel: Label }>();
    private alreadyInit: boolean = false;
    @property(Node)
    /**没有红包展示 */
    private noRedPacketShow: Node = null;
    protected onEnable(): void {
        if (!this.alreadyInit) {
            this.RedPacket = instantiate(this.redPacketSet.children[0]);
            this.redPacketSet.removeAllChildren();
            this.schedule(this.updateAllTime, 1, macro.REPEAT_FOREVER);
            this.initAllRedPacket();
            this.ListenRedpacket();
            this.alreadyInit = true;
        }
    }
    //监听红包
    ListenRedpacket(): void {
        GM.EventMgr.Listen(['player.redEnvelope.myEnvelope.*'], (proto: number, data: IDataChange) => {
            if (data.mapDel == true) {
                let key: number = Number(data.key);
                this.redPacketMap.get(key).active = false;
                this.redPacketMap.delete(key);
                this.DecideRedPacketShow();
                return;
            }
            let redPacket: Node = instantiate(this.RedPacket);
            this.redPacketSet.addChild(redPacket);
            this.InitRedPacket(redPacket, GM.player.redEnvelope.myEnvelope[data.key].typeId, GM.player.redEnvelope.myEnvelope[data.new].endTime, Number(data.key));
            this.DecideRedPacketShow();
        }, this)
    }
    //判断无红包是否显示
    DecideRedPacketShow(): void {
        if (this.redPacketMap.size) {
            this.noRedPacketShow.active = false;
            return;
        }
        this.noRedPacketShow.active = true;
    }
    //初始化所有红包
    initAllRedPacket(): void {
        if (!GM.player.redEnvelope.myEnvelope) {
            this.DecideRedPacketShow();
            return;
        }
        let mineRedPacket: [string, PB_t_redEnvelope][] = Object.entries(GM.player.redEnvelope.myEnvelope);
        for (const [key, value] of mineRedPacket) {
            let redPacket: Node = instantiate(this.RedPacket);
            this.redPacketSet.addChild(redPacket);
            this.InitRedPacket(redPacket, value.typeId, value.endTime, Number(key));
        }
        this.DecideRedPacketShow();
    }
    //初始化红包
    InitRedPacket(redPacket: Node, rowId: number, endTime: number, key: number): void {
        let redPacketRow: excel.IHongBao_HongBaoRow = excel.HongBao_HongBao[rowId];
        this.redPacketMap.set(key, redPacket);
        this.SetRedPacketType(redPacket, redPacketRow.Type1);
        this.SetRedPacketName(redPacket, redPacketRow);
        this.SetRedPacketTime(redPacket, endTime, key);
        this.SetRedPacketClick(redPacket, rowId, redPacketRow.Type1, key);
    }
    //红包点击事件
    SetRedPacketClick(redPacket: Node, redPacketId: number, typeId: number, key: number): void {
        redPacket.on(Button.EventType.CLICK, () => {
            if (typeId == 2 && !(GM.player.guildSystem.guildBaseInfo ? GM.player.guildSystem.guildBaseInfo.guildId : 0)) {
                //没有公会
                Utils.ShowTip(excel.Message_mes[220001].message_zh_CN);
                return;
            }
            GM.UIMgr.Open(UIEnum.UIHongBaoSend, {
                redPacketId: redPacketId,
                key: key
            } as UIHongBaosendUIArg)
        })
    }
    //红包类型
    SetRedPacketType(redPacket: Node, typeId: number): void {
        switch (typeId) {
            case 1:
                redPacket.getChildByName('type1').active = true;
                break;
            case 2:
                redPacket.getChildByName('type2').active = true;
                break;
        }
    }
    //设置红包名称
    SetRedPacketName(redPacket: Node, redPacketRow: excel.IHongBao_HongBaoRow): void {
        let showName: Label = redPacket.getChildByName('name').getComponent(Label);
        let redPacketTypeRow: excel.IHongBao_TypeRow = excel.HongBao_Type[redPacketRow.Type2];
        let str: string = redPacketTypeRow.Content;
        if (redPacketRow.Value) {
            str = str.replace('%d', redPacketRow.Value.toString());
        }
        showName.string = str;
    }
    //设置红包时间
    SetRedPacketTime(redPacket: Node, timeStamp: number, key: number): void {
        let timeLabel: Label = redPacket.getChildByName('time').getComponent(Label);
        let residutime: number = timeStamp - GM.Network.GetServerTime();
        this.redPacketTimeMap.set(key, { timeStamp: timeStamp, timeLabel: timeLabel });
        this.SetTime(residutime, timeLabel);
    }
    //设置时间
    SetTime(residueTime: number, timeLabel: Label): void {

        let day: number = Math.floor(residueTime / (24 * 60 * 60));
        residueTime -= day * 24 * 60 * 60;
        let hour: number = Math.floor(residueTime / (60 * 60));
        residueTime -= hour * 60 * 60;
        let minute: number = Math.floor(residueTime / (60));
        if (day) {
            if (hour) {
                timeLabel.string = `${day}天${hour}小时`
            } else {
                timeLabel.string = `${day}天`
            }
            return;
        }
        if (hour) {
            if (minute) {
                timeLabel.string = `${hour}小时${minute}分钟`
            } else {
                timeLabel.string = `${hour}小时`
            }
            return;
        }
        timeLabel.string = `${minute > 0 ? minute : 1}分钟`
    }
    //更新所有时间
    updateAllTime(): void {
        if (!this.redPacketMap.size) {
            //不存在计时
            return;
        }
        for (let [key, value] of this.redPacketTimeMap.entries()) {
            let serverTime: number = GM.Network.GetServerTime();
            let residueTime: number = value.timeStamp - serverTime;
            if (residueTime > 0) {
                this.SetTime(residueTime, value.timeLabel);
                continue;
            }
            //时间超过了
            this.redPacketTimeMap.delete(key);
            this.redPacketMap.get(key).active = false;
            this.redPacketMap.delete(key)
        }
    }
}


