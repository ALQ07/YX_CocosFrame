import { Trigfill } from "../../Fighting/Math";
import UnitBullet from "../../Fighting/Units/UnitBullet";
import UnitMonster from "../../Fighting/Units/UnitMonster";
import { rotatePointAround, UnitType } from "../../FightUtils";

// 碰撞体接口
export interface Collider {
    unitBase: UnitType;
    autoCheck: boolean;
}

// 矩形类
export class Rectangle implements Collider {
    public readonly unitBase: UnitType;
    public readonly autoCheck: boolean;

    constructor(unitBase: UnitType, autoCheck: boolean) {
        this.unitBase = unitBase;
        this.autoCheck = autoCheck;
    }
}

// 圆形类
export class Circle implements Collider {
    public readonly unitBase: UnitType;
    public readonly autoCheck: boolean;

    constructor(unitBase: UnitType, autoCheck: boolean) {
        this.unitBase = unitBase;
        this.autoCheck = autoCheck;
    }
}

// 碰撞系统类
export class ColliderMgr {
    private static _instance: ColliderMgr;
    private _colliders: Collider[] = [];

    public static get Instance(): ColliderMgr {
        if (!this._instance) {
            this._instance = new ColliderMgr();
        }
        return this._instance;
    }

    public addCollider(collider: Collider) {
        this._colliders.push(collider);
    }

    public removeCollider(collider: Collider) {
        const index = this._colliders.indexOf(collider);
        if (index !== -1) {
            this._colliders.splice(index, 1);
        }
    }

    public destory() {
        ColliderMgr._instance = null;
    }

    private needCheckCollision(unitA: UnitType, unitB: UnitType) {
        if ((unitA instanceof UnitBullet && unitB instanceof UnitMonster) || (unitA instanceof UnitMonster && unitB instanceof UnitBullet)) {
            return true;
        }
        return false;
    }

    public checkAllCollisions() {
        for (let i = 0; i < this._colliders.length; i++) {
            for (let j = i + 1; j < this._colliders.length; j++) {
                this.checkCollision(this._colliders[i], this._colliders[j]);
            }
        }
    }

    /**
     * 检查两个碰撞体是否发生碰撞，并根据前一帧的碰撞状态触发事件
     */
    private checkCollision(colliderA: Collider, colliderB: Collider) {
        if (!colliderA.unitBase.active || !colliderB.unitBase.active) return;
        if (!this.needCheckCollision(colliderA.unitBase, colliderB.unitBase)) return;
        if (!colliderA.autoCheck || !colliderB.autoCheck) return;
        if ((colliderA.unitBase.parentTarget && colliderA.unitBase.parentTarget === colliderB.unitBase) || (colliderB.unitBase.parentTarget && colliderB.unitBase.parentTarget === colliderA.unitBase)) return;
        const colliding = this.isColliding(colliderA, colliderB);
        const last_colliding = this.isColliding(colliderA, colliderB, true);
        if (colliding && !last_colliding) {
            if (colliderA.unitBase instanceof UnitBullet) {
                colliderA.unitBase.colliderComponent.onTriggerEnter(colliderB.unitBase);
            } else {
                colliderB.unitBase.colliderComponent.onTriggerEnter(colliderA.unitBase);
            }
        } else if (!colliding && last_colliding) {
            if (colliderA.unitBase instanceof UnitBullet) {
                colliderA.unitBase.colliderComponent.onTriggerExit(colliderB.unitBase);
            } else {
                colliderB.unitBase.colliderComponent.onTriggerExit(colliderA.unitBase);
            }
        } else if (colliding && last_colliding) {
            if (colliderA.unitBase instanceof UnitBullet) {
                colliderA.unitBase.colliderComponent.onTriggerStay(colliderB.unitBase);
            } else {
                colliderB.unitBase.colliderComponent.onTriggerStay(colliderA.unitBase);
            }
        }
    }

    /**
     * 检查两个碰撞体是否发生碰撞
     * @param colliderA 
     * @param colliderB
     * @param isLast   是否是前一帧
     */
    public isColliding(colliderA: Collider, colliderB: Collider, isLast: boolean = false): boolean {
        if (colliderA instanceof Rectangle && colliderB instanceof Rectangle) {
            return this.checkRectangleCollision(colliderA, colliderB, isLast);
        } else if (colliderA instanceof Circle && colliderB instanceof Circle) {
            return this.checkCircleCollision(colliderA, colliderB, isLast);
        } else if (colliderA instanceof Rectangle && colliderB instanceof Circle) {
            return this.checkRectangleCircleCollision(colliderA, colliderB, isLast);
        } else if (colliderA instanceof Circle && colliderB instanceof Rectangle) {
            return this.checkRectangleCircleCollision(colliderB, colliderA, isLast);
        }
    }

    // /**
    //  * 检查点是否在矩形内
    //  * @param point 
    //  * @param corners 
    //  */
    // private isPointInsideRect(point: { x: number, y: number }, corners: { x: number, y: number }[]): boolean {
    //     const [p0, p1, p2, p3] = corners;
    //     const a = (p1.x - p0.x) * (point.y - p0.y) - (p1.y - p0.y) * (point.x - p0.x);
    //     const b = (p2.x - p1.x) * (point.y - p1.y) - (p2.y - p1.y) * (point.x - p1.x);
    //     const c = (p3.x - p2.x) * (point.y - p2.y) - (p3.y - p2.y) * (point.x - p2.x);
    //     const d = (p0.x - p3.x) * (point.y - p3.y) - (p0.y - p3.y) * (point.x - p3.x);

    //     return (a >= 0 && b >= 0 && c >= 0 && d >= 0) || (a <= 0 && b <= 0 && c <= 0 && d <= 0);
    // }

    /**
     * 获取矩形的四个角点坐标(锚点位于矩形中下部)
     * @param position 矩形的锚点坐标
     * @param width  矩形的宽度
     * @param height 矩形的高度
     * @param rotation   矩形的旋转角度
     */


    private getOBBCorners(position: { x: number, y: number }, width: number, height: number, rotation: number) {
        const cos = Trigfill.cos(rotation);
        const sin = Trigfill.sin(rotation);
        const halfWidth = width / 2;
        const halfHeight = height / 2;

        // 矩形的四个角点相对于锚点的位置
        const corners = [
            { x: -halfWidth, y: -halfHeight }, // 左下角
            { x: halfWidth, y: -halfHeight },  // 右下角
            { x: halfWidth, y: halfHeight },   // 右上角
            { x: -halfWidth, y: halfHeight }    // 左上角
        ];

        // 由于锚点在中底部，调整角点的 y 坐标
        corners.forEach(corner => {
            corner.y += halfHeight; // 将 y 坐标向上移动 halfHeight
        });

        // 旋转矩形的角点
        const rotatedCorners = corners.map(corner => {
            const rotatedX = corner.x * cos - corner.y * sin;
            const rotatedY = corner.x * sin + corner.y * cos;
            return { x: rotatedX + position.x, y: rotatedY + position.y };
        });

        return rotatedCorners;
    }

    /**
     *  矩形在法线上的投影
     * @param corners 
     * @param axis 
     * @returns  投影的最小值和最大值
     */
    private projectOntoAxis(corners: { x: number, y: number }[], axis: { x: number, y: number }) {
        let min = Infinity;
        let max = -Infinity;

        for (const corner of corners) {
            const projection = (corner.x * axis.x + corner.y * axis.y); // 点到轴的投影
            min = Math.min(min, projection);
            max = Math.max(max, projection);
        }

        return { min, max }; // 返回投影的最小值和最大值
    }

    /**
     * 检查矩形和矩形之间是否发生碰撞
     * @param rectA 
     * @param rectB 
     * @param isLast   是否是前一帧
     */
    private checkRectangleCollision(rectA: Rectangle, rectB: Rectangle, isLast: boolean = false): boolean {
        if (isLast && (!rectA.unitBase.lastPosition || !rectB.unitBase.lastPosition)) return false;
        const posA = isLast ? rectA.unitBase.lastPosition : rectA.unitBase.position;
        const posB = isLast ? rectB.unitBase.lastPosition : rectB.unitBase.position;
        const angleA = (isLast ? rectA.unitBase.lastRotation : rectA.unitBase.rotation) * (Math.PI / 180); // 转换为弧度
        const angleB = (isLast ? rectB.unitBase.lastRotation : rectB.unitBase.rotation) * (Math.PI / 180); // 转换为弧度
        const scaleA = isLast ? rectA.unitBase.lastScale : rectA.unitBase.scale;
        const scaleB = isLast ? rectB.unitBase.lastScale : rectB.unitBase.scale;
        const sizeScaleA = rectA.unitBase.sizeScale;
        const sizeScaleB = rectB.unitBase.sizeScale;
        let sizeA = isLast ? rectA.unitBase.lastSize : rectA.unitBase.size;
        let sizeB = isLast ? rectB.unitBase.lastSize : rectB.unitBase.size;
        sizeA = { width: sizeA.width * scaleA * sizeScaleA.x, height: sizeA.height * scaleA * sizeScaleB.y };
        sizeB = { width: sizeB.width * scaleB * sizeScaleB.x, height: sizeB.height * scaleB * sizeScaleB.y };

        // 计算矩形的四个顶点
        const cornersA = this.getOBBCorners(posA, sizeA.width, sizeA.height, angleA);
        const cornersB = this.getOBBCorners(posB, sizeB.width, sizeB.height, angleB);

        // // 检查任意一方是否包含对方的中心点
        // if (this.isPointInsideRect(posB, cornersA) || this.isPointInsideRect(posA, cornersB)) {
        //     return true;
        // }
        const axes = [
            { x: cornersA[1].x - cornersA[0].x, y: cornersA[1].y - cornersA[0].y }, // A的边
            { x: cornersA[3].x - cornersA[0].x, y: cornersA[3].y - cornersA[0].y }, // A的边
            { x: cornersB[1].x - cornersB[0].x, y: cornersB[1].y - cornersB[0].y }, // B的边
            { x: cornersB[3].x - cornersB[0].x, y: cornersB[3].y - cornersB[0].y }  // B的边
        ];

        for (const axis of axes) {
            const normal = { x: -axis.y, y: axis.x }; // 计算法线
            const projectionA = this.projectOntoAxis(cornersA, normal);
            const projectionB = this.projectOntoAxis(cornersB, normal);

            if (projectionA.max < projectionB.min || projectionB.max < projectionA.min) {
                return false; // 没有重叠，返回 false
            }
        }

        return true; // 如果所有轴都没有分离，返回 true
    }

    /**
     * 检查圆形和圆形之间是否发生碰撞
     * @param circleA
     * @param circleB
     * @param isLast   是否是前一帧
     */
    private checkCircleCollision(circleA: Circle, circleB: Circle, isLast: boolean = false): boolean {
        if (isLast && (!circleA.unitBase.lastPosition || !circleB.unitBase.lastPosition)) return false;
        const posA = isLast ? circleA.unitBase.lastPosition : circleA.unitBase.position;
        const posB = isLast ? circleB.unitBase.lastPosition : circleB.unitBase.position;
        const radiusA = isLast ? circleA.unitBase.lastRadius * circleA.unitBase.lastScale : circleA.unitBase.radius * circleA.unitBase.scale * circleA.unitBase.sizeScale.x;
        const radiusB = isLast ? circleB.unitBase.lastRadius * circleB.unitBase.lastScale : circleB.unitBase.radius * circleB.unitBase.scale * circleB.unitBase.sizeScale.x;
        const dx = posA.x - posB.x;
        const dy = posA.y - posB.y;
        const distance = dx * dx + dy * dy;
        return distance < (radiusA + radiusB) * (radiusA + radiusB);
    }

    /**
     * 检查矩形和圆形之间是否发生碰撞
     * @param rect
     * @param circle
     * @param isLast   是否是前一帧
     */
    private checkRectangleCircleCollision(rect: Rectangle, circle: Circle, isLast: boolean = false): boolean {
        if (isLast && (!rect.unitBase.lastPosition || !circle.unitBase.lastPosition)) return false;
        const posA = isLast ? rect.unitBase.lastPosition : rect.unitBase.position;
        const posB = isLast ? circle.unitBase.lastPosition : circle.unitBase.position;
        const scaleA = isLast ? rect.unitBase.lastScale : rect.unitBase.scale;
        const scaleB = isLast ? circle.unitBase.lastScale : circle.unitBase.scale;
        const sizeScaleA = rect.unitBase.sizeScale;
        const sizeScaleB = circle.unitBase.sizeScale;
        let radius = isLast ? circle.unitBase.lastRadius : circle.unitBase.radius;
        let size = isLast ? rect.unitBase.lastSize : rect.unitBase.size;
        radius *= scaleB * sizeScaleB.x;
        size = { width: size.width * scaleA * sizeScaleA.x, height: size.height * scaleA * sizeScaleA.y };
        const rotation = (isLast ? rect.unitBase.lastRotation : rect.unitBase.rotation) * (Math.PI / 180);

        // 圆心绕矩形的锚点反向旋转后的坐标
        const rotatedPosB = rotatePointAround(posA, posB, -rotation);

        // 计算矩形边界
        const left = posA.x - size.width / 2;
        const right = posA.x + size.width / 2;
        const top = posA.y + size.height;
        const bottom = posA.y;

        // 计算矩形与圆心的最近点
        const nearestPoint = {
            x: Math.max(left, Math.min(right, rotatedPosB.x)),
            y: Math.max(bottom, Math.min(top, rotatedPosB.y))
        };

        const dx = nearestPoint.x - rotatedPosB.x;
        const dy = nearestPoint.y - rotatedPosB.y;

        // 检查最近点是否在圆内
        return dx * dx + dy * dy < radius * radius;
    }
}