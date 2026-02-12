import { _decorator, CCInteger, Component, Node } from 'cc';
import GM from '../../../GM/GM';
import { EventList } from '../../../GM/EventMgr/EventList';
const { ccclass, property } = _decorator;

@ccclass('GuideNode')
export class GuideNode extends Component {
    @property({ tooltip: "引导ID列表", type: [CCInteger] })
    private guideIds: number[] = [];

    start() {
        this.init();
    }

    init() {
        if (this.guideIds) {
            this.guideIds.forEach((id) => {
                try {
                    if (!GM.GuideMgr.guideMap[id].state) {
                        GM.GuideMgr.guideMap[id].node = this.node;
                        GM.EventMgr.Emit(EventList.GUIDE_NODE_READY);
                    } 
                } catch (e) { 
                    console.error(`【guideId:${id}】`, e);
                }
            });
        }
    }

    update(deltaTime: number) {

    }
}

