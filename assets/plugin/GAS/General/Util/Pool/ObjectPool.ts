// General/Util/Pool/ObjectPool.ts
// 可池化接口
export interface IPool {
    isFromPool: boolean;
}

// 对象池类
export class ObjectPool {
    private static _singleton: ObjectPool | null = null;
    public static get Instance(): ObjectPool {
        if (!this._singleton) {
            this._singleton = new ObjectPool();
        }
        return this._singleton;
    }

    private readonly _objPool: Map<Function, Pool> = new Map();

    private constructor() { }

    public Fetch<T>(type: { new(): T }, isFromPool: boolean = true): T {
        if (!isFromPool) {
            return new type();
        }

        const pool = this.getPool(type);
        const obj = pool.Get();
        if (this.isIPool(obj)) {
            obj.isFromPool = true;
        }
        return obj;
    }

    public Recycle(obj: any): void {
        if (this.isIPool(obj) && !obj.isFromPool) {
            return; // 不允许重复入池
        }

        if (this.isIPool(obj)) {
            obj.isFromPool = false; // 标记为未池化
        }

        const type = obj.constructor;
        const pool = this.getPool(type);
        pool.Return(obj);
    }

    private getPool<T>(type: { new(): T }): Pool {
        if (!this._objPool.has(type)) {
            this._objPool.set(type, new Pool(type, 1024)); // 默认最大容量为 1024
        }
        return this._objPool.get(type)!;
    }

    private isIPool(obj: any): obj is IPool {
        return obj && typeof obj.isFromPool === "boolean";
    }
}

// 池管理类
export class Pool {
    private readonly _objectType: Function;
    private readonly _maxCapacity: number;
    private _numItems: number = 0;
    private readonly _items: Array<any> = [];
    private _fastItem: any = null;

    constructor(objectType: Function, maxCapacity: number) {
        if (maxCapacity <= 0) {
            throw new Error("maxCapacity must be greater than 0");
        }
        this._objectType = objectType;
        this._maxCapacity = maxCapacity;
    }

    public Get(): any {
        let item = this._fastItem;
        if (!item) {
            if (this._items.length > 0) {
                item = this._items.pop();
                this._numItems--;
            } else {
                item = new (this._objectType as any)();
            }
        } else {
            this._fastItem = null;
        }
        return item;
    }

    public Return(obj: any): boolean {
        if (!this._fastItem) {
            this._fastItem = obj;
            return true;
        }

        if (this._numItems < this._maxCapacity) {
            this._items.push(obj);
            this._numItems++;
            return true;
        }

        return false; // 超过最大容量
    }
}