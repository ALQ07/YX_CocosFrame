import { _decorator, AssetManager, assetManager, Component, director, Node, Scene } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Main')
export class Main extends Component {

    public static instance: Main;
    public static Bg: Node;

    protected async start() {
        Main.instance = this;
        director.addPersistRootNode(this.node);
        Main.Bg = this.node.getChildByPath("BG");

        //加载静态资源包
        //const staticResBundle = await this.LoadAssetsBundle("static_res");
        //加载框架包
        const plugin = await this.LoadAssetsBundle("plugin");
        const gmBundle = await this.LoadAssetsBundle("GM");
        const scriptBundle = await this.LoadAssetsBundle("script");

        const resBundle = await this.LoadAssetsBundle("res");

        gmBundle.preloadScene("GM", (error) => {
            if (error) {
                console.log(error);
            }
            director.loadScene("GM", (error: null | Error, scene?: Scene) => {
                if (scene) {
                    scene.getChildByPath('GM/Canvas').addChild(Main.Bg);
                    Main.Bg.setSiblingIndex(0);
                    this.node.destroy();
                }
            });
        });
    }

    public static showBg() {
        Main.Bg.active = true;
        // Main.Bg.setSiblingIndex(100);
    }

    public static hideBg() {
        Main.Bg.active = false;
    }
    LoadAssetsBundle(bundleName): Promise<AssetManager.Bundle> {
        return new Promise((resolve, reject) => {
            assetManager.loadBundle(bundleName, (err, bundle: AssetManager.Bundle) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(bundle);
                }
            })
        });
    }

}

