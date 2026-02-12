import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { PlayerSkinAllRed } from '../PlayerSkin/PlayerSkinAllRed';
import { SoldierAllRed } from '../Soldier/SoldierAllRed';
import { Sperar2 } from '../RedPointList/Sperar2';
import { RedEquipUp } from '../RedPacket/RedEquipUp';
import { Gem2 } from '../RedPointList/Gem2';
import { equipAllRed } from '../RedPacket/equipAllRed';
import { ItemAllred } from '../RedPacket/ItemAllred';
import { Gem3 } from '../RedPointList/Gem3';
const { ccclass, property } = _decorator;

@ccclass('RoleRedPoint')
export class RoleRedPoint extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "RoleRedPoint";
        this.list = [[Sperar2], [RedEquipUp], [Gem3], [equipAllRed], [ItemAllred]];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}

