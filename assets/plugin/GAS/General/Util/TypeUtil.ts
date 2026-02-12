// Runtime/Util/TypeUtil.ts
export class TypeUtil {
    public static GetAllSonTypesOf(parentType: Function): Function[] {
        const sonTypes: Function[] = [];
        const assemblies = [/* 这里可以填充你的程序集 */];

        for (const assembly of assemblies) {
            try {
                const types = assembly.GetTypes(); // 假设 GetTypes() 方法返回类型数组

                for (const type of types) {
                    if (this.IsSubclassOf(type, parentType) && !this.IsAbstract(type)) {
                        sonTypes.push(type);
                    }
                }
            } catch (error) {
                // 处理反射类型加载异常
            }
        }

        return sonTypes;
    }

    public static FindTypeInAllAssemblies(typeName: string): Function | null {
        const assemblies = [/* 这里可以填充你的程序集 */];

        for (const assembly of assemblies) {
            try {
                const type = assembly.GetType(typeName);
                if (type) {
                    return type;
                }
            } catch (error) {
                // 处理反射类型加载异常
            }
        }

        return null;
    }

    public static GetInheritanceChain(type: Function, fullName: boolean = true): string[] {
        const inheritanceChain: string[] = [];
        let currentType: Function | null = type;

        while (currentType) {
            const name = fullName ? currentType.name : currentType.name; // TypeScript 中的名称
            inheritanceChain.push(name);
            currentType = Object.getPrototypeOf(currentType); // 获取父类
        }

        return inheritanceChain;
    }

    private static IsSubclassOf(type: Function, parentType: Function): boolean {
        return type.prototype instanceof parentType;
    }

    private static IsAbstract(type: Function): boolean {
        return type.prototype.constructor.name === 'Abstract'; // 假设有一个 Abstract 类
    }
}