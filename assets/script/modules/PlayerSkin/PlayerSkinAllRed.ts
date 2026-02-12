import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { PlayerSkinRed } from './PlayerSkinRed';
import { PlayerSkillRed } from './PlayerSkillRed';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
const { ccclass, property } = _decorator;

@ccclass('PlayerSkinAllRed')
export class PlayerSkinAllRed extends RedPointBase {
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "PlayerSkinAllRed";
        this.list = [[PlayerSkinRed], [PlayerSkillRed]];
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}
