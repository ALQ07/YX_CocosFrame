import { _decorator, Button, Component, instantiate, Label, Layout, Node, ProgressBar, ScrollView, Toggle, UITransform, Vec2, Vec3 } from 'cc';
import GM from '../../../GM/GM';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { UIEnum } from '../../../GM/UIMgr/UIList';
const { ccclass, property } = _decorator;
interface NeedComponent {
    name: Label;
    progress: ProgressBar;
    progressNum: Label;
    getAward: Label;
}

@ccclass('UITeamNewFire')
export class UITeamNewFire extends Component {
    private newFireSet: Node;
    private newFireSignalShow: Node;
    private saveNewFiewShow: { [index: string]: NeedComponent } = {};//已经初始化的节点所需要的组件
    private supportNode: Node;
    private prevIndex: number = 21001;//将要显示的下个节点
    private nextIndex: number;  //关卡索引
    private extraLength: number = 0; //存储的额外移动
    private signalHeight: number; //节点的单个高度
    private allSignalInternalHeight: number; //节点和间隔所占高度
    private allLength: number = 0;  //全部节点所占高度
    private maxLength: number;//最大宽度
    private minLength: number;//最小宽度
    private internalHeight: number = 12;
    private prevHeight: number;/**上个移动子节点的坐标 */
    private initialpos: number;
    private showHeight: number;  //可以看的界面高度
    private newFireRecord: { [index: number]: number } = {};
    private allAward: number;
    private alreadyInit: boolean = false;

    protected onLoad(): void {
        this.newFireSet = this.node.getChildByPath("ScrollView/view/content")
        this.newFireSignalShow = this.newFireSet.children[0];
        this.newFireSet.removeAllChildren();
        this.showHeight = this.node.getChildByPath("ScrollView/view").getComponent(UITransform).height;
        this.signalHeight = this.newFireSignalShow.getComponent(UITransform).height;
        this.prevHeight = this.newFireSet.getPosition().y;
        this.initialpos = this.newFireSet.getPosition().y;
        this.allSignalInternalHeight = this.signalHeight + this.internalHeight;



    }
    start() {
        this.InitData();
        this.SetNewFire();
        this.HaveFireMoney();
        this.SetCloseButton();
        this.SetNewFireShopButton();
    }
    //初始化网络数据
    InitData(): void {
        GM.Network.SendMsg(11721, {
            op: 5,
            lv: 3,
            partner: [0]
        }, (proto, data: any) => {
            this.newFireRecord = data.checkPoint;
            this.allAward = data.total;
            this.InitAllnewFire();
            this.SetAwardLimit();
            this.alreadyInit = true;
        }, this)
    }
    update(deltaTime: number) {
        if (!this.alreadyInit) {
            //未初始化完成
            return;
        }
        let curpos: number = this.newFireSet.getPosition().y;
        if (this.prevHeight == curpos) {
            return;
        }
        if (curpos < this.prevHeight) {
            // //下拉
            this.ViewMoveUp(curpos);
        } else if (curpos > this.prevHeight) {
            //上拉
            this.ViewMoveDown(curpos);
        }
        //排除干扰
        if (curpos + 0.0001 < this.minLength) {
            this.prevHeight = this.minLength;
            this.extraLength = 0;
            return;
        }
        if (curpos - 0.0001 > this.maxLength) {
            this.prevHeight = this.maxLength;
            //重置额外长度，只能够上移，所以上面的超出不用记载
            this.extraLength = 0;
            return;
        }
        this.prevHeight = curpos;
    }
    //界面上移时位置操作
    ViewMoveUp(curPos: number): void {
        let upFlag: boolean = this.extraLength > 0;
        if (curPos <= this.minLength) {
            curPos = this.minLength;
            if (this.prevHeight <= curPos) {
                return;
            }
        }
        if (curPos >= this.maxLength) {
            return;

        }
        let curInternal: number = curPos - this.prevHeight;//负数
        let Allinternal: number = curInternal + this.extraLength;
        if (Allinternal < 0 && upFlag) {
            //直接下移,需要主动向上移动一个节点
            Allinternal += -this.allSignalInternalHeight
        }
        else if (Allinternal > -this.allSignalInternalHeight) {
            this.extraLength += curInternal;
            //没有移动整个节点
            return;
        }
        let changeIndex: number = (-Allinternal / this.allSignalInternalHeight) | 0;
        this.extraLength = Allinternal + changeIndex * this.allSignalInternalHeight;
        //进行移动操作
        let lastIndex: number = this.newFireSet.children.length - 1;
        for (let i = 0; i < changeIndex; ++i) {
            if (this.prevIndex < 21001) {
                //顶部到页面的一个节点的距离不移动
                return;
            }
            let signalNewFire: Node = this.newFireSet.children[lastIndex];
            signalNewFire.removeFromParent();
            this.newFireSet.insertChild(signalNewFire, 0);
            this.InitSignalShow(signalNewFire, this.prevIndex, signalNewFire.name);
            //更新关卡索引
            this.prevIndex--;
            this.nextIndex--;
        }
    }
    //界面下移时位置操作
    ViewMoveDown(curPos: number): void {
        let downFlag: boolean = this.extraLength < 0;
        if (curPos <= this.minLength) {
            //无需操作
            return;
        }
        if (curPos >= this.maxLength) {
            curPos = this.maxLength;
            if (this.prevHeight >= curPos) {
                return;
            }
            //处理从页面滑倒最底部的时候的处理
        }
        let curInternal: number = curPos - this.prevHeight;
        let Allinternal: number = curInternal + this.extraLength;
        if (Allinternal > 0 && downFlag) {
            //直接上移,主动上移一个节点
            Allinternal += this.allSignalInternalHeight
        }
        else if (Allinternal < this.allSignalInternalHeight) {
            //没有移动整个节点
            this.extraLength += curInternal;
            return;
        }
        let changeIndex: number = (Allinternal / this.allSignalInternalHeight) | 0;
        //将没有移动完整个节点的距离储存
        this.extraLength = Allinternal - changeIndex * this.allSignalInternalHeight;
        //进行移动操作
        for (let i = 0; i < changeIndex; ++i) {
            if (this.nextIndex > GM.player.playerInfo.eliteBattleIndex) {
                return;
            }
            let signalNewFire: Node = this.newFireSet.children[0];
            signalNewFire.removeFromParent();
            this.newFireSet.addChild(signalNewFire);
            this.InitSignalShow(signalNewFire, this.nextIndex, signalNewFire.name);
            //更新关卡索引
            this.prevIndex++;
            this.nextIndex++;
        }
    }
    ChangePos(changeNode: Node, changeY: number): void {
        let pos: Vec3 = changeNode.getPosition();
        pos.y += changeY;
        changeNode.setPosition(pos);

    }
    //初始化页面最大可展示的薪火数据
    InitAllnewFire(): void {
        let showCount: number = Math.ceil(this.showHeight / this.signalHeight) + 1;
        let beginSceneId: number = 21001;
        let internal: number = (GM.player.playerInfo.eliteBattleIndex ? GM.player.playerInfo.eliteBattleIndex : 21001) - 21001 + 1;//包含21001
        internal > 0 ? internal : internal = 0;
        this.allLength = internal * this.allSignalInternalHeight;
        this.maxLength = this.allLength - (this.showHeight / 2);
        this.minLength = this.showHeight / 2;
        this.newFireSet.getComponent(UITransform).height = this.allLength;
        if (showCount > internal) {
            //
            showCount = internal;
        }
        for (let i = 0; i < showCount; ++i, ++beginSceneId) {
            let newFireShow: Node = instantiate(this.newFireSignalShow);
            this.newFireSet.addChild(newFireShow);
            newFireShow.name = i.toString();
            this.saveNewFiewShow[i] = {
                name: newFireShow.getChildByName("name").getComponent(Label),
                progress: newFireShow.getChildByName("ProgressBar").getComponent(ProgressBar),
                progressNum: newFireShow.getChildByPath("ProgressBar/num").getComponent(Label),
                getAward: newFireShow.getChildByPath("layout/num").getComponent(Label)
            };
            this.InitSignalShow(newFireShow, beginSceneId, newFireShow.name);
        }
        this.nextIndex = beginSceneId;
    }
    InitSignalShow(newFireShow: Node, itemId: number, index: string): void {
        let excelRow: excel.IScene_SceneRow = excel.Scene_Scene[itemId]
        this.SetPostion(newFireShow, itemId);
        this.SetSceneName(excelRow, index);
        this.SetAward(excelRow, index);
        this.SetProgress(excelRow, index);
    }
    //设置当前展示的位置
    SetPostion(newFireShow: Node, itemId: number): void {
        let index: number = itemId - 21001;
        newFireShow.setPosition(new Vec3(newFireShow.position.x, -(index * this.allSignalInternalHeight/**上方的个数长度 */ + this.signalHeight / 2/*自身的位置 */), newFireShow.position.z));
    }
    //关卡信息
    SetSceneName(excelRow: excel.IScene_SceneRow, index: string): void {
        this.saveNewFiewShow[index].name.string = excelRow.scene_order.toString() + '.' + excelRow.Scene_name + "-精英";
    }
    //获得物品
    SetAward(excelRow: excel.IScene_SceneRow, index: string): void {
        this.saveNewFiewShow[index].getAward.string = excelRow.TeamReward[0][1].toString();
    }
    //进度条进度
    SetProgress(excelRow: excel.IScene_SceneRow, index: string): void {
        let haveAward: number = this.newFireRecord[excelRow.Scene_id] ? this.newFireRecord[excelRow.Scene_id] : 0;
        let limitAward: number = excelRow.RewardLimit;
        let percent: number = haveAward / limitAward;
        this.saveNewFiewShow[index].progress.progress = percent >= 1 ? 1 : percent;
        this.saveNewFiewShow[index].progressNum.string = haveAward.toString() + '/' + limitAward.toString();
    }
    SetCloseButton(): void {
        let closeBtn: Node = this.node.getChildByPath("btn_close");
        closeBtn.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Close(this.node);
        })
    }
    //勾选薪火之证
    SetNewFire(): void {
        let check: Node = this.node.getChildByName("Toggle");
        let checkToggle: Toggle = check.getComponent(Toggle);
        checkToggle.isChecked = GM.player.checkPoint.isOnlyFire ? true : false;
        check.on('toggle', () => {
            let select: number = checkToggle.isChecked ? 1 : 0;
            GM.Network.SendMsg(11721, {
                op: 5,
                lv: select,
                partner: [0]
            }, (proto, data: any) => {
            }, this)
        })

    }
    //获得限制
    SetAwardLimit(): void {
        let getAward: Label = this.node.getChildByPath('todayLimit/num').getComponent(Label);
        getAward.string = this.allAward.toString() + '/' + excel.Constant_constant[45].Value1.toString();
    }
    //已有的薪火币
    HaveFireMoney(): void {
        let haveMoney: Label = this.node.getChildByPath("CoinBox/coin1/num").getComponent(Label);
        let itemId: number = excel.Scene_Scene[21001].TeamReward[0][0];
        let money: number = GM.player.bagMap[itemId] ? GM.player.bagMap[itemId].itemNum : 0;
        haveMoney.string = money.toString();
        GM.EventMgr.Listen(['player.bagMap.' + itemId.toString() + '.itemNum'], () => {
            haveMoney.string = GM.player.bagMap[itemId].itemNum.toString();
        }, this)

    }
    //打开薪火商城
    SetNewFireShopButton(): void {
        let newFireShop: Node = this.node.getChildByName("btn_shop");
        newFireShop.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UITeamNewFireShop);
        })

    }
}


