// AbilityInstanceInfo.ts

import AbilityAsset from "./AbilityAsset";



export interface AbilityInstanceInfo {
    AbilityAsset: AbilityAsset; // Assuming AbilityAsset is defined elsewhere
    AbilityType: Function; // TypeScript equivalent for C# Type
}

export default AbilityInstanceInfo;