// General/Util/Pool/ArrayPool.ts
export class ArrayPool<T> {
    private _maxCapacity: number;
    private _items: Map<number, Pool<T>> = new Map();

    constructor(maxCapacity: number = 1024) {
        if (maxCapacity <= 0) {
            throw new RangeError("maxCapacity must be greater than 0");
        }
        this._maxCapacity = maxCapacity;
    }

    public Fetch(length: number): T[] {
        const pool = this._items.get(length);
        return pool ? pool.Get() : new Array<T>(length);
    }

    public Recycle(obj: T[]): boolean {
        if (obj == null) {
            console.warn("ArrayPool<T>.Recycle: obj is null");
            return false;
        }

        const length = obj.length;
        let queue = this._items.get(length);
        if (!queue) {
            queue = new Pool<T>(length, this._maxCapacity);
            this._items.set(length, queue);
        }

        return queue.Return(obj);
    }
}

class Pool<T> {
    private _arrayLength: number;
    private _maxCapacity: number;
    private _numItems: number = 0;
    private _items: T[][] = [];
    private _fastItem: T[] | null = null;

    constructor(arrayLength: number, maxCapacity: number = 128) {
        if (arrayLength < 0) {
            throw new RangeError("arrayLength must be greater than or equal to 0");
        }
        if (maxCapacity <= 0) {
            throw new RangeError("maxCapacity must be greater than 0");
        }
        this._arrayLength = arrayLength;
        this._maxCapacity = maxCapacity;
    }

    public Get(): T[] {
        const item = this._fastItem;
        if (item == null) {
            if (this._items.length > 0) {
                this._numItems--;
                return this._items.pop()!;
            } else {
                return new Array<T>(this._arrayLength);
            }
        } else {
            this._fastItem = null;
            return item;
        }
    }

    public Return(obj: T[]): boolean {
        if (obj == null || obj.length !== this._arrayLength) {
            console.warn(`Array length(${obj.length}) not match(${this._arrayLength})`);
            return false;
        }

        if (this._fastItem == null) {
            this._fastItem = obj;
            if (this._numItems < this._maxCapacity) {
                this._items.push(obj);
                this._numItems++;
                return true;
            } else {
                this._fastItem = null;
                return false;
            }
        }

        return false;
    }
}