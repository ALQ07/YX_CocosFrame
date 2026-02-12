import { _decorator, Button, Component, Label, macro, Node, Sprite } from 'cc';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { ShowTabData } from '../Common/ShowTab/UIShowTab';
import Utils from '../../../GM/Utils/Utils';
import { EnergyRed } from '../Energy/EnergyRed';
import { EventList } from '../../../GM/EventMgr/EventList';
import { excel } from 'db://assets/GM/DataMgr/ExcelData/excel';
import { UIRankUIArg } from '../Rank/UIRank';
const { ccclass, property } = _decorator;

@ccclass('UIBase')
export class UIBase extends Component {
    private btn_random: Node;//随机事件按钮
    private randomTime: Label;
    private fuc_Shitang: Node;//食堂按钮
    private fuc_Yanjiusuo: Node;//研究所按钮
    private fuc_Jiuguan: Node;
    private fuc_experience: Node;
    private fuc_Fangxian: Node;//防线按钮
    private fuc_Paihangbang: Node;//排行榜按钮
    private fuc_XunHuantiaozhan: Node;//循环挑战按钮
    protected onLoad(): void {
        this.btn_random = this.node.getChildByName("btn_random");
        this.randomTime = this.btn_random.getChildByName("Time").getComponent(Label);
        this.fuc_Shitang = this.node.getChildByPath("ScrollView/view/bg/fuc_Shitang");
        this.fuc_Yanjiusuo = this.node.getChildByPath("ScrollView/view/bg/fuc_Yanjiusuo");
        this.fuc_Jiuguan = this.node.getChildByPath("ScrollView/view/bg/fuc_Jiuguan");
        this.fuc_Fangxian = this.node.getChildByPath("ScrollView/view/bg/fuc_Fangxian");
        this.fuc_experience = this.node.getChildByPath('ScrollView/view/bg/fuc_experience')
        this.fuc_Paihangbang = this.node.getChildByPath('ScrollView/view/bg/fuc_Paihangbang')
        this.fuc_XunHuantiaozhan = this.node.getChildByPath('ScrollView/view/bg/fuc_XunHuantiaozhan')
    }
    start() {
        this.InitRandomEvent();
        this.InitCanteenButton();
    }

    protected onEnable(): void {
        //刷新随机事件时间
        this.InitRandomEventCountDown();
        this.showBtnIn()
    }
    /**初始化随机事件 */
    InitRandomEvent(): void {
        //监听随机事件
        GM.EventMgr.Listen(["player.playerInfo.randomEvent"], (proto, data: any) => {
            this.RefreshRandomEvent();
        }, this)
        this.InitRandomEventCountDown();
        this.schedule(this.InitRandomEventCountDown, 1, macro.REPEAT_FOREVER);
        this.InitRandomEventButton();
        this.RefreshRandomEvent();
        this.fuc_Yanjiusuo.on(Button.EventType.CLICK, this.YanJiuSuoBtnClick, this);
        this.fuc_Jiuguan.on(Button.EventType.CLICK, this.JiuGuanBtnClick, this);
        // this.fuc_Fangxian.on(Button.EventType.CLICK, this.FangxianBtnClick, this);
        this.fuc_experience.on(Button.EventType.CLICK, this.ExperienceBtnClick, this)
        this.fuc_Paihangbang.on(Button.EventType.CLICK, this.PaihangbangBtnClick, this)
        this.fuc_XunHuantiaozhan.on(Button.EventType.CLICK, this.XunHuantiaozhan, this)
    }
    /**初始化随机事件按钮 */
    InitRandomEventButton(): void {
        this.btn_random.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UIRandomEvent);
        })
    }
    /**刷新随机事件状态 */
    RefreshRandomEvent(): void {
        if (GM.player.playerInfo.randomEvent.length < 1) {
            //没有随机事件
            this.btn_random.active = false;
            return;
        }
        //此时存在随机事件
        this.btn_random.active = false;
    }
    /*
     *初始化食堂 
     * 按钮
    */
    InitCanteenButton(): void {
        const data = GM.player.playerInfo
        const yaoChiCfg = excel.Fuction_function[6]
        if (data.level < yaoChiCfg.condition_num[0]) {
            const mesCfg = excel.Message_mes[100010]
            Utils.ShowTip(mesCfg.message_zh_CN.replace('%d', yaoChiCfg.condition_num[0].toString()))
            return
        }
        //初始化食堂红点
        this.fuc_Shitang.on(Button.EventType.CLICK, () => {
            GM.UIMgr.Open(UIEnum.UISavedEnergy)
        })
    }

    /**研究所按钮事件 */
    YanJiuSuoBtnClick() {
        const playerData = GM.player.playerInfo
        const cfg = excel.Fuction_function[7]
        if (playerData.level < cfg.condition_num[0]) {
            const mesCfg = excel.Message_mes[100010]
            Utils.ShowTip(mesCfg.message_zh_CN.replace('%d', cfg.condition_num[0].toString()))
            return
        }
        let data: ShowTabData = {
            titleNames: '万象妖阙',
            tabNames: ['小怪', '精英', '首领'],
            views: [UIEnum.UIResearchLaboratory],
            defaultSelectTabIndex: 0,
            otherData: null
        };
        GM.UIMgr.Open(UIEnum.UIResShowTab, data as any);
    }

    JiuGuanBtnClick() {
        const data = GM.player.playerInfo
        const cfg = excel.Fuction_function[15]
        if (data.level < cfg.condition_num[0]) {
            const mesCfg = excel.Message_mes[100010]
            Utils.ShowTip(mesCfg.message_zh_CN.replace('%d', cfg.condition_num[0].toString()))
            return
        }
        GM.UIMgr.Open(UIEnum.UIPub);
    }

    private showBtnIn() {
        const data = GM.player.playerInfo
        const yaoChiCfg = excel.Fuction_function[6]
        const wanXiangYaoGeCfg = excel.Fuction_function[7]
        const sanQianJieCfg = excel.Fuction_function[9]
        const zhuXieBangCfg = excel.Fuction_function[8]
        const zaiXinGeCfg = excel.Fuction_function[15]
        this.fuc_Paihangbang.getChildByPath('TitleBgweijiesuo').active = data.level < zhuXieBangCfg.condition_num[0]
        this.fuc_Paihangbang.getChildByPath('TitleBgyijiesuo').active = !(data.level < zhuXieBangCfg.condition_num[0]);
        this.fuc_Paihangbang.getComponent(Sprite).grayscale = data.level < zhuXieBangCfg.condition_num[0]
        this.fuc_Jiuguan.getChildByPath('TitleBgweijiesuo').active = data.level < zaiXinGeCfg.condition_num[0]
        this.fuc_Jiuguan.getChildByPath('TitleBgyijiesuo').active = !(data.level < zaiXinGeCfg.condition_num[0])
        this.fuc_Jiuguan.getComponent(Sprite).grayscale = data.level < zaiXinGeCfg.condition_num[0]
        this.fuc_experience.getChildByPath('TitleBgweijiesuo').active = data.level < sanQianJieCfg.condition_num[0]
        this.fuc_experience.getChildByPath('TitleBgyijiesuo').active = !(data.level < sanQianJieCfg.condition_num[0])
        this.fuc_experience.getComponent(Sprite).grayscale = data.level < sanQianJieCfg.condition_num[0]
        this.fuc_Yanjiusuo.getChildByPath('TitleBgweijiesuo').active = data.level < wanXiangYaoGeCfg.condition_num[0]
        this.fuc_Yanjiusuo.getChildByPath('TitleBgyijiesuo').active = !(data.level < wanXiangYaoGeCfg.condition_num[0])
        this.fuc_Yanjiusuo.getComponent(Sprite).grayscale = data.level < wanXiangYaoGeCfg.condition_num[0]
        this.fuc_Shitang.getChildByPath('TitleBgweijiesuo').active = data.level < yaoChiCfg.condition_num[0]
        this.fuc_Shitang.getChildByPath('TitleBgyijiesuo').active = !(data.level < yaoChiCfg.condition_num[0])
        this.fuc_Shitang.getComponent(Sprite).grayscale = data.level < yaoChiCfg.condition_num[0]
    }

    FangxianBtnClick() {
        // const data = GM.player.playerInfo
        // const cfg = excel.Fuction_function[24]
        // if (data.level < cfg.condition_num[0]) {
        //     const mesCfg = excel.Message_mes[100010]
        //     Utils.ShowTip(mesCfg.message_zh_CN.replace('%d', cfg.condition_num[0].toString()))
        //     return
        // }
        // GM.UIMgr.Open(UIEnum.UIWall);
    }
    ExperienceBtnClick() {
        GM.UIMgr.Open(UIEnum.UIExperienceMain);
    }

    PaihangbangBtnClick() {
        const data = GM.player.playerInfo
        const cfg = excel.Fuction_function[8]
        if (data.level < cfg.condition_num[0]) {
            const mesCfg = excel.Message_mes[100010]
            Utils.ShowTip(mesCfg.message_zh_CN.replace('%d', cfg.condition_num[0].toString()))
        } else {
            GM.UIMgr.Open(UIEnum.UIRank, { index: 0 } as UIRankUIArg);
        }
    }

    XunHuantiaozhan() {
        Utils.ShowTip('功能暂未开放')
    }

    //随机事件倒计时
    InitRandomEventCountDown(): void {
        if (GM.player.playerInfo.randomEvent.length < 1) {
            //没有随机事件
            return;
        }
        let curTime: number = GM.Network.GetServerTime();
        let timeOut: number = GM.player.playerInfo.randomEvent[0].endTime as number;
        let residueTime: number = timeOut - curTime;

        if (residueTime <= 0) {
            //时间到了
            residueTime = 0;
        }
        let hour: number = Math.floor(residueTime / 3600);
        residueTime -= 3600 * hour;
        let minute: number = Math.floor(residueTime / 60);
        residueTime -= 60 * minute;
        this.randomTime.string = `${hour}小时${minute}分钟${residueTime}秒`
    }
    update(deltaTime: number) {

    }
}


