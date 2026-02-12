import { _decorator, Component, Node, ProgressBar, Slider, Sprite, Toggle, ToggleContainer } from 'cc';
import { ShowTabView } from '../Common/ShowTab/UIShowTab';
import GM from '../../../GM/GM';
import Utils from '../../../GM/Utils/Utils';
const { ccclass, property } = _decorator;

@ccclass('UISetting')
export class UISetting extends Component implements ShowTabView {
    changeView(tabName: string) {
        //this.updateUI();
    }
    private MusicToggle: Toggle;
    private MusicSlider: Slider;
    private MusicProgress: ProgressBar;
    private SoundEffectToggle: Toggle;
    private SoundEffectSlider: Slider;
    private SoundProgress: ProgressBar;
    private RoleEffectToggle: Toggle;
    private RoleEffectSlider: Slider;
    private RoleEffectProgress: ProgressBar;
    private JumpTextNumSlider: Slider;
    private JumpTextNumProgress: ProgressBar;
    private EffectNumSlider: Slider;
    private EffectNumProgress: ProgressBar;
    private ImageQualityToggleGroup: ToggleContainer;
    private ImageQualityLowToggle: Toggle;
    private ImageQualityMiddleToggle: Toggle;
    private ImageQualityHighToggle: Toggle;
    private InvitationVibrationToggle: Toggle;
    private FriendInvitationToggle: Toggle;

    protected onLoad(): void {
        this.MusicToggle = this.node.getChildByPath('SettingList/List1/Toggle').getComponent(Toggle);
        this.MusicSlider = this.node.getChildByPath('SettingList/List1/Slider').getComponent(Slider);
        this.MusicProgress = this.node.getChildByPath('SettingList/List1/Slider').getComponent(ProgressBar);
        this.SoundEffectToggle = this.node.getChildByPath('SettingList/List2/Toggle').getComponent(Toggle);
        this.SoundEffectSlider = this.node.getChildByPath('SettingList/List2/Slider').getComponent(Slider);
        this.SoundProgress = this.node.getChildByPath('SettingList/List2/Slider').getComponent(ProgressBar);
        this.RoleEffectToggle = this.node.getChildByPath('SettingList/List3/Toggle').getComponent(Toggle);
        this.RoleEffectSlider = this.node.getChildByPath('SettingList/List3/Slider').getComponent(Slider);
        this.RoleEffectProgress = this.node.getChildByPath('SettingList/List3/Slider').getComponent(ProgressBar);
        this.JumpTextNumSlider = this.node.getChildByPath('SettingList/List4/Slider').getComponent(Slider);
        this.JumpTextNumProgress = this.node.getChildByPath('SettingList/List4/Slider').getComponent(ProgressBar);
        this.EffectNumSlider = this.node.getChildByPath('SettingList/List5/Slider').getComponent(Slider);
        this.EffectNumProgress = this.node.getChildByPath('SettingList/List5/Slider').getComponent(ProgressBar);
        this.ImageQualityToggleGroup = this.node.getChildByPath('SettingList/List6/ToggleGroup').getComponent(ToggleContainer);
        this.ImageQualityLowToggle = this.node.getChildByPath('SettingList/List6/ToggleGroup/Toggle').getComponent(Toggle);
        this.ImageQualityMiddleToggle = this.node.getChildByPath('SettingList/List6/ToggleGroup/Toggle-001').getComponent(Toggle);
        this.ImageQualityHighToggle = this.node.getChildByPath('SettingList/List6/ToggleGroup/Toggle-002').getComponent(Toggle);
        this.InvitationVibrationToggle = this.node.getChildByPath('SettingList/List7/Toggle').getComponent(Toggle);
        this.FriendInvitationToggle = this.node.getChildByPath('SettingList/List8/Toggle').getComponent(Toggle);
    }

    protected updateUI(): void {
        this.scheduleOnce(() => {
            this.MusicProgress.progress = Utils.getLocalDataByUid('MusicVolume', GM.player.playerInfo.uid.toString()) == null ? 1 : Utils.getLocalDataByUid('MusicVolume', GM.player.playerInfo.uid.toString());
            this.SoundProgress.progress = Utils.getLocalDataByUid('SoundEffectVolume', GM.player.playerInfo.uid.toString()) == null ? 1 : Utils.getLocalDataByUid('SoundEffectVolume', GM.player.playerInfo.uid.toString());
            this.RoleEffectProgress.progress = Utils.getLocalDataByUid('RoleEffectVolume', GM.player.playerInfo.uid.toString()) == null ? 1 : Utils.getLocalDataByUid('RoleEffectVolume', GM.player.playerInfo.uid.toString());
            this.JumpTextNumProgress.progress = Utils.getLocalDataByUid('JumpTextNum', GM.player.playerInfo.uid.toString()) == null ? 1 : Utils.getLocalDataByUid('JumpTextNum', GM.player.playerInfo.uid.toString());
            this.EffectNumProgress.progress = Utils.getLocalDataByUid('EffectNum', GM.player.playerInfo.uid.toString()) == null ? 1 : Utils.getLocalDataByUid('EffectNum', GM.player.playerInfo.uid.toString());
        }, 0.01);
        this.MusicToggle.isChecked = Utils.getLocalDataByUid('MusicToggle', GM.player.playerInfo.uid.toString()) == null ? true : Utils.getLocalDataByUid('MusicToggle', GM.player.playerInfo.uid.toString());
        this.MusicSlider.progress = Utils.getLocalDataByUid('MusicVolume', GM.player.playerInfo.uid.toString()) == null ? 1 : Utils.getLocalDataByUid('MusicVolume', GM.player.playerInfo.uid.toString());
        this.MusicSlider.node.children[0].getComponent(Sprite).grayscale = !this.MusicToggle.isChecked;
        this.MusicSlider.node.children[1].getComponent(Sprite).grayscale = !this.MusicToggle.isChecked;
        // this.MusicSlider.node.children[0].getComponent(Sprite).fillRange = this.MusicSlider.progress;
        this.SoundEffectToggle.isChecked = Utils.getLocalDataByUid('SoundEffectToggle', GM.player.playerInfo.uid.toString()) == null ? true : Utils.getLocalDataByUid('SoundEffectToggle', GM.player.playerInfo.uid.toString());
        this.SoundEffectSlider.progress = Utils.getLocalDataByUid('SoundEffectVolume', GM.player.playerInfo.uid.toString()) == null ? 1 : Utils.getLocalDataByUid('SoundEffectVolume', GM.player.playerInfo.uid.toString());
        this.SoundEffectSlider.node.children[0].getComponent(Sprite).grayscale = !this.SoundEffectToggle.isChecked;
        this.SoundEffectSlider.node.children[1].getComponent(Sprite).grayscale = !this.SoundEffectToggle.isChecked;
        // this.SoundEffectSlider.node.children[0].getComponent(Sprite).fillRange = this.SoundEffectSlider.progress;
        this.RoleEffectToggle.isChecked = Utils.getLocalDataByUid('RoleEffectToggle', GM.player.playerInfo.uid.toString()) == null ? true : Utils.getLocalDataByUid('RoleEffectToggle', GM.player.playerInfo.uid.toString());
        this.RoleEffectSlider.progress = Utils.getLocalDataByUid('RoleEffectVolume', GM.player.playerInfo.uid.toString()) == null ? 1 : Utils.getLocalDataByUid('RoleEffectVolume', GM.player.playerInfo.uid.toString());
        // this.RoleEffectSlider.node.children[0].getComponent(Sprite).grayscale = this.RoleEffectToggle.isChecked;
        // this.RoleEffectSlider.node.children[1].getComponent(Sprite).grayscale = this.RoleEffectToggle.isChecked;
        // this.RoleEffectSlider.node.children[0].getComponent(Sprite).fillRange = this.RoleEffectSlider.progress;
        this.JumpTextNumSlider.progress = Utils.getLocalDataByUid('JumpTextNum', GM.player.playerInfo.uid.toString()) == null ? 1 : Utils.getLocalDataByUid('JumpTextNum', GM.player.playerInfo.uid.toString());
        this.JumpTextNumSlider.node.children[0].getComponent(Sprite).fillRange = this.JumpTextNumSlider.progress;
        this.EffectNumSlider.progress = Utils.getLocalDataByUid('EffectNum', GM.player.playerInfo.uid.toString()) == null ? 1 : Utils.getLocalDataByUid('EffectNum', GM.player.playerInfo.uid.toString());
        this.ImageQualityLowToggle.isChecked = Utils.getLocalDataByUid('ImageQuality', GM.player.playerInfo.uid.toString()) == null ? false : Utils.getLocalDataByUid('ImageQuality', GM.player.playerInfo.uid.toString()) == 0;
        this.ImageQualityMiddleToggle.isChecked = Utils.getLocalDataByUid('ImageQuality', GM.player.playerInfo.uid.toString()) == null ? true : Utils.getLocalDataByUid('ImageQuality', GM.player.playerInfo.uid.toString()) == 1;
        this.ImageQualityHighToggle.isChecked = Utils.getLocalDataByUid('ImageQuality', GM.player.playerInfo.uid.toString()) == null ? false : Utils.getLocalDataByUid('ImageQuality', GM.player.playerInfo.uid.toString()) == 2;
        this.InvitationVibrationToggle.isChecked = Utils.getLocalDataByUid('InvitationVibration', GM.player.playerInfo.uid.toString()) == null ? true : Utils.getLocalDataByUid('InvitationVibration', GM.player.playerInfo.uid.toString());
        this.FriendInvitationToggle.isChecked = Utils.getLocalDataByUid('FriendInvitation', GM.player.playerInfo.uid.toString()) == null ? true : Utils.getLocalDataByUid('FriendInvitation', GM.player.playerInfo.uid.toString());
    }

    protected start(): void {
        this.updateUI();
        this.MusicToggle.node.on('toggle', this.musicToggle, this);
        this.MusicSlider.node.on('slide', this.musicSlider, this);
        this.SoundEffectToggle.node.on('toggle', this.soundEffectToggle, this);
        this.SoundEffectSlider.node.on('slide', this.soundEffectSlider, this);
        this.RoleEffectToggle.node.on('toggle', this.roleEffectToggle, this);
        this.RoleEffectSlider.node.on('slide', this.roleEffectSlider, this);
        this.JumpTextNumSlider.node.on('slide', this.jumpTextNumSlider, this);
        this.EffectNumSlider.node.on('slide', this.effectNumSlider, this);
        this.ImageQualityLowToggle.node.on('toggle', this.imageQualityLowToggle, this);
        this.ImageQualityMiddleToggle.node.on('toggle', this.imageQualityMiddleToggle, this);
        this.ImageQualityHighToggle.node.on('toggle', this.imageQualityHighToggle, this);
        this.InvitationVibrationToggle.node.on('toggle', this.invitationVibrationToggle, this);
        this.FriendInvitationToggle.node.on('toggle', this.friendInvitationToggle, this);
    }

    musicToggle(toggle: Toggle) {
        Utils.setLocalDataByUid('MusicToggle', GM.player.playerInfo.uid.toString(), toggle.isChecked);
        if (toggle.isChecked) {
            GM.AudioMgr.setBgmVolume(this.MusicSlider.progress);
            this.MusicSlider.node.children[0].getComponent(Sprite).grayscale = false;
            this.MusicSlider.node.children[1].getComponent(Sprite).grayscale = false;
        } else {
            GM.AudioMgr.setBgmVolume(0);
            this.MusicSlider.node.children[0].getComponent(Sprite).grayscale = true;
            this.MusicSlider.node.children[1].getComponent(Sprite).grayscale = true;
        }
    }

    musicSlider(slider: Slider) {
        Utils.setLocalDataByUid('MusicVolume', GM.player.playerInfo.uid.toString(), slider.progress);
        // this.MusicSlider.node.children[0].getComponent(Sprite).fillRange = slider.progress;
        this.MusicProgress.progress = slider.progress;
        GM.AudioMgr.setBgmVolume(slider.progress); // 设置音效音量
    }

    soundEffectToggle(toggle: Toggle) {
        Utils.setLocalDataByUid('SoundEffectToggle', GM.player.playerInfo.uid.toString(), toggle.isChecked);
        if (toggle.isChecked) {
            GM.AudioMgr.setEffectVolume(this.SoundEffectSlider.progress);
            this.SoundEffectSlider.node.children[0].getComponent(Sprite).grayscale = false;
            this.SoundEffectSlider.node.children[1].getComponent(Sprite).grayscale = false;
        }
        else {
            GM.AudioMgr.setEffectVolume(0);
            this.SoundEffectSlider.node.children[0].getComponent(Sprite).grayscale = true;
            this.SoundEffectSlider.node.children[1].getComponent(Sprite).grayscale = true;
        }
    }

    soundEffectSlider(slider: Slider) {
        Utils.setLocalDataByUid('SoundEffectVolume', GM.player.playerInfo.uid.toString(), slider.progress);
        // this.SoundEffectSlider.node.children[0].getComponent(Sprite).fillRange = slider.progress;
        this.SoundProgress.progress = slider.progress;
        GM.AudioMgr.setEffectVolume(slider.progress); // 设置音效音量
    }

    roleEffectToggle(toggle: Toggle) {
        Utils.setLocalDataByUid('RoleEffectToggle', GM.player.playerInfo.uid.toString(), toggle.isChecked);
        if (toggle.isChecked) {
            //GM.AudioMgr.setRoleEffectVolume(this.RoleEffectSlider.progress);
            this.RoleEffectSlider.node.children[0].getComponent(Sprite).grayscale = false;
            this.RoleEffectSlider.node.children[1].getComponent(Sprite).grayscale = false;
        }
        else {
            //GM.AudioMgr.setRoleEffectVolume(0);
            this.RoleEffectSlider.node.children[0].getComponent(Sprite).grayscale = true;
            this.RoleEffectSlider.node.children[1].getComponent(Sprite).grayscale = true;
        }
    }

    roleEffectSlider(slider: Slider) {
        Utils.setLocalDataByUid('RoleEffectVolume', GM.player.playerInfo.uid.toString(), slider.progress);
        // this.RoleEffectSlider.node.children[0].getComponent(Sprite).fillRange = slider.progress;
        this.RoleEffectProgress.progress = slider.progress;
    }

    jumpTextNumSlider(slider: Slider) {
        Utils.setLocalDataByUid('JumpTextNum', GM.player.playerInfo.uid.toString(), slider.progress);
        // this.JumpTextNumSlider.node.children[0].getComponent(Sprite).fillRange = slider.progress;
        this.JumpTextNumProgress.progress = slider.progress;
    }

    effectNumSlider(slider: Slider) {
        Utils.setLocalDataByUid('EffectNum', GM.player.playerInfo.uid.toString(), slider.progress);
        // this.EffectNumSlider.node.children[0].getComponent(Sprite).fillRange = slider.progress;
        this.EffectNumProgress.progress = slider.progress;
    }

    imageQualityLowToggle(toggle: Toggle) {
        if (toggle.isChecked) {
            Utils.setLocalDataByUid('ImageQuality', GM.player.playerInfo.uid.toString(), 0);
        }
    }

    imageQualityMiddleToggle(toggle: Toggle) {
        if (toggle.isChecked) {
            Utils.setLocalDataByUid('ImageQuality', GM.player.playerInfo.uid.toString(), 1);
        }
    }

    imageQualityHighToggle(toggle: Toggle) {
        if (toggle.isChecked) {
            Utils.setLocalDataByUid('ImageQuality', GM.player.playerInfo.uid.toString(), 2);
        }
    }

    invitationVibrationToggle(toggle: Toggle) {
        Utils.setLocalDataByUid('InvitationVibrationToggle', GM.player.playerInfo.uid.toString(), toggle.isChecked);
    }

    friendInvitationToggle(toggle: Toggle) {
        Utils.setLocalDataByUid('FriendInvitationToggle', GM.player.playerInfo.uid.toString(), toggle.isChecked);
    }
}