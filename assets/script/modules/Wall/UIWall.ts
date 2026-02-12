import { _decorator, Button, Component, Node } from 'cc';
const { ccclass, property } = _decorator;
import GM from '../../../GM/GM';

enum WallIndex {
    Up = 0,
    Skin = 1,
    Skill = 2
}


@ccclass('UIWall')
export class UIWall extends Component {


    private wallUpView: Node;//建设
    private wallSkinView: Node;//外观
    private wallSkillView: Node;//技能

    private wallEscBtn: Node;
    private wallJiansheBtn: Node;
    private wallWaiguanBtn: Node;
    private wallJinengBtn: Node;

    private wallJiansheBtnSelect: Node;
    private wallWaiguanBtnSelect: Node;
    private wallJinengBtnSelect: Node;

    private isIndex: number = 0;

    protected onLoad(): void {
        this.wallUpView = this.node.getChildByPath("WallView/WallUp");
        this.wallSkinView = this.node.getChildByPath("WallView/WallSkin");
        this.wallSkillView = this.node.getChildByPath("WallView/WallSkill");

        this.wallEscBtn = this.node.getChildByPath("WallView/bttbg/btn_esc");
        this.wallJiansheBtn = this.node.getChildByPath("WallView/bttbg/btn_jianshe");
        this.wallWaiguanBtn = this.node.getChildByPath("WallView/bttbg/btn_waiguan");
        this.wallJinengBtn = this.node.getChildByPath("WallView/bttbg/btn_jineng");

        this.wallJiansheBtnSelect = this.wallJiansheBtn.getChildByName("btn_select");
        this.wallWaiguanBtnSelect = this.wallWaiguanBtn.getChildByName("btn_select");
        this.wallJinengBtnSelect = this.wallJinengBtn.getChildByName("btn_select");

        this.isIndex = WallIndex.Up;
    }


    start() {
        this.initClick();
    }

    initClick() {

        this.wallEscBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        });

        this.wallJiansheBtn.on(Button.EventType.CLICK, () => {
            this.jumpPage(WallIndex.Up);
        });

        this.wallWaiguanBtn.on(Button.EventType.CLICK, () => {
            this.jumpPage(WallIndex.Skin);
        });

        this.wallJinengBtn.on(Button.EventType.CLICK, () => {
            this.jumpPage(WallIndex.Skill);
        });

    }

    jumpPage(index: number) {
        this.isIndex = index;
        switch (index) {
            case WallIndex.Up:
                this.wallUpView.active = true;
                this.wallSkillView.active = false;
                this.wallSkinView.active = false;
                this.wallJiansheBtnSelect.active = true;
                this.wallWaiguanBtnSelect.active = false;
                this.wallJinengBtnSelect.active = false;
                break;
            case WallIndex.Skin:
                this.wallSkinView.active = true;
                this.wallUpView.active = false;
                this.wallSkillView.active = false;
                this.wallJiansheBtnSelect.active = false;
                this.wallWaiguanBtnSelect.active = true;
                this.wallJinengBtnSelect.active = false;
                break
            case WallIndex.Skill:
                this.wallSkillView.active = true;
                this.wallUpView.active = false;
                this.wallSkinView.active = false;
                this.wallJiansheBtnSelect.active = false;
                this.wallWaiguanBtnSelect.active = false;
                this.wallJinengBtnSelect.active = true;
                break
        }
    }


    update(deltaTime: number) {

    }
}


