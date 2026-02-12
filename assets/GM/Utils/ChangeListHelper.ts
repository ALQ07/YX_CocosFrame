export default class ChangeListHelper {
    private changeList: any[];
    private group: any;

    constructor(changeList: any[], group?: any) {
        this.group = group;
        if (group) {
            this.changeList = ChangeListHelper.Group(changeList, group);
        } else {
            this.changeList = changeList;
        }
    }

    static Group(changeList: any[], group: any): any[] {
        const ret: any[] = [];
        for (const v of changeList) {
            if (v.group === group) {
                ret.push(v);
            }
        }
        return ret;
    }

    SelfMerge(): void {
        const newchanglist: any = {};
        for (const value of this.changeList) {
            if (typeof value.new !== "boolean") {
                const old = value.old || 0;
                const newval = value.new || 0;
                let isPositive = true;
                if (typeof newval === "object") {
                    isPositive = true;
                } else if (typeof newval === "number") {
                    isPositive = newval >= old;
                }
                if (newchanglist[value.path] === undefined && isPositive) {
                    newchanglist[value.path] = value;
                } else if (newchanglist[value.path] !== undefined && isPositive && value.mapAdd === false) {
                    newchanglist[value.path].new = value.new;
                }
            }
        }
        const finalreward: any[] = [];
        for (const key in newchanglist) {
            finalreward.push(newchanglist[key]);
        }
        this.changeList = finalreward;
    }

    CollectByPath(path: any, callback: (index: number, changeData: any) => void, bCollectMinus: boolean): void {
        const ret = GetAllChangeDataByDataPath(this.changeList, [path], bCollectMinus);
        for (let i = 0; i < ret.length; i++) {
            callback(i, ret[i]);
        }
    }

    CollectByPathArray(paths: any[], callback: (index: number, changeData: any) => void): void {
        const ret = GetAllChangeDataByDataPath(this.changeList, paths, false);
        for (let i = 0; i < ret.length; i++) {
            callback(i, ret[i]);
        }
    }
}

function GetAllChangeDataByDataPath(changeList: any[], paths: any[], bCollectMinus: boolean): any[] {
    const ret: any[] = [];
    for (const v of changeList) {
        for (const path of paths) {
            if (v.blur.path === path) {
                if (bCollectMinus) {
                    ret.push(v);
                } else {
                    v.old = v.old || 0;
                    if (v.new - v.old > 0) {
                        ret.push(v);
                    }
                }
            }
        }
    }
    return ret;
}
