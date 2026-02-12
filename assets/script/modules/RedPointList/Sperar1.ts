import { _decorator, Component, Node } from 'cc';
import { eRedPointState, RedPointBase } from '../../../GM/RedPointMgr/RedPointBase';
import { EventID } from '../../../GM/EventMgr/EventMgr';
import { IDataChange } from '../../../GM/DataMgr/PlayerMgr/PlayerMgr';
import GM from '../../../GM/GM';
import { Sperar2 } from './Sperar2';
import { Sperar4 } from './Sperar4';
const { ccclass, property } = _decorator;

/**枪械总红点 */
@ccclass('RPL Sperar1')
export class Sperar1 extends RedPointBase {
    Init() {
        this.redName = "Sperar1";
        this.list = [
            [Sperar2],
            [Sperar4]
        ];
    }

    public OnListenDataChange(key: EventID, data: any, changeList: IDataChange[]): eRedPointState {
        return 0;
    }
}


