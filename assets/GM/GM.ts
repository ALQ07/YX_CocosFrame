import { _decorator, AssetManager, assetManager, Component, director, DynamicAtlasManager, log, macro, Node } from "cc";
import AudioMgr from "./AudioMgr/AudioMgr";
import ConfigMgr from "./ConfigMgr/ConfigMgr";
import DataMgr from "./DataMgr/DataMgr";
import { PB_t_Player } from "./DataMgr/PlayerMgr/Datas/PB_t_Player";
import EventMgr from "./EventMgr/EventMgr";
import GuideMgr from "./GuideMgr/GuideMgr";
import LogMgr from "./LogMgr/LogMgr";
import Network from "./Network/Network";
import PlayerPrefsMgr from "./PlayerPrefsMgr/PlayerPrefsMgr";
import ProtocolMgr from "./Protobuf/ProtocolMgr";
import RedPointMgr from "./RedPointMgr/RedPointMgr";
import ResMgr from "./ResMgr/ResMgr";
import { SDKMgr } from "./SDKMgr/SDKMgr";
import { UIEnum } from "./UIMgr/UIList";
import UIMgr from "./UIMgr/UIMgr";

const { ccclass, property } = _decorator;

/**
 * 管理器入口，作用如下：
 *      1.形成统一口入，方便书写
 *      2.管理顺序
 */
@ccclass('GM')
export default class GM extends Component {
  static ConfigMgr: ConfigMgr;
  static LogMgr: LogMgr;
  static EventMgr: EventMgr;
  static SDKMgr: SDKMgr;
  static UIMgr: UIMgr;
  static Network: Network;
  static DataMgr: DataMgr;
  static ProtocolMgr: ProtocolMgr;
  static ResMgr: ResMgr;
  static AudioMgr: AudioMgr;
  static GuideMgr: GuideMgr;
  static PlayerPM: PlayerPrefsMgr;
  static RPM: RedPointMgr;

  //用于缩短player的调用语句长度
  static get player(): Readonly<PB_t_Player> {
    return GM.DataMgr.PlayerMgr.player;
  }
  /**
   * 框架初始化操作
   */
  public static Init(mianNode: Node, bundle: AssetManager.Bundle) {
    director.addPersistRootNode(mianNode);
    macro.CLEANUP_IMAGE_CACHE = false;
    DynamicAtlasManager.instance.enabled = true;
    DynamicAtlasManager.instance.maxFrameSize = 512;

    window["GM"] = GM;

    GM.ResMgr = ResMgr.getInstance(bundle);
    GM.ConfigMgr = ConfigMgr.getInstance();
    GM.LogMgr = LogMgr.getInstance();
    GM.EventMgr = EventMgr.getInstance();
    GM.SDKMgr = SDKMgr.getInstance();
    GM.UIMgr = UIMgr.getInstance();
    GM.Network = Network.getInstance();
    GM.DataMgr = DataMgr.getInstance();
    GM.ProtocolMgr = ProtocolMgr.getInstance();
    GM.AudioMgr = AudioMgr.getInstance();
    GM.GuideMgr = GuideMgr.getInstance();
    GM.PlayerPM = PlayerPrefsMgr.getInstance();
    GM.RPM = RedPointMgr.getInstance();


    UIMgr.getInstance().init(mianNode);
    AudioMgr.getInstance().Init(mianNode);
    DataMgr.getInstance().TestToolMgr.init(mianNode);
    log("GM inited");

    GM.AudioMgr.SetButtonSound();
  }


  protected async start(): Promise<void> {

    // 初始化插件plugin
    // initExcel(excel);

    //初始化框架
    GM.Init(this.node, assetManager.getBundle("res"));

    //加载第一个UI
    await GM.UIMgr.Open(UIEnum.UILogin);

  }



}