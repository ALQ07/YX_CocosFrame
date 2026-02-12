import { _decorator, Component, Node } from 'cc';
import { eRedPointState, eRedPointType, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { PlayerSkinSaveActive } from './PlayerSkinSaveActive';
const { ccclass, property } = _decorator;

@ccclass('PlayerSkillSignalRed')
export class PlayerSkillSignalRed extends RedPointBase {
    SkinId: number;
    constructor() {
        super();
        this.type = eRedPointType.Normal;
        this.redName = "PlayerSkillSignalRed";
        this.list = ['RemovePlayerTip', 'AddPlayerTip']
    }
    Init(SkinId: number) {
        this.SkinId = SkinId;
    }
    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        if (PlayerSkinSaveActive.HaveSingalState(this.SkinId)) {
            return 1
        }
        return 0;
    }
}


