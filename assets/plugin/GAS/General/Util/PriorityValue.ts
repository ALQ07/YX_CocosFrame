// General/Util/PriorityValue.ts
export class PriorityValue<T> {
    private _datas: Array<{ key: string; priority: number; value: T }> = [];
    private _defaultData: { key: string; priority: number; value: T };
    private _currentData: { key: string; priority: number; value: T };
    private _lock: any = {}; // 用于锁定

    constructor(defaultPriority: number, defaultValue: T) {
        this._defaultData = { key: '@default', priority: defaultPriority, value: defaultValue };
        this._currentData = this._defaultData;
    }

    public get CurrentKey(): string {
        return this._currentData.key;
    }

    public get CurrentPriority(): number {
        return this._currentData.priority;
    }

    public get CurrentValue(): T {
        return this._currentData.value;
    }

    public Add(key: string, priority: number, value: T): T {
        if (!key) throw new Error("Key cannot be null or whitespace.");
        const index = this._datas.findIndex(data => data.key === key);
        if (index < 0) {
            this.Insert(key, priority, value);
            this.Refresh();
        } else {
            throw new Error(`Key ${key} already exists.`);
        }
        return this.CurrentValue;
    }

    public AddOrSet(key: string, priority: number, value: T): T {
        if (!key) throw new Error("Key cannot be null or whitespace.");
        const index = this._datas.findIndex(data => data.key === key);
        if (index >= 0) {
            if (this._datas[index].priority === priority) {
                this._datas[index].value = value;
            } else {
                this._datas.splice(index, 1);
                this.Insert(key, priority, value);
            }
        } else {
            this.Insert(key, priority, value);
        }
        this.Refresh();
        return this.CurrentValue;
    }

    private Insert(key: string, priority: number, value: T): void {
        const data = { key, priority, value };
        let insertIndex = this._datas.length;
        for (let i = 0; i < this._datas.length; i++) {
            if (priority > this._datas[i].priority) {
                insertIndex = i;
                break;
            }
        }
        this._datas.splice(insertIndex, 0, data);
    }

    public SetDefault(priority: number, value: T): T {
        if (this._defaultData.priority !== priority || this._defaultData.value !== value) {
            this._defaultData = { key: '@default', priority, value };
            this.Refresh();
        }
        return this.CurrentValue;
    }

    public Remove(key: string): T {
        const index = this._datas.findIndex(data => data.key === key);
        if (index >= 0) {
            this._datas.splice(index, 1);
            this.Refresh();
        }
        return this.CurrentValue;
    }

    public RemoveAll(): T {
        if (this._datas.length > 0) {
            this._datas = [];
            this.Refresh();
        }
        return this.CurrentValue;
    }

    private Refresh(): void {
        const oldValue = this._currentData.value;
        this._currentData = this._defaultData;

        if (this._datas.length > 0) {
            const data = this._datas[0];
            if (data.priority > this._defaultData.priority) {
                this._currentData = data;
            }
        }

        if (oldValue !== this._currentData.value) {
            // Trigger any value changed event if necessary
        }
    }
}