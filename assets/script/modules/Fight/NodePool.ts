import { instantiate, Node, Prefab } from 'cc';
import GM from '../../../GM/GM';
import { UnitLists } from '../../../plugin/GAS/GASGen/GAbilityUnitLib';
import { MonsterList } from '../../../plugin/GAS/GASGen/GMonsterLib';

export default class NodePool {
    private static _instance: NodePool;
    private _unitPool: { [key: number]: Node[] } = {};
    private _monsterPool: { [key: number]: Node[] } = {};
    private _soldierPool: { [key: number]: Node[] } = {};
    private _buffPool: { [key: string]: Node[] } = {};
    private _textPool: { [key: string]: Node[] } = {};
    private _statePool: { [key: string]: Node[] } = {};
    private _isInit: boolean = false;

    public static get Instance(): NodePool {
        if (!this._instance) {
            this._instance = new NodePool();
        }
        return this._instance;
    }

    public async init() {
        if (!this._isInit) {
            this._isInit = true;
            await this.loadBullet();
            await this.loadMonster();
            await this.loadOther();
            const buffs = await this.loadBuff();
            Object.values(UnitLists).forEach(unitInfo => {
                if (!this._unitPool[unitInfo.id]) {
                    this._unitPool[unitInfo.id] = [];
                    let prefab = GM.ResMgr.Res.get(`modules/Fight/bullet/${unitInfo.res}`, Prefab);
                    if (!prefab) {
                        prefab = GM.ResMgr.Res.get(`modules/Fight/bullet/bulletDefault`, Prefab);
                    }
                    this._unitPool[unitInfo.id].push(instantiate(prefab));
                }
            });
            Object.values(MonsterList).forEach(monsterInfo => {
                if (!this._monsterPool[monsterInfo.id]) {
                    this._monsterPool[monsterInfo.id] = [];
                    this._soldierPool[monsterInfo.id] = [];
                    const prefab = GM.ResMgr.Res.get(`Monster/${monsterInfo.res}`, Prefab);
                    if (prefab) {
                        if (monsterInfo.type != 10) {
                            this._monsterPool[monsterInfo.id].push(instantiate(prefab));
                        } else {
                            this._soldierPool[monsterInfo.id].push(instantiate(prefab));
                        }
                    }
                }
            })
            buffs.forEach(buff => {
                if (!this._buffPool[buff.name]) {
                    this._buffPool[buff.name] = [instantiate(buff)];
                }
            })

            const textTypes = ["default", "crit", "recover"];
            textTypes.forEach(type => {
                const prefab = GM.ResMgr.Res.get(`modules/Fight/prefab/Text/${type}`, Prefab);
                if (prefab) {
                    this._textPool[type] = [instantiate(prefab)];
                }
            });

            const stateTypes = ["XLUp", "HXUp", "GSUp", "GJUp", "FYUp", "Exp"];
            stateTypes.forEach(type => {
                const prefab = GM.ResMgr.Res.get(`modules/Fight/prefab/State/${type}`, Prefab);
                if (prefab) {
                    this._statePool[type] = [instantiate(prefab)];
                }
            });
        }
    }

    private async loadBullet() {
        return new Promise<Prefab[]>((resolve, reject) => {
            GM.ResMgr.Res.loadDir(`modules/Fight/bullet`, Prefab, (err: Error, data: Prefab[]) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(data);
                }
            });
        });
    }

    public async loadOther() {
        return new Promise<Prefab[]>((resolve, reject) => {
            GM.ResMgr.Res.loadDir(`modules/Fight/prefab`, Prefab, (err: Error, data: Prefab[]) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(data);
                }
            });
        });
    }

    public async loadMonster() {
        return new Promise<Prefab[]>((resolve, reject) => {
            GM.ResMgr.Res.loadDir(`Monster`, Prefab, (err: Error, data: Prefab[]) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(data);
                }
            });
        });
    }

    private async loadBuff() {
        return new Promise<Prefab[]>((resolve, reject) => {
            GM.ResMgr.Res.loadDir(`modules/Fight/buff`, Prefab, (err: Error, data: Prefab[]) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(data);
                }
            });
        });
    }

    public getUnitNode(id: number): Node {
        if (this._unitPool[id].length == 1) {
            this._unitPool[id].push(instantiate(this._unitPool[id][0]));
        }
        const node = this._unitPool[id].pop();
        node.name = id.toString();
        return node;
    }

    public recycleUnitNode(node: Node) {
        node.parent = null;
        node.active = false;
        this._unitPool[node.name].push(node);
    }

    public getMonsterNode(id: number): Node {
        if (this._monsterPool[id].length == 1) {
            this._monsterPool[id].push(instantiate(this._monsterPool[id][0]));
        }
        const node = this._monsterPool[id].pop();
        node.name = id.toString();
        return node;
    }

    public recycleMonsterNode(node: Node) {
        node.parent = null;
        node.active = false;
        // node.getChildByName('buff').children.forEach((child: Node) => {
        //     this.recycleBuffNode(child);
        // });
        this._monsterPool[node.name].push(node);
    }

    public getSoldierNode(id: number): Node {
        if (this._soldierPool[id].length == 1) {
            this._soldierPool[id].push(instantiate(this._soldierPool[id][0]));
        }
        const node = this._soldierPool[id].pop();
        node.name = id.toString();
        return node;
    }

    public recycleSoldierNode(node: Node) {
        node.parent = null;
        node.active = false;
        this._soldierPool[node.name].push(node);
    }

    public getBuffNode(name: string): Node {
        if (this._buffPool[name].length == 1) {
            this._buffPool[name].push(instantiate(this._buffPool[name][0]));
        }
        const node = this._buffPool[name].pop();
        return node;
    }

    public recycleBuffNode(node: Node) {
        node.parent = null;
        node.active = false;
        this._buffPool[node.name].push(node);
    }

    public getTextNode(type: string = "default"): Node {
        if (!this._textPool[type]) return null
        if (this._textPool[type].length == 1) {
            this._textPool[type].push(instantiate(this._textPool[type][0]));
        }
        return this._textPool[type].pop();
    }

    public recycleTextNode(node: Node) {
        if (!this._textPool[node.name]) return;
        node.parent = null;
        node.active = false;
        this._textPool[node.name].push(node);
        node.getChildByPath('stackCount').active = false;
    }

    public getStateNode(type: string): Node {
        if (!this._statePool[type]) return null;
        if (this._statePool[type].length == 1) {
            this._statePool[type].push(instantiate(this._statePool[type][0]));
        }
        return this._statePool[type].pop();
    }

    public recycleStateNode(node: Node) {
        if (!this._statePool[node.name]) return;
        node.parent = null;
        node.active = false;
        this._statePool[node.name].push(node);
    }
}