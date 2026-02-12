import GM from "../../GM/GM";
import { Node, dragonBones } from 'cc';

/**
 * 龙骨动画辅助类
 */
export default class DragonboneLoadUtils {

  /**
   *  加载一个龙骨动画
   * @param bindDragonboneNode 
   * @param resPathName
   * @param doneCB 
   */
  static Load(bindDragonboneNode: Node, resPathName: string, doneCB: (error: Error) => void) {
    let asset = resPathName + "_ske";
    let atlas = resPathName + "_tex";
    let dragon = bindDragonboneNode.getComponent(dragonBones.ArmatureDisplay);
    dragon.dragonAsset = null;
    dragon.dragonAtlasAsset = null;
    dragon.armatureName = "";
    dragon.animationName = "";
    //
    GM.ResMgr.Res.load(asset, dragonBones.DragonBonesAsset, (error: Error, ske: dragonBones.DragonBonesAsset) => {
      if (error) {
        return doneCB(error);
      }
      GM.ResMgr.Res.load(atlas, dragonBones.DragonBonesAtlasAsset, (error: Error, tex: dragonBones.DragonBonesAtlasAsset) => {
        if (error) {
          return doneCB(error);
        }
        if (bindDragonboneNode.isValid) {
          dragon.dragonAsset = ske;
          dragon.dragonAtlasAsset = tex;
          doneCB(null);
        }
        else {
          //节点无效，不回调
        }
      });
    });
  }


  /**
   * 辅助播放一个龙骨动画，一般是UI动画，只有一个骨骼和一个动作的动画（armatureName与animation同名的动画）
   * @param bindDragonboneNode
   * @param times 播放次数
   * @param isHide 播放完成后是否隐藏
   * @param isRemove 播放完成都是否移除
   */
  static Play(bindDragonboneNode: Node, times: number, isHide: boolean, isRemove: boolean) {
    bindDragonboneNode.active = true;

    let dragon = bindDragonboneNode.getComponent(dragonBones.ArmatureDisplay);

    let playResult = dragon.playAnimation(dragon.armatureName, times);

    if (!playResult) {
      console.error(`DragonBoneLoadUtils Play error: armatureName:${dragon.armatureName}`);
      return;
    }

    dragon.addEventListener(dragonBones.EventObject.COMPLETE as any, () => {
      if (isHide) bindDragonboneNode.active = false;
      if (isRemove) bindDragonboneNode.destroy();
    }, this);

  }

  /**
   * 在龙骨动画加载完成时调用此接口可获取动画第一帧高度
   * @param bindDragonboneNode 挂载龙骨动画的节点
   * @param name 
   */
  static GetAnimationHeight(bindDragonboneNode: Node): number {
    let dragon = bindDragonboneNode.getComponent(dragonBones.ArmatureDisplay);

    if (!dragon.dragonAtlasAsset.atlasJson) {
      return 0;
    }
    let frames = JSON.parse(dragon.dragonAtlasAsset.atlasJson).SubTexture;
    let height = 0;
    frames.forEach((one, index) => {
      height = Math.max(height, ~~one.frameY + ~~one.height);
    });
    return height;
  }
}
