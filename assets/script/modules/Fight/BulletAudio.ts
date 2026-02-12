import { _decorator, CCString, Component } from 'cc';
import GM from '../../../GM/GM';
const { ccclass, property } = _decorator;

@ccclass('BulletAudio')
export class BulletAudio extends Component {
    @property({ type: CCString, tooltip: '生成时播放的音频' })
    private OnStartAudio: string = '';
    @property({ type: CCString, tooltip: '持续播放的音频' })
    private OnStayAudio: string = '';
    @property({ type: CCString, tooltip: '命中时播放的音频' })
    private OnHitAudio: string = '';

    private loopAudioId: string = ''; // 用于存储当前播放的循环音效的ID，用于停止播放时使用

    public init() {
        if (this.OnStartAudio !== '') {
            GM.AudioMgr.playOneShot(`music/${this.OnStartAudio}`);
        }
        if (this.OnStayAudio !== '') {
            this.loopAudioId = GM.AudioMgr.playLoopEffect(`music/${this.OnStayAudio}`);
        }
    }

    private lastHitTime: number = 0;
    private hitCooldown: number = 0.2; // 冷却时间200毫秒

    public hit() {
        if (this.OnHitAudio !== '' && Date.now() - this.lastHitTime > this.hitCooldown * 1000) {
            GM.AudioMgr.playOneShot(`music/${this.OnHitAudio}`);
            this.lastHitTime = Date.now();
        }
    }

    public stop(): void {
        if (this.loopAudioId !== '') {
            GM.AudioMgr.stopLoopEffect(this.loopAudioId);
            this.loopAudioId = '';
        }
    }
}