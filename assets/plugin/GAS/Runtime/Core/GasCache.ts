// GasCache.ts

import { AttributeSetUtil } from "../AttributeSet/AttributeSetUtil";

export class GasCache {
    public static cacheAttributeSetName(attrSetTypeToName: Map<Function, string>): void {
        AttributeSetUtil.Cache(attrSetTypeToName);
    }
}

export default GasCache;