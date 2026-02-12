import { Trigfill } from "../../Fighting/Math";
import UnitBullet from "../../Fighting/Units/UnitBullet";
import UnitMonster from "../../Fighting/Units/UnitMonster";
import UnitSoldier from "../../Fighting/Units/UnitSoldier";
import { Point, Ray, rotatePointAround, UnitType } from "../../FightUtils";

// 碰撞体接口
export interface Collider {
  unitBase: UnitType;
  autoCheck: boolean;
  stepInfo: UnitInfo[];
  update: () => void;
}

export interface UnitInfo {
  position: {
    x: number,
    y: number
  },
  angle: number,
  size: {
    width: number;
    height: number;
  },
  radius: number,
  corners: { x: number, y: number }[],
  axis: { x: number, y: number }[],
}

/**
 * 获取矩形的四个角点坐标(锚点位于矩形中下部)
 * @param position 矩形的锚点坐标
 * @param width 矩形的宽度
 * @param height 矩形的高度
 * @param rotation 矩形的旋转角度(弧度)
 * @returns 旋转后四个角点的世界坐标
 */
function getOBBCorners(
  position: { x: number, y: number },
  width: number,
  height: number,
  rotation: number
): { x: number, y: number }[] {
  const { x: posX, y: posY } = position;
  const halfWidth = width / 2;

  const corners = [
    { x: -halfWidth, y: 0 },          // 左下角 (已调整锚点偏移)
    { x: halfWidth, y: 0 },           // 右下角
    { x: halfWidth, y: height },      // 右上角
    { x: -halfWidth, y: height }      // 左上角
  ];

  // 优化: 旋转角度为0时直接返回平移后的坐标
  if (rotation === 0) {
    return corners.map(({ x, y }) => ({ x: x + posX, y: y + posY }));
  }

  // 缓存三角函数计算结果
  const cos = Trigfill.cos(rotation);
  const sin = Trigfill.sin(rotation);

  // 合并旋转和坐标平移计算
  return corners.map(({ x, y }) => ({
    x: x * cos - y * sin + posX,
    y: x * sin + y * cos + posY
  }));
}

// 生成检测轴 (使用角度直接计算，避免从顶点推导)
function getAxesFromAngle(angle: number) {
  return [
    { x: Trigfill.cos(angle), y: Trigfill.sin(angle) },          // 沿矩形方向
    { x: Trigfill.cos(angle + Math.PI / 2), y: Trigfill.sin(angle + Math.PI / 2) } // 垂直矩形方向
  ];
}

/**
 *  矩形在法线上的投影
 * @param corners 
 * @param axis 
 * @returns  投影的最小值和最大值
 */
function projectOntoAxis(corners: { x: number, y: number }[], axis: { x: number, y: number }) {
  let min = Infinity;
  let max = -Infinity;

  for (const corner of corners) {
    const projection = (corner.x * axis.x + corner.y * axis.y); // 点到轴的投影
    min = Math.min(min, projection);
    max = Math.max(max, projection);
  }

  return { min, max }; // 返回投影的最小值和最大值
}

// 矩形类
export class Rectangle implements Collider {
  public readonly unitBase: UnitType;
  public readonly autoCheck: boolean;
  public stepInfo: UnitInfo[];

  constructor(unitBase: UnitType, autoCheck: boolean) {
    this.unitBase = unitBase;
    this.autoCheck = autoCheck;
    this.update();
  }

  // 根据步数获取单位信息
  public update() {
    const step = 2;
    let infoArray: UnitInfo[] = [];
    for (let i = 0; i < step; i++) {
      let info = null;
      const pos = this.unitBase instanceof UnitSoldier ? this.unitBase.colliderPosition : this.unitBase.position;
      const lastPos = this.unitBase instanceof UnitSoldier ? this.unitBase.lastColliderPosition : this.unitBase.lastPosition;
      if (i !== step - 1) {
        if (!lastPos) {
          info = null;
        } else {
          info = {
            position: {
              x: lastPos.x + (pos.x - lastPos.x) * i / step,
              y: lastPos.y + (pos.y - lastPos.y) * i / step,
            },
            rotation: this.unitBase.lastRotation + (this.unitBase.rotation - this.unitBase.lastRotation) * i / step,
            scale: this.unitBase.lastScale + (this.unitBase.scale - this.unitBase.lastScale) * (i + 1) / step,
            size: {
              width: this.unitBase.lastSize.width + (this.unitBase.size.width - this.unitBase.lastSize.width) * i / step,
              height: this.unitBase.lastSize.height + (this.unitBase.size.height - this.unitBase.lastSize.height) * i / step,
            },
            sizeScale: {
              x: this.unitBase.lastSizeScale.x + (this.unitBase.sizeScale.x - this.unitBase.lastSizeScale.x) * i / step,
              y: this.unitBase.lastSizeScale.y + (this.unitBase.sizeScale.y - this.unitBase.lastSizeScale.y) * i / step,
            },
            radius: this.unitBase.lastRadius + (this.unitBase.radius - this.unitBase.lastRadius) * i / step,
          };
        }
      } else {
        info = {
          position: pos,
          rotation: this.unitBase.rotation,
          scale: this.unitBase.scale,
          size: this.unitBase.size,
          sizeScale: this.unitBase.sizeScale,
          radius: this.unitBase.radius,
        };
      }
      if (info) {
        const position = info.position;
        const angle = info.rotation * (Math.PI / 180);
        const size = {
          width: info.size.width * info.scale * info.sizeScale.x,
          height: info.size.height * info.scale * info.sizeScale.y,
        }
        const radius = info.radius * info.scale * info.sizeScale.x;
        const corners = getOBBCorners(position, size.width, size.height, angle);
        const axis = getAxesFromAngle(angle);
        infoArray[i] = {
          position,
          angle,
          size,
          radius,
          corners,
          axis,
        };
      } else {
        infoArray[i] = null;
      }
    }
    this.stepInfo = infoArray;
  }
}

// 圆形类
export class Circle implements Collider {
  public readonly unitBase: UnitType;
  public readonly autoCheck: boolean;
  public stepInfo: UnitInfo[];

  constructor(unitBase: UnitType, autoCheck: boolean) {
    this.unitBase = unitBase;
    this.autoCheck = autoCheck;
    this.update();
  }

  // 根据步数获取单位信息
  public update() {
    const step = 2;
    let infoArray: UnitInfo[] = [];
    for (let i = 0; i < step; i++) {
      let info = null;
      const pos = this.unitBase instanceof UnitSoldier ? this.unitBase.colliderPosition : this.unitBase.position;
      const lastPos = this.unitBase instanceof UnitSoldier ? this.unitBase.lastColliderPosition : this.unitBase.lastPosition;
      if (i !== step - 1) {
        if (!lastPos) {
          info = null;
        } else {
          info = {
            position: {
              x: lastPos.x + (pos.x - lastPos.x) * i / step,
              y: lastPos.y + (pos.y - lastPos.y) * i / step,
            },
            rotation: this.unitBase.lastRotation + (this.unitBase.rotation - this.unitBase.lastRotation) * i / step,
            scale: this.unitBase.lastScale + (this.unitBase.scale - this.unitBase.lastScale) * (i + 1) / step,
            size: {
              width: this.unitBase.lastSize.width + (this.unitBase.size.width - this.unitBase.lastSize.width) * i / step,
              height: this.unitBase.lastSize.height + (this.unitBase.size.height - this.unitBase.lastSize.height) * i / step,
            },
            sizeScale: {
              x: this.unitBase.lastSizeScale.x + (this.unitBase.sizeScale.x - this.unitBase.lastSizeScale.x) * i / step,
              y: this.unitBase.lastSizeScale.y + (this.unitBase.sizeScale.y - this.unitBase.lastSizeScale.y) * i / step,
            },
            radius: this.unitBase.lastRadius + (this.unitBase.radius - this.unitBase.lastRadius) * i / step,
          };
        }
      } else {
        info = {
          position: pos,
          rotation: this.unitBase.rotation,
          scale: this.unitBase.scale,
          size: this.unitBase.size,
          sizeScale: this.unitBase.sizeScale,
          radius: this.unitBase.radius,
        };
      }

      if (info) {
        const position = info.position;
        const angle = info.rotation * (Math.PI / 180);
        const size = {
          width: info.size.width * info.scale * info.sizeScale.x,
          height: info.size.height * info.scale * info.sizeScale.y,
        }
        const radius = info.radius * info.scale * info.sizeScale.x;
        const corners = getOBBCorners(position, size.width, size.height, angle);
        const axis = getAxesFromAngle(angle);
        infoArray[i] = {
          position,
          angle,
          size,
          radius,
          corners,
          axis,
        };
      } else {
        infoArray[i] = null;
      }
    }
    this.stepInfo = infoArray;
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
    this._colliders = [];
    ColliderMgr._instance = null;
  }

  /**
   * 优化后的排序函数：使用索引数组和预计算y值
   * @param colliders 要排序的碰撞体数组
   * @param filterFn 过滤函数，返回true表示需要包含该碰撞体
   * @returns 排序后的碰撞体数组
   */
  private sortCollidersByYPosition(colliders: Collider[], filterFn: (c: Collider) => boolean): Collider[] {
    const indices: number[] = [];
    const yValues: number[] = [];

    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (filterFn(c)) {
        indices.push(i);
        yValues.push(c.unitBase.position.y);
      }
    }

    // 仅当数组长度大于1时才进行排序
    if (indices.length > 1) {
      indices.sort((a, b) => yValues[a] - yValues[b]);
    }

    // 根据排序后的索引获取结果
    const result: Collider[] = new Array(indices.length);
    for (let i = 0; i < indices.length; i++) {
      result[i] = colliders[indices[i]];
    }

    return result;
  }

  public checkAllCollisions() {
    const bullets: Collider[] = this._colliders.filter(c => c.unitBase instanceof UnitBullet).sort((a, b) => {
      return b.unitBase.position.y - a.unitBase.position.y;
    });
    // 使用优化后的排序函数
    const monsters = this.sortCollidersByYPosition(this._colliders, c => c.unitBase instanceof UnitMonster);
    const len1 = bullets.length;
    const len2 = monsters.length;
    for (let i = 0; i < len1; i++) {
      for (let j = 0; j < len2; j++) {
        this.checkCollision(bullets[i], monsters[j]);
      }
    }
  }
  /**
   * 检查两个碰撞体之间的碰撞状态并触发相应事件
   * @param colliderA 碰撞体A
   * @param colliderB 碰撞体B
   */
  private checkCollision(colliderA: Collider, colliderB: Collider): void {
    // 基础条件检查：过滤非活动状态或无需检测的碰撞对
    if (!colliderA.unitBase.active || !colliderB.unitBase.active ||
      !colliderA.autoCheck || !colliderB.autoCheck ||
      (colliderA.unitBase.parentTarget === colliderB.unitBase) ||
      (colliderB.unitBase.parentTarget === colliderA.unitBase)) {
      return;
    }

    // 获取碰撞状态数组 [上一帧状态, 当前帧状态, ...其他可能状态]
    const collisionStates = this.stepColliding(colliderA, colliderB);
    const previousCollision = collisionStates[0];
    const currentCollision = collisionStates[1] || collisionStates.slice(2).some(state => state);

    // 确定事件触发方向（子弹优先作为触发源）
    const triggerSource = colliderA.unitBase instanceof UnitBullet ? colliderA : colliderB;
    const triggerTarget = triggerSource === colliderA ? colliderB : colliderA;

    // 根据碰撞状态变化触发相应事件
    if (currentCollision) {
      if (!previousCollision) {
        triggerSource.unitBase.colliderComponent.onTriggerEnter(triggerTarget.unitBase);
      } else {
        triggerSource.unitBase.colliderComponent.onTriggerStay(triggerTarget.unitBase);
      }
    } else if (previousCollision) {
      triggerSource.unitBase.colliderComponent.onTriggerExit(triggerTarget.unitBase);
    }
  }

  /**
   * 分步检查两个碰撞体是否发生碰撞
   * @param colliderA 
   * @param colliderB
   * @param step  步数
   */
  public stepColliding(colliderA: Collider, colliderB: Collider, step: number = 2): boolean[] {
    const states: boolean[] = [];
    const unitA = colliderA.stepInfo;
    const unitB = colliderB.stepInfo;
    for (let i = 0; i < step; i++) {
      if (colliderA instanceof Rectangle && colliderB instanceof Rectangle) {
        states.push(this.checkRectangleCollision(unitA[i], unitB[i]));
      } else if (colliderA instanceof Circle && colliderB instanceof Circle) {
        states.push(this.checkCircleCollision(unitA[i], unitB[i]));
      } else if (colliderA instanceof Rectangle && colliderB instanceof Circle) {
        states.push(this.checkRectangleCircleCollision(unitA[i], unitB[i]));
      } else if (colliderA instanceof Circle && colliderB instanceof Rectangle) {
        states.push(this.checkRectangleCircleCollision(unitB[i], unitA[i]));
      }
    }
    return states;
  }

  /**
   * 检查两个碰撞体是否发生碰撞
   * @param colliderA 
   * @param colliderB
   */
  public isColliding(colliderA: Collider, colliderB: Collider): boolean {
    const unitA = colliderA.stepInfo[colliderA.stepInfo.length - 1];
    const unitB = colliderB.stepInfo[colliderB.stepInfo.length - 1];
    if (colliderA instanceof Rectangle && colliderB instanceof Rectangle) {
      return this.checkRectangleCollision(unitA, unitB);
    } else if (colliderA instanceof Circle && colliderB instanceof Circle) {
      return this.checkCircleCollision(unitA, unitB);
    } else if (colliderA instanceof Rectangle && colliderB instanceof Circle) {
      return this.checkRectangleCircleCollision(unitA, unitB);
    } else if (colliderA instanceof Circle && colliderB instanceof Rectangle) {
      return this.checkRectangleCircleCollision(unitB, unitA);
    }
  }

  /**
   * 检查两个矩形之间是否发生碰撞(矩形描点为中间底部，各自有旋转)
   * @param unitA 第一个碰撞单元
   * @param unitB 第二个碰撞单元
   * @returns 是否发生碰撞
   */
  private checkRectangleCollision(unitA: UnitInfo, unitB: UnitInfo): boolean {
    // 基础空值检查
    if (!unitA || !unitB || !unitA.size || !unitB.size || !unitA.position || !unitB.position) {
      return false;
    }

    // 计算实际尺寸 (考虑缩放)
    const sizeA = unitA.size;
    const sizeB = unitB.size;

    // 如果都无旋转直接使用AABB相交检测
    if (unitA.angle === 0 && unitB.angle === 0) {
      const leftA = unitA.position.x - sizeA.width / 2;
      const rightA = unitA.position.x + sizeA.width / 2;
      const topA = unitA.position.y + sizeA.height;
      const bottomA = unitA.position.y;

      const leftB = unitB.position.x - sizeB.width / 2;
      const rightB = unitB.position.x + sizeB.width / 2;
      const topB = unitB.position.y + sizeB.height;
      const bottomB = unitB.position.y;

      return !(rightA < leftB || leftA > rightB || bottomA > topB || topA < bottomB);
    }

    const axes = unitA.axis.concat(unitB.axis);

    // 检查所有轴上的投影分离
    for (const axis of axes) {
      const projectionA = projectOntoAxis(unitA.corners, axis);
      const projectionB = projectOntoAxis(unitB.corners, axis);

      // 投影不重叠，分离轴找到，无碰撞
      if (projectionA.max < projectionB.min || projectionB.max < projectionA.min) {
        return false;
      }
    }

    return true; // 所有轴都重叠，发生碰撞
  }

  /**
   * 检查圆形和圆形之间是否发生碰撞
   * @param unitA
   * @param unitA
   */
  private checkCircleCollision(unitA: UnitInfo, unitB: UnitInfo): boolean {
    if (!unitA || !unitB) return false;
    const dx = unitA.position.x - unitB.position.x;
    const dy = unitA.position.y - unitB.position.y;
    const distance = dx * dx + dy * dy;
    return distance < (unitA.radius + unitB.radius) * (unitA.radius + unitB.radius);
  }

  /**
   * 检查矩形和圆形之间是否发生碰撞
   * @param unitA
   * @param UnitB
   */
  private checkRectangleCircleCollision(unitA: UnitInfo, unitB: UnitInfo): boolean {
    if (!unitA || !unitB) return false;
    // 圆心绕矩形的锚点反向旋转后的坐标
    const rotatedPosB = rotatePointAround(unitA.position, unitB.position, -unitA.angle);

    // 计算矩形边界
    const left = unitA.position.x - unitA.size.width / 2;
    const right = unitA.position.x + unitA.size.width / 2;
    const top = unitA.position.y + unitA.size.height;
    const bottom = unitA.position.y;

    // 计算矩形与圆心的最近点
    const nearestPoint = {
      x: Math.max(left, Math.min(right, rotatedPosB.x)),
      y: Math.max(bottom, Math.min(top, rotatedPosB.y))
    };

    const dx = nearestPoint.x - rotatedPosB.x;
    const dy = nearestPoint.y - rotatedPosB.y;

    // 检查最近点是否在圆内
    return dx * dx + dy * dy < unitB.radius * unitB.radius;
  }

  /**
   * 计算射线与线段的交点
   * @param rayOrigin 射线起点
   * @param rayDirection 射线方向
   * @param p1 线段起点
   * @param p2 线段终点
   * @returns 交点信息（t值和交点坐标），如果没有交点则返回null
   */
  private getLineSegmentIntersection(rayOrigin: Point, rayDirection: Point, p1: Point, p2: Point): { t: number, point: Point } | null {
    const v1 = { x: rayOrigin.x, y: rayOrigin.y };
    const v2 = { x: rayDirection.x, y: rayDirection.y };
    const v3 = { x: p1.x, y: p1.y };
    const v4 = { x: p2.x - p1.x, y: p2.y - p1.y };

    const den = v2.x * v4.y - v2.y * v4.x;

    if (den === 0) {
      return null; // 平行或共线
    }

    const t = ((v3.x - v1.x) * v4.y - (v3.y - v1.y) * v4.x) / den;
    const u = ((v3.x - v1.x) * v2.y - (v3.y - v1.y) * v2.x) / den;

    if (t >= 0 && u >= 0 && u <= 1) {
      const intersectionPoint = { x: v1.x + t * v2.x, y: v1.y + t * v2.y };
      return { t, point: intersectionPoint };
    }

    return null;
  }

  /**
   * 射线与矩形碰撞检测
   * @param ray 射线
   * @param rectangle 矩形碰撞体
   * @returns 交点信息，如果没有交点则返回null
   */
  private rayIntersectsRectangle(ray: Ray, rectangle: Rectangle): { point: Point, collider: Rectangle } | null {
    let minT = Infinity;
    let closestPoint: Point | null = null;
    const info = rectangle.stepInfo[rectangle.stepInfo.length - 1];
    // 遍历矩形的四条边
    for (let i = 0; i < 4; i++) {
      const p1 = info.corners[i];
      const p2 = info.corners[(i + 1) % 4];

      const intersection = this.getLineSegmentIntersection(ray.origin, ray.direction, p1, p2);

      if (intersection && intersection.t < minT) {
        minT = intersection.t;
        closestPoint = intersection.point;
      }
    }

    if (closestPoint) {
      return { point: closestPoint, collider: rectangle };
    }

    return null;
  }

  /**
   * 射线与圆形碰撞检测
   * @param ray 射线
   * @param circle 圆形碰撞体
   * @returns 交点信息，如果没有交点则返回null
   */
  private rayIntersectsCircle(ray: Ray, circle: Circle): { point: Point, collider: Circle } | null {
    const info = circle.stepInfo[circle.stepInfo.length - 1];
    const oc = { x: ray.origin.x - info.position.x, y: ray.origin.y - info.position.y };
    const a = ray.direction.x * ray.direction.x + ray.direction.y * ray.direction.y;
    const b = 2 * (oc.x * ray.direction.x + oc.y * ray.direction.y);
    const c = oc.x * oc.x + oc.y * oc.y - info.radius * info.radius;

    const discriminant = b * b - 4 * a * c;

    if (discriminant < 0) {
      return null; // 没有实数解，射线不与圆相交
    }

    const t1 = (-b - Math.sqrt(discriminant)) / (2 * a);
    const t2 = (-b + Math.sqrt(discriminant)) / (2 * a);

    let t = Infinity;

    if (t1 >= 0 && t1 < t) {
      t = t1;
    }
    if (t2 >= 0 && t2 < t) {
      t = t2;
    }

    if (t === Infinity) {
      return null; // 没有在射线方向上的交点
    }

    const intersectionPoint = { x: ray.origin.x + t * ray.direction.x, y: ray.origin.y + t * ray.direction.y };
    return { point: intersectionPoint, collider: circle };
  }

  /**
   * 射线检测主方法
   * @param ray 射线
   * @returns 最近的交点信息，如果没有交点则返回null
   */
  public raycast(ray: Ray): { point: Point, collider: Collider } | null {
    // 归一化射线方向
    const directionLength = Math.sqrt(ray.direction.x * ray.direction.x + ray.direction.y * ray.direction.y);
    if (directionLength === 0) {
      return null; // 射线方向为零向量，无法进行检测
    }
    const normalizedDirection = { x: ray.direction.x / directionLength, y: ray.direction.y / directionLength };
    const normalizedRay: Ray = { origin: ray.origin, direction: normalizedDirection };

    let closestIntersection: { point: Point, collider: Collider } | null = null;
    let minDistanceSq = Infinity;

    for (const collider of this._colliders) {
      if (!(collider.unitBase instanceof UnitMonster)) continue;
      let intersection: { point: Point, collider: Collider } | null = null;

      if (collider instanceof Rectangle) {
        intersection = this.rayIntersectsRectangle(normalizedRay, collider);
      } else if (collider instanceof Circle) {
        intersection = this.rayIntersectsCircle(normalizedRay, collider);
      }

      if (intersection) {
        const dx = intersection.point.x - normalizedRay.origin.x;
        const dy = intersection.point.y - normalizedRay.origin.y;
        const distanceSq = dx * dx + dy * dy;

        if (distanceSq < minDistanceSq) {
          minDistanceSq = distanceSq;
          closestIntersection = intersection;
        }
      }
    }

    return closestIntersection;
  }
}