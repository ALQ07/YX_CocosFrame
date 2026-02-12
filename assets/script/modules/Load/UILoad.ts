import { _decorator, Component, error, Label, Node, ProgressBar, TextAsset, Toggle, UITransform } from 'cc';
import { SoldierSetting } from 'db://assets/plugin/Fighting/FightConfig';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import GM from '../../../GM/GM';
import { UIEnum } from '../../../GM/UIMgr/UIList';
import { Main } from '../../../main/Main';
import FightHelper from '../Fight/FightHelper';
import NodePool from '../Fight/NodePool';
const { ccclass } = _decorator;

const txt_arr = [
  { value: 0, txt: '正在获取游戏数据(1/7)' },
  { value: 20, txt: '正在获取游戏数据(2/7)' },
  { value: 40, txt: '正在获取游戏数据(3/7)' },
  { value: 60, txt: '正在获取游戏数据(4/7)' },
  { value: 80, txt: '正在获取游戏数据(5/7)' },
  { value: 90, txt: '正在获取游戏数据(6/7)' },
  { value: 100, txt: '正在获取游戏数据(7/7)' },
];

@ccclass('UILoad')
export class UILoad extends Component {
  private totalProgress: ProgressBar;
  private progressSprite: UITransform;
  private progressMask: UITransform;
  private totalProgressText: Label;
  private Label2: Label;
  // private Label3: Label;
  // private Label4: Label;
  private Text: Node;
  private GuideToggle: Toggle;
  private progress_format: string;
  private firstLogin: boolean = false;
  private isdone: boolean = false;

  protected onLoad(): void {
    this.firstLogin = !GM.player.checkPoint.nowLv || GM.player.checkPoint.nowLv == 1001;
    this.totalProgress = this.node.getChildByName('TotalProgressBar').getComponent(ProgressBar);
    this.progressSprite = this.totalProgress.node.getChildByName("bar").getComponent(UITransform);
    this.progressMask = this.totalProgress.node.getChildByName("mask").getComponent(UITransform);
    this.totalProgressText = this.node.getChildByName('Label1').getComponent(Label);
    this.Label2 = this.node.getChildByName('Label2').getComponent(Label);
    // this.Label3 = this.node.getChildByName('Label3').getComponent(Label);
    // this.Label4 = this.node.getChildByName('Label4').getComponent(Label);
    this.Text = this.node.getChildByName('bg');
    this.progress_format = this.totalProgressText.string;
    this.Text.active = true;
    this.GuideToggle = this.node.getChildByName('Toggle').getComponent(Toggle);
    this.GuideToggle.node.on(Toggle.EventType.TOGGLE, () => {
      GM.GuideMgr.active = this.GuideToggle.isChecked;
    }, this);


    let flag = GM.player.playerInfo.isFirstLogin;
    if (flag) {
      GM.SDKMgr.User.UploadData(JSON.stringify({
        type: "0",
        channel: GM.ConfigMgr.GetChannel(),
      }));
      // Utils.setLocalData("zhiqusdkregister", true);
    }
  }

  private LoadResDir(dir: string, cb: (p: number) => void): Promise<void> {
    return new Promise((resolve, reject) => {
      let progressNum: number = 0;
      GM.ResMgr.Res.loadDir(
        dir,
        (completedCount: number, totalCount: number, item: any) => {
          if (totalCount > 0) {
            if (completedCount / totalCount > progressNum) {
              progressNum = completedCount / totalCount
              cb(completedCount / totalCount);
            }
          }
          else {
            cb(0);
          }
        },
        (error: Error, resource: any[]) => {
          error && console.error(dir, "load err:", error);
          resolve();
        }
      );
    });
  }

  private SetProgressShow(progress: number) {
    if (!this.isdone) {
      this.totalProgress.progress = progress;
      this.progressMask.contentSize = this.progressSprite.contentSize;
      this.totalProgressText.string = this.progress_format.replace('%d', Math.floor(this.totalProgress.progress * 100).toString());
      if (this.totalProgress.progress * 1000000 >= 999999) {
        this.isdone = true;
        this.node.active = false;
        this.LoadDone();
        return;
      }
    }
    for (let i = txt_arr.length - 1; i >= 0; i--) {
      if (progress * 100 >= txt_arr[i].value) {
        this.Label2.string = txt_arr[i].txt;
        return;
      }
    }
  }

  /**
   * 加载目录并显示进度条
   *
   * @param dirPath 要加载的目录路径
   * @param progressInTotal 总进度条中该目录所占的比例
   */
  private LoadDirAndShowProgress(dirPath: string, progressInTotal: number) {
    const thisnode = this.node;
    const key = dirPath + "_progress";
    this[key] = 0;
    this.LoadResDir(dirPath, (p: number) => {
      if (!thisnode.isValid) {
        return;
      }
      this.SetProgressShow(this.totalProgress.progress + progressInTotal * (p - this[key]));
      this[key] = p;
    });
  }

  /**
   * 加载Excel文件
   *
   * @param progressInTotal 分配的进度占总进度的百分比
   * @returns 无返回值
   */
  private LoadExcel(progressInTotal: number) {
    const thisnode = this.node;
    GM.ResMgr.Res.load('ExcelData/excel.json', TextAsset, (err, data: TextAsset) => {
      if (!thisnode.isValid) {
        return;
      }
      this.SetProgressShow(this.totalProgress.progress + progressInTotal * 0.8);//用分配的进度的80%用来展示加载
      if (err) {
        error(err);
      } else {
        //if (!Object.isFrozen(excel.Activity_Activity)) {
        excel.parse(JSON.parse(data.text));
        //}
        this.SetProgressShow(this.totalProgress.progress + progressInTotal * 0.2);//用分配的进度的20%用来展示解析
      }
    });
  }

  async start() {
    this.SetProgressShow(0);
    if (this.firstLogin) {
      this.LoadDirAndShowProgress("modules/Fight", 0.7);
      this.LoadDirAndShowProgress("modules/Home/prefab/Main/UIHome", 0.15);
    } else {
      this.LoadDirAndShowProgress("modules/Home/prefab/Main", 0.2);
      this.LoadDirAndShowProgress("modules/Store/prefab/Main", 0.2);
      this.LoadDirAndShowProgress("modules/Equipment/prefab/Main", 0.25);
      this.LoadDirAndShowProgress("modules/Core/prefab/Main", 0.1);
      this.LoadDirAndShowProgress("modules/Common/TextTips", 0.1);
    }
    this.LoadExcel(0.1);
    NodePool.Instance.init().then(() => {
      this.SetProgressShow(this.totalProgress.progress + 0.05);
    });
  }

  LoadDone() {
    GM.GuideMgr.init();
    // 首次登陆直接进入战斗第一关
    //新手一直打第一关直到通关
    if (this.firstLogin) {
      FightHelper.Instance.buildFight({
        levelId: GM.player.checkPoint.nowLv,
        fightCount: 0,
        seed: Math.floor(Math.random() * 100000),
        isTest: false,
        soliderSetting: SoldierSetting.Normal,
      });
    } else {
      GM.AudioMgr.play(GM.AudioMgr.AudioData.BGM, true);
    }
    GM.UIMgr.Open(UIEnum.UIHome);
    Main.hideBg();
    GM.UIMgr.Close(this.node);
    if (this.firstLogin) {
      GM.ResMgr.Res.loadDir('modules/Home/prefab/Main')
      GM.ResMgr.Res.loadDir('modules/Store/prefab/Main')
      GM.ResMgr.Res.loadDir('modules/Equipment/prefab/Main')
      GM.ResMgr.Res.loadDir('modules/Core/prefab/Main')
      GM.ResMgr.Res.loadDir('modules/Common/TextTips')
    } else {
      GM.ResMgr.Res.loadDir('modules/Fight')
    }
  }
}