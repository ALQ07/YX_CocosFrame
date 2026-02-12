import { _decorator, Component, Label, Mask, Node, Sprite, UITransform, v3 } from 'cc';
import Fighting from 'db://assets/plugin/Fighting/Fighting';
import { FightPlayerMgr } from 'db://assets/plugin/FightMgr/FightPlayerMgr/FightPlayerMgr';
import { SolidierMgr } from 'db://assets/plugin/FightMgr/SoldierMgr/SoldierMgr';
import { excel } from '../../../GM/DataMgr/ExcelData/excel';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;



@ccclass('SkillSlots')
export class SkillSlots extends Component {
  @property(Node)
  private skillBg: Node

  @property(Sprite)
  public Icon: Sprite

  @property(Sprite)
  private cdProgress: Sprite

  @property(Sprite)
  private stayProgress: Sprite

  @property(Node)
  public LockNode: Node
  @property(Label)
  public LockLable: Label

  @property(Label)
  public lvLable: Label

  public lv: number;

  public UpdateCDMask(progress: number = 0) {
    this.cdProgress.fillRange = progress;
  }
  public UpdateStayProgress(progress: number = 0) {
    this.stayProgress.node.parent.active = progress > 0;
    this.stayProgress.fillRange = progress;
  }

  public UpdateLv(lv: number) {
    //this.Lv++;
    this.lv = lv;
    this.lvLable.node.active = true;
    this.lvLable.string = lv.toString();
  }

  public Init(skillId: number, fightContanier: Node) {
    // this.Tags = skill.Tags;
    // this.Lv = skill.Lv;
    this.skillBg.active = true
    let coreConfig = excel.Core_Core[skillId];
    Utils.setSpriteFrame(this.Icon, `UI/Skill/${coreConfig.Res}`);
    let MaskNode: Node = this.node.getChildByName("scopeMask");
    if (MaskNode) {
      MaskNode.active = false;
      this.node.on(Node.EventType.TOUCH_START, () => {
        if (coreConfig.SkillRange[0][0] == 0) {
          //纵向
          let mask: Mask = MaskNode.getComponent(Mask);
          mask.type = Mask.Type.GRAPHICS_ELLIPSE;
          mask.segments = 64;
        }
        const fightPlayer = FightPlayerMgr.Instance.getFightPlayerById(Fighting.Instance.playerId);
        const range: number = SolidierMgr.Instance.getNowSkillRange(fightPlayer.asc, skillId);
        MaskNode.getComponent(UITransform).setContentSize(range * 2, range * 2);
        const worldPos = fightContanier.getComponent(UITransform).convertToWorldSpaceAR(v3(0, -960, 0));
        MaskNode.setWorldPosition(worldPos);
        MaskNode.active = true;
      })
      this.node.on(Node.EventType.TOUCH_CANCEL, () => {
        MaskNode.active = false;
      })
      this.node.on(Node.EventType.TOUCH_END, () => {
        MaskNode.active = false;
      })
    }
  }
}


