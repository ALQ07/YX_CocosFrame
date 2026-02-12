import { _decorator, Button, color, Component, Label, Node, Sprite } from 'cc';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import { PB_t_EquipInfo } from '../../../GM/DataMgr/PlayerMgr/Datas/PB_t_EquipInfo';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import Utils, { SpriteType } from '../../../GM/Utils/Utils';
import { CLoopScroll } from '../Common/CLoopScroll';
import { Dropdown } from '../Common/Item/Dropdown';
import { Goods } from '../Common/Item/Goods';
const { ccclass, property } = _decorator;

const stageFilterList: ((info: PB_t_EquipInfo) => boolean)[] = [
  (info) => { return true },                      //无
  (info) => { return 1 >= excel.Equip_Equip[info.posStage].stage },       //1阶
  (info) => { return 2 >= excel.Equip_Equip[info.posStage].stage },       //2阶以下  
  (info) => { return 3 >= excel.Equip_Equip[info.posStage].stage },       //3阶以下
  (info) => { return 4 >= excel.Equip_Equip[info.posStage].stage },       //4阶以下
  (info) => { return 5 >= excel.Equip_Equip[info.posStage].stage },       //5阶以下
  (info) => { return 6 >= excel.Equip_Equip[info.posStage].stage },       //6阶以下
  (info) => { return 7 >= excel.Equip_Equip[info.posStage].stage },       //7阶以下
  (info) => { return 8 >= excel.Equip_Equip[info.posStage].stage },       //8阶以下
  (info) => { return 9 >= excel.Equip_Equip[info.posStage].stage },       //9阶以下
  (info) => { return 10 >= excel.Equip_Equip[info.posStage].stage }       //10阶以下
];

const qualityFilterList: ((info: PB_t_EquipInfo) => boolean)[] = [
  (info) => { return true },                      //无
  (info) => { return 1 >= excel.Equip_Recast[info.qualityNowId].Quality },    //白色
  (info) => { return 3 >= excel.Equip_Recast[info.qualityNowId].Quality },    //绿色及以下
  (info) => { return 6 >= excel.Equip_Recast[info.qualityNowId].Quality },    //蓝色及以下
  (info) => { return 10 >= excel.Equip_Recast[info.qualityNowId].Quality },   //紫色及以下
  (info) => { return 15 >= excel.Equip_Recast[info.qualityNowId].Quality },   //橙色及以下
  (info) => { return 20 >= excel.Equip_Recast[info.qualityNowId].Quality },   //红色及以下
  (info) => { return 26 >= excel.Equip_Recast[info.qualityNowId].Quality },   //金色及以下 
];

//**装备分解界面 */
@ccclass('UIEquipDecompose')
export class UIEquipDecompose extends Component {
  @property(Node)
  private decomposeBtn: Node = null;
  @property(Node)
  private closeBtn: Node = null;
  @property(Node)
  private materialsNode: Node = null;
  @property(Node)
  private upStageNode: Node = null;
  @property(Sprite)
  private upStageIconSpr: Sprite = null;
  @property(Label)
  private upStageNumLab: Label = null;

  @property(Dropdown)
  private stageSelect: Dropdown;
  @property(Dropdown)
  private qualitySelect: Dropdown;
  @property(Node)
  private equipScv: Node = null;

  //**当前筛选的阶级 默认为0*/
  private _curStage: number = 0;
  //**当前筛选的品质 默认为0*/
  private _curQuality: number = 0;
  private _equipIds: number[] = [];
  private _colorList = { green: color('#00fd15'), gray: color('#646464') };
  private _data: PB_t_EquipInfo[] = [];
  private readonly _stageList = [
    { label: '无', value: 0 },
    { label: '1阶', value: 1 },
    { label: '2阶以下', value: 2 },
    { label: '3阶以下', value: 3 },
    { label: '4阶以下', value: 4 },
    { label: '5阶以下', value: 5 },
    { label: '6阶以下', value: 6 },
    { label: '7阶以下', value: 7 },
    { label: '8阶以下', value: 8 },
    { label: '9阶以下', value: 9 },
    { label: '10阶以下', value: 10 },
  ];
  private readonly _qualityList = [
    { label: '无', value: 0 },
    { label: '白色', value: 1 },
    { label: '绿色及以下', value: 2 },
    { label: '蓝色及以下', value: 3 },
    { label: '紫色及以下', value: 4 },
    { label: '橙色及以下', value: 5 },
    { label: '红色及以下', value: 6 },
    { label: '金色及以下', value: 6 },
  ];

  protected onLoad(): void {
    this.initEvent();
    GM.AudioMgr.playOneShot(`SoundRes/UI/点击、切页`); //播放音效
  }

  start() {
    this.stageSelect.Init('无', this._stageList, (value: number) => {
      this._curStage = value;
      this.updateEquipList();
    }, '阶级|');
    this.qualitySelect.Init('无', this._qualityList, (value: number) => {
      this._curQuality = value;
      this.updateEquipList();
    }, '品质|');
    this.materialsNode.active = false;
    const loopScr = this.equipScv.getComponent(CLoopScroll);
    loopScr.setUpdateItem(this.updateItem.bind(this));
    loopScr.updateData(this._data);

    this.updateEquipList(true);
  }

  initEvent() {
    this.closeBtn.on(Button.EventType.CLICK, () => { GM.UIMgr.Close(this.node) }, this);
    this.decomposeBtn.on(Button.EventType.CLICK, this.onDecompose, this);
  }

  updateEquipList(isUpdate: boolean = false) {
    this.getData(isUpdate);
    this.equipScv.getComponent(CLoopScroll).updateData(this._data);
    this.showDecomposeMaterials();
  }

  showDecomposeMaterials() {
    if (this._equipIds.length > 0) {
      this.materialsNode.active = true;
      let goodId = 2007;
      let decomposeNum = this.getDecomposeNum(this._equipIds);     //分解材料数量
      let backNum = this.getBackNum(this._equipIds);     //已升品的数量
      this.materialsNode.getComponent(Goods).init(goodId, { num: Math.floor(decomposeNum + backNum * excel.Constant_constant[13].Value2) });
    } else {
      this.materialsNode.active = false;
      // this.upStageNode.active = false;
    }
  }

  /**获取返还锻造石数量 */
  getBackNum(data: any[]) {
    let len = data.length, sum = 0;
    let temp = GM.player.equipSystem.equipInfoMap;
    for (let i = 0; i < len; i++) {
      const equipId = data[i];
      const info = temp.Get(equipId);
      let id = info.qualityInitId;
      while (id < info.qualityNowId) {
        sum += excel.Equip_Recast[id].Q_Cost[0][1];
        id++;
      }
    }
    return sum;
  }

  /**获取分解材料数量 */
  getDecomposeNum(data: any[]) {
    let len = data.length, sum = 0;
    let temp = GM.player.equipSystem.equipInfoMap;
    for (let i = 0; i < len; i++) {
      const equipId = data[i];
      const info = temp.Get(equipId);
      sum += excel.Equip_Recast[info.qualityInitId].SchemeID[0][1];
    }
    return sum;
  }

  getData(isUpdate?: boolean) {
    let originData: PB_t_EquipInfo[] = isUpdate ? Object.values(GM.player.equipSystem.equipInfoMap).filter((one: PB_t_EquipInfo) => one?.isUp === 0).sort((a: PB_t_EquipInfo, b: PB_t_EquipInfo) => b.posStage - a.posStage) : this._data;
    if (isUpdate) {
      this._data = originData;
      this._data.sort((a, b) => b.posStage - a.posStage);
    }
    let tempData = originData.filter(one => stageFilterList[this._curStage](one) && qualityFilterList[this._curQuality](one));
    if (this._curStage !== 0 || this._curQuality !== 0) {
      this._equipIds = [];
      this._equipIds = tempData.map(one => one.uniteId);
    } else {
      this._equipIds = [];
    }
  }

  private updateItem(itemData: PB_t_EquipInfo, item: Node) {
    if (itemData) {
      let curGood = item.getComponent(Goods);
      let stage = excel.Equip_Equip[itemData.posStage].stage;
      curGood.initEquip(itemData.uniteId, {
        num: 1,
        stage,
        selected: this._equipIds.includes(itemData.uniteId),
        showGeted: this._equipIds.includes(itemData.uniteId),
        type: SpriteType.equip,
        onClick: () => {
          const selected = this._equipIds.includes(itemData.uniteId);
          curGood.setSelected(!selected).setGeted(!selected);
          if (selected) {
            this._equipIds.splice(this._equipIds.indexOf(itemData.uniteId), 1);
          } else {
            this._equipIds.push(itemData.uniteId);
          }
          this.showDecomposeMaterials();
        }
      });
    }
  }

  setFrameUI(curIndex: number, bgNode: Node, nameLab: Label, contentLab: Label, data: string[]) {//不同筛选时才会触发
    let isSelect = curIndex != 0;
    bgNode.active = isSelect;
    nameLab.color = contentLab.color = isSelect ? this._colorList.green : this._colorList.gray;
    contentLab.string = data[curIndex];
  }

  onDecompose() {
    if (this.noDecomposeEquipHandler()) return;
    GM.Network.SendMsg(10701, { equipIds: this._equipIds }, (proto: number, data: any) => {
      if (data.code == 0) {
        // let goodId = 2007;
        // let upStageNum = this.getUpBackNum(this._equipIds);     //已升品的数量
        // const rewards: { [key: number]: number } = {};
        // rewards[goodId] = this._equipIds.length + upStageNum;
        GM.UIMgr.Open(UIEnum.UIShowRewardsAllItem, data);
        this.updateEquipList(true);
        this.showDecomposeMaterials();
      }
    }, this);
  }

  noDecomposeEquipHandler() {
    if (this._equipIds.length == 0) {
      Utils.ShowTip('没有可分解的装备');
      return true;
    }
  }
}