// EntityRef.ts

// 唯一 ID 生成器
export class IdGenerator {
    private static _id: number = 0;

    /**
     * 获取下一个从 1 开始递增的唯一 ID，0 用于表示无效 ID
     */
    static get Next(): number {
        return ++this._id;
    }
}

// 实体接口定义
export interface IEntity {
    InstanceId: number;
}

// 实体引用
export class EntityRef<T extends IEntity> {
    private readonly _instanceId: number;
    private _entity: T | null;

    constructor(entity: T | null) {
        if (entity === null) {
            this._instanceId = 0;
            this._entity = null;
            return;
        }

        if (entity.InstanceId === 0) {
            throw new Error("EntityRef: Entity must have a valid instance id");
        }

        this._instanceId = entity.InstanceId;
        this._entity = entity;
    }

    get Value(): T | null {
        if (this._entity === null) return null;

        if (this._entity.InstanceId !== this._instanceId) {
            this._entity = null;
        }

        return this._entity;
    }

    // 隐式转换：从实体创建引用
    static FromEntity<T extends IEntity>(entity: T): EntityRef<T> {
        return new EntityRef<T>(entity);
    }

    // 隐式转换：从引用还原实体
    static ToEntity<T extends IEntity>(entityRef: EntityRef<T>): T | null {
        return entityRef.Value;
    }
}

export default EntityRef;