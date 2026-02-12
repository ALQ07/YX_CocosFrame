import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import { Guild4 } from './Guild4';
import { Guild5 } from './Guild5';
const { ccclass, property } = _decorator;
/**
 * 军团挑战-奖励红点
 */
@ccclass('RPL Guild3')
export class Guild3 extends RedPointBase {
    constructor() {
        super();
        this.redName = "Guild3";
        this.list = [
            [Guild4],
            [Guild5]
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}