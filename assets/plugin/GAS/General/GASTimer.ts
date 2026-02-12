// Runtime/General/GASTimer.ts
export class GASTimer {
    private static _deltaTime: number = 0;
    private static _currentFrameCount: number = 0;
    private static _startTimestamp: number = 0;
    private static _pauseTimestamp: number = 0;
    private static _frameRate: number = 60;

    public static Timestamp(): number {
        return Date.now() + this._deltaTime;
    }

    public static TimestampSeconds(): number {
        return this.Timestamp() / 1000;
    }

    public static get CurrentFrameCount(): number {
        return this._currentFrameCount;
    }

    public static UpdateCurrentFrameCount(): void {
        this._currentFrameCount = Math.floor((this.Timestamp() - this._startTimestamp) / 1000 * this._frameRate);
    }

    public static InitStartTimestamp(): void {
        this._startTimestamp = this.Timestamp();
    }

    public static Pause(): void {
        this._pauseTimestamp = this.Timestamp();
    }

    public static Unpause(): void {
        this._deltaTime -= (this.Timestamp() - this._pauseTimestamp);
    }

    public static get FrameRate(): number {
        return this._frameRate;
    }
}