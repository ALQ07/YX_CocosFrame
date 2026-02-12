import { _decorator, Button, color, Component, instantiate, Label, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_EquipInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_EquipInfo';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils from '../../../GM/Utils/Utils';
import { CLoopScroll } from '../Common/CLoopScroll';
import { Dropdown } from '../Common/Item/Dropdown';
import { Goods } from '../Common/Item/Goods';
import { ChipItemData } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_EquipSystem';
const { ccclass, property } = _decorator;

//**芯片分解界面 */
@ccclass('UIMechaChipDecompose')
export class UIMechaChipDecompose extends Component {
    @property(Node)
    private DecomposeBtn: Node = null;
    @property(Node)
    private CloseBtn: Node = null;
    @property(Node)
    private MaterialsNode: Node = null;
    @property(Dropdown)
    private PosSelect: Dropdown;
    @property(Dropdown)
    private QualitySelect: Dropdown;
    @property(Node)
    private Content: Node = null;
    @property(Node)
    private No: Node = null;

    private NowPos: number = 0;
    private NowQuality = 999;
    private Data: ChipItemData[] = [];//所有未穿戴芯片
    private SelectChip: number[] = [];//选择要分解的芯片

    private readonly posList = [
        { label: '无', value: 0 },
        { label: '左臂芯片', value: 1 },
        { label: '右臂芯片', value: 2 },
        { label: '机体芯片', value: 3 },
    ];
    private readonly qualityList = [
        { label: '无', value: 999 },
        { label: '紫色及以下', value: 4 },
        { label: '橙色及以下', value: 5 },
    ];

    protected onLoad(): void {
        this.PosSelect.Init('全部', this.posList, (value: number) => {
            this.NowPos = value;
            this.SelectChip = [];
            GM.player.mechaSystem.getIdelChipArray().forEach(item => {
                let chipConfig = excel.Item_item[item.goodsData.id];
                let chipInfo = GM.player.mechaSystem.chipInfo.Get(item.id);

                if (chipInfo.lock != 1 && (this.NowPos == 0 || this.NowPos == chipConfig.position) && chipConfig.Quality <= this.NowQuality) {
                    this.SelectChip.push(item.id);
                }

                this.updateContent();
                this.updateGet();
            })
        }, '部位|');
        this.QualitySelect.Init('全部', this.qualityList, (value: number) => {
            this.NowQuality = value;
            this.SelectChip = [];
            GM.player.mechaSystem.getIdelChipArray().forEach(item => {
                let chipConfig = excel.Item_item[item.goodsData.id];
                let chipInfo = GM.player.mechaSystem.chipInfo.Get(item.id);

                if (chipInfo.lock != 1 && (this.NowPos == 0 || this.NowPos == chipConfig.position) && chipConfig.Quality <= this.NowQuality) {
                    this.SelectChip.push(item.id);
                }

                this.updateContent();
                this.updateGet();
            })
        }, '品质|');

        this.CloseBtn.on(Button.EventType.CLICK, this.closeBtnClick, this);
        this.DecomposeBtn.on(Button.EventType.CLICK, this.decomposeBtnClick, this);
    }

    closeBtnClick() {
        GM.UIMgr.Close(this.node);
    }

    decomposeBtnClick() {
        if (this.SelectChip.length == 0) {
            Utils.ShowTip('没有可分解的芯片');
            return;
        }

        GM.Network.SendMsg(12908, { uniteId: this.SelectChip }, (proto: number, data: any) => {
            if (data.code == 0) {
                this.SelectChip = [];
                this.updateContent();
                this.updateGet();
                GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
            }
        }, this);
    }

    protected start(): void {
        this.updateContent();
        this.updateGet();
    }

    updateContent() {

        this.Data = GM.player.mechaSystem.getIdelChipArray();
        let have = false;
        this.Content.children.forEach(item => item.active = false);
        this.Data.forEach((item, index) => {
            let temp = this.Content.children[index + 1];
            if (!temp) {
                temp = instantiate(this.Content.children[0]);
                temp.parent = this.Content;
            }
            let chipInfo = GM.player.mechaSystem.chipInfo.Get(item.id);
            if (chipInfo.lock != 1) {
                temp.active = true;
                have = true;
                temp.getComponent(Goods).init(item.goodsData.id, {
                    selected: this.SelectChip.includes(item.id),
                    num: false,
                    level: item.level,
                    onClick: () => {
                        if (this.SelectChip.includes(item.id)) {
                            this.SelectChip = this.SelectChip.filter(id => id != item.id);
                        } else {
                            this.SelectChip.push(item.id);
                        }
                        this.updateContent();
                        this.updateGet();
                    }
                })
            } else {
                temp.active = false;
            }
        })
        this.No.active = !have;
    }

    updateGet() {
        let getNum = 0;
        let itemID = 0;
        if (this.SelectChip.length == 0) {
            this.MaterialsNode.active = false;
        } else {
            this.SelectChip.forEach(id => {
                let chipInfo = GM.player.mechaSystem.chipInfo.Get(id);
                for (let i = 1; i < chipInfo.lv; i++) {
                    let lvConfig = excel.Mecha_ChipLevel[i];
                    getNum += lvConfig.NeedExp;
                }
                let chipConfig = excel.Item_item[chipInfo.csvId];
                getNum += chipConfig.BreakItem[0][1];
                itemID = chipConfig.BreakItem[0][0];
            })
            this.MaterialsNode.active = true;
            this.MaterialsNode.getComponent(Goods).init(itemID, { num: getNum });
        }
    }
}