// AttributeValidator.ts

import ReflectionHelper from "./ReflectionHelper";

export class AttributeValidator {
    /**
     * 校验属性名称是否有效.
     * 使用示例：
     * ```typescript
     * if (!AttributeValidator.isValidAttributeName(value)) {
     *     console.error("属性名无效");
     * }
     * ```
     */
    public static isValidAttributeName(attributeName: string): boolean {
        return attributeName.trim() !== '' && ReflectionHelper.attributeNames.includes(attributeName);
    }
}