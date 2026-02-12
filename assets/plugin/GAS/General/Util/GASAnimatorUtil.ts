// General/Util/GASAnimatorUtil.ts
import { Animator } from 'UnityEngine'; // 假设 UnityEngine 的类型定义
import { AnimationClip } from 'UnityEngine'; // 假设 AnimationClip 的类型定义

export class GASAnimatorUtil {
    /**
     * 仅供编辑器使用
     * @param animator 动画控制器
     * @param layerIndex 层索引
     * @returns 动画状态字典
     */
    public static GetAllAnimationState(animator: Animator, layerIndex: number = 0): { [key: string]: AnimationClip } | null {
        // 目前返回 null，实际实现需要根据具体需求进行填充
        return null;
    }
}