import { PB_t_Player } from "./Datas/PB_t_Player";
import { PB_Base } from "./PB_Base";

export class PB_BaseMap<T> extends PB_Base {

    // Declaring elementType as a static property
    protected readonly elementType: any = null; // map缓存数据类型的元素类型，构造的时候在子类中赋值

    constructor(id: number, player: PB_t_Player) {
        super(id, player);
        Object.keys(this).forEach(key => {
            const isid = parseInt(key);
            if (isNaN(isid)) {
                Object.defineProperty(this, key, {
                    enumerable: false
                })
            }
        });
    }

    // 获取对象
    // 参数 id：对象的id
    // 参数 bNotCreate: 是否不调用TryGet
    Get(id: string | number, bNotCreate?: boolean): T {
        if (bNotCreate) {
            return this[id];
        } else {
            return this[id] || this.TryGet(id);
        }
    }

    // 获取数据对象，没有就根据id创建一个临时的非缓存数据对象
    TryGet(id: string | number): T {
        let data = this[id];
        if (!data) {
            const dataClass = this.elementType;
            data = new dataClass(id, this.GetPlayer());
        }
        return data;
    }

    // 长度
    GetLen(): number {
        return this.GetAllIDs().length;
    }

    // 收集已有的id
    // 参数：callback，过滤器，函数原型 function(element) return true end
    GetAllIDs(callback?: (element: T) => boolean): Array<string> {
        const ret: Array<string> = [];
        for (const i in this) {
            const isid = parseInt(i);
            if (!isNaN(isid) && isid >= 0) {
                if (callback) {
                    if (callback(this.Get(isid))) {
                        ret.push(i);
                    }
                } else {
                    ret.push(i);
                }
            }
        }
        return ret;
    }

    //判断该map是否为空
    IsEmpty(): boolean {
        return this.GetAllIDs().length === 0;
    }

    /**
     * 迭代对象中的所有键，对每个键执行回调函数。
     * @param callback - 每个键的回调函数，接受键和对应值作为参数。
     *                    如果回调函数返回 false，则中止迭代。
     */
    ForEach(callback: (key: string, value: T) => Boolean) {
        const ids = this.GetAllIDs();
        for (const one of ids) {
            const stopForOf = !callback(one, this.Get(one));
            if (stopForOf) {
                break;
            }
        }
    }

    // 排序
    // 参数 callback 原型 function (id1, id2) end
    Sort(callback: (id1: string, id2: string) => number): Array<string> {
        const a = this.GetAllIDs();
        a.sort(callback);
        return a;
    }
}

window["PBClassMap"]["PB_BaseMap"] = PB_BaseMap;