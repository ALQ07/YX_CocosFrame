import { sp, Texture2D } from "cc";

export default class SplineTools {

  /**
   * 用外部图片局部换装
   * @param sk  动画
   * @param slotName  需要替换的插槽名称
   * @param texture  外部图片
   */
  public static updatePartialSkin(sk: sp.Skeleton, slotName: string = "", texture: Texture2D) {
    const slot = sk.findSlot(slotName);
    // console.log(slot);
    if (!slot) return;
    const attachment = slot.getAttachment()?.copy() as sp.spine.RegionAttachment;

    if (!attachment) return;
    const tex2dW = texture.width;
    const tex2dH = texture.height;
    const skelTex = new sp.SkeletonTexture({ width: tex2dW, height: tex2dH } as ImageBitmap);
    skelTex.setRealTexture(texture);

    const region = new sp.spine.TextureAtlasRegion();
    region.width = tex2dW;
    region.height = tex2dH;
    region.originalWidth = tex2dW;
    region.originalHeight = tex2dH;
    region.rotate = false;
    region.u = 0;
    region.v = 0;
    region.u2 = 1;
    region.v2 = 1;
    region.texture = skelTex;
    region.renderObject = region;
    region.page = (attachment.region as sp.spine.TextureAtlasRegion).page;

    attachment.region = region;
    attachment.width = tex2dW;
    attachment.height = tex2dH;
    if (attachment instanceof sp.spine.MeshAttachment) {
      attachment.updateUVs();
    } else {
      attachment.setRegion && attachment.setRegion(region);
      attachment.updateOffset && attachment.updateOffset();
    }
    slot.setAttachment(attachment);
    // console.log(slot);
    // //获取插槽
    // let slot = sk.findSlot(slotName);
    // if (!slot)
    //   return;

    // //获取挂件
    // let att = slot.attachment as sp.spine.RegionAttachment;
    // if (!att)
    //   return;
    // //创建region
    // let skeletonTexture = new sp.SkeletonTexture({
    //   width: texture.width,
    //   height: texture.height
    // } as ImageBitmap);
    // skeletonTexture.setRealTexture(texture);

    // let page = new sp.spine.TextureAtlasPage();
    // page.name = texture.name;
    // page.uWrap = sp.spine.TextureWrap.ClampToEdge;
    // page.vWrap = sp.spine.TextureWrap.ClampToEdge;
    // page.texture = skeletonTexture;
    // page.texture.setWraps(page.uWrap, page.vWrap);
    // page.width = texture.width;
    // page.height = texture.height;

    // let region = new sp.spine.TextureAtlasRegion();
    // region.page = page;
    // region.width = texture.width;
    // region.height = texture.height;
    // region.originalWidth = texture.width;
    // region.originalHeight = texture.height;

    // region.rotate = false;
    // region.u = 0;
    // region.v = 0;
    // region.u2 = 1;
    // region.v2 = 1;
    // region.texture = skeletonTexture;
    // //替换region
    // att.region = region;
    // att.setRegion && att.setRegion(region);
    // att.updateOffset && att.updateOffset();
  }
}