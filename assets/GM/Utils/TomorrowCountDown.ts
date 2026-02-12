import { CCObject, isValid } from "cc";
import GM from "../GM";
import Utils from "./Utils";

interface CountdownTimer {
    start(): void;
    stop(): void;
}

interface CountdownCallbacks {
    onTick: (hours: string, minutes: string, seconds: string) => void;
    onEndOfTomorrow: () => void;
}

export class TomorrowCountdown implements CountdownTimer {
    private intervalId?: any;

    constructor(private readonly callbacks: CountdownCallbacks, private readonly target?: CCObject) { }

    public start() {
        this.updateCountdown();
        this.intervalId = setInterval(() => (!this.target || isValid(this.target, true)) && this.updateCountdown(), 1000);
    }

    public stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = undefined;
        }
    }

    private updateCountdown() {
        const now = Utils.getNow();
        const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        let remainingMilliseconds = tomorrow.getTime() - now.getTime();

        // 如果已经过了明天凌晨，则触发结束回调并重新计算下一天的倒计时
        if (remainingMilliseconds < 0) {
            this.callbacks.onEndOfTomorrow();
            tomorrow.setDate(tomorrow.getDate() + 1);
            remainingMilliseconds = tomorrow.getTime() - now.getTime();
        }

        const remainingSeconds = Math.floor(remainingMilliseconds / 1000);
        const hours = this.padWithZero(Math.floor(remainingSeconds / 3600));
        const minutes = this.padWithZero(Math.floor((remainingSeconds % 3600) / 60));
        const seconds = this.padWithZero(remainingSeconds % 60);

        this.callbacks.onTick(hours, minutes, seconds);
    }

    private padWithZero(value: number): string {
        return value.toString().padStart(2, '0');
    }
}