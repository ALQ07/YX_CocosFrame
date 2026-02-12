import { _decorator, Component, instantiate, Node } from 'cc';
import { CLoopScroll, UpdateItem } from '../../script/modules/Common/CLoopScroll';
const { ccclass, property } = _decorator;

@ccclass('CocosUtils')
export class CocosUtils {
    public static _instance: CocosUtils

    public static getInstance(): CocosUtils {
        if (!CocosUtils._instance) {
            CocosUtils._instance = new CocosUtils()
        }
        return CocosUtils._instance;
    }

    public getObj(path: string, node: Node, component?: any): any {
        let temp = node.getChildByPath(path);
        if (temp) {
            return component ? temp.getComponent(component) : temp;
        } else {
            console.warn('缺少(' + path + ')节点');
            return;
        }
    }

    public initList<T>(loopScr: CLoopScroll, data: T[], updateItem: UpdateItem) {
        loopScr.setUpdateItem(updateItem);
        loopScr.updateData(data);
    }

    public deepClone<T>(obj: any): T {
        if (obj === null || typeof obj !== 'object') {
            return obj;
        }

        let clone: any;

        if (Array.isArray(obj)) {
            clone = [];
            for (let i = 0; i < obj.length; i++) {
                clone[i] = this.deepClone(obj[i]);
            }
        } else {
            clone = {};
            for (const key in obj) {
                if (obj.hasOwnProperty(key)) {
                    clone[key] = this.deepClone(obj[key]);
                }
            }
        }

        return clone;
    }

    public noNone(value) {
        return value !== undefined && value !== null;
    }

    public getRewardData(originData: number[][]) {
        let tempData: { itemId: number, itemNum: number }[] = [];

        for (let index = 0; index < originData.length; index++) {
            const element = originData[index];
            tempData.push({ itemId: element[0], itemNum: element[1] });
        }
        return tempData;
    }

    public formatString(reg: RegExp, str: string, ...args: any[]): string {
        return str.replace(reg, () => args.shift());
    }
}


