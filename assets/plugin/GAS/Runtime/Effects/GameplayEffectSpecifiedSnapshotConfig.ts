// GameplayEffectSpecifiedSnapshotConfig.ts

export enum ESnapshotTarget {
    Source = "Source", // 施法者
    Target = "Target"  // 持有者
}

export class GameplayEffectSpecifiedSnapshotConfig {
    private static readonly LABEL_WIDTH = 70;
    public SnapshotTarget: ESnapshotTarget;
    public AttributeName: string;

    public AttributeSetName: string;
    public AttributeShortName: string;

    constructor(snapshotTarget: ESnapshotTarget, attributeName: string) {
        this.SnapshotTarget = snapshotTarget;
        this.AttributeName = attributeName;
        this.AttributeSetName = '';
        this.AttributeShortName = '';

        this.onAttributeChanged();
    }

    private onAttributeChanged(): void {
        const split = this.AttributeName.split('.');
        this.AttributeSetName = split[0];
        this.AttributeShortName = split[1];
    }
}

export default GameplayEffectSpecifiedSnapshotConfig;