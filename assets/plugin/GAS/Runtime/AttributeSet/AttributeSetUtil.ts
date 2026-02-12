// AttributeSetUtil.ts

type TypeToNameMap = Map<Function, string>;

export class AttributeSetUtil {
    private static attrSetNameCache: TypeToNameMap | null = null;

    public static Cache(typeToName: TypeToNameMap): void {
        this.attrSetNameCache = typeToName;
    }

    public static AttributeSetName(attrSetType: Function): string {
        if (this.attrSetNameCache === null) {
            return attrSetType.name; // Use the name of the function as a fallback
        }

        const value = this.attrSetNameCache.get(attrSetType);
        return value !== undefined ? value : attrSetType.name;
    }
}

export default AttributeSetUtil;