import { _decorator, Component, Node, sp } from 'cc';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
const { ccclass, property } = _decorator;

@ccclass('UIOpen')
export class UIOpen extends Component {
    private Bg: sp.Skeleton;

    protected onLoad(): void {
        this.Bg = this.node.getChildByPath("Bg").getComponent(sp.Skeleton);

        // this.Bg.setEndListener((trackEntry: sp.spine.TrackEntry) => {
        //     if (trackEntry.animation.name === 'Loading2') {
        this.scheduleOnce(() => {
            GM.UIMgr.Open(UIEnum.UIHome);
        }, 2);
        this.scheduleOnce(() => {
            GM.UIMgr.Close(this.node);
        }, 4);
        //     }
        // });
    }
    start() {
        this.Bg.setAnimation(0, 'Loading2', false);
    }

    update(deltaTime: number) {

    }
}


