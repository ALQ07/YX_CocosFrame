// General/Util/DebugExtension.ts
// import { Color, Vector2, Vector3, Quaternion } from 'UnityEngine'; // 假设 UnityEngine 的类型定义

import { Color, Vec2, v2 } from "cc";

export class DebugExtension {
    public static DebugBox(center: Vec2, size: Vec2, angle: number, color: Color, showTime: number): void {
        const halfSize = size.multiply(v2(0, 0.5));
        const p1 = new Vec2(center.x - halfSize.x, center.y - halfSize.y);
        const p2 = new Vec2(center.x + halfSize.x, center.y - halfSize.y);
        const p3 = new Vec2(center.x + halfSize.x, center.y + halfSize.y);
        const p4 = new Vec2(center.x - halfSize.x, center.y + halfSize.y);

        // Rotate points around center
        const rotatedP1 = this.RotatePoint(center, p1, angle);
        const rotatedP2 = this.RotatePoint(center, p2, angle);
        const rotatedP3 = this.RotatePoint(center, p3, angle);
        const rotatedP4 = this.RotatePoint(center, p4, angle);

        this.DrawLine(rotatedP1, rotatedP2, color, showTime);
        this.DrawLine(rotatedP2, rotatedP3, color, showTime);
        this.DrawLine(rotatedP3, rotatedP4, color, showTime);
        this.DrawLine(rotatedP4, rotatedP1, color, showTime);
    }

    public static RotatePoint(center: Vec2, point: Vec2, angle: number): Vec2 {
        const cos = Math.cos(angle * (Math.PI / 180));
        const sin = Math.sin(angle * (Math.PI / 180));
        const x = cos * (point.x - center.x) - sin * (point.y - center.y) + center.x;
        const y = sin * (point.x - center.x) + cos * (point.y - center.y) + center.y;
        return new Vec2(x, y);
    }

    public static DebugDrawCircle(center: Vec2, radius: number, color: Color, showTime: number, segments: number = 120): void {
        const step = 360 / segments;
        let from = new Vec2(center.x + radius, center.y);
        for (let i = 0; i < segments; i++) {
            const to = new Vec2(center.x + radius * Math.cos((i + 1) * step * (Math.PI / 180)),
                center.y + radius * Math.sin((i + 1) * step * (Math.PI / 180)));
            this.DrawLine(from, to, color, showTime);
            from = to;
        }
    }

    public static DrawLine(start: Vec2, end: Vec2, color: Color, duration: number): void {
        // Implement the line drawing logic here, e.g., using Unity's Debug.DrawLine
        console.log(`Draw line from ${start} to ${end} with color ${color} for ${duration} seconds.`);
    }

    // Additional methods for drawing shapes can be added here
}