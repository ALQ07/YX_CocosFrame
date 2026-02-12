import { FightEventList } from "../FightMgr/FightEventMgr/FightEventList";
import FightEventMgr from "../FightMgr/FightEventMgr/FightEventMgr";

export default class Peer {
    static WEBRTC_SUPPORT = window['RTCPeerConnection'] != null && false;
    pc: RTCPeerConnection = null;
    isOpen: boolean = false;
    dc: RTCDataChannel = null;
    constructor(config: { trickle?: boolean; config: any; }) {
        const pc = new RTCPeerConnection(config.config);

        pc.oniceconnectionstatechange = () => {
            console.log(`Connection state: ${pc.iceConnectionState}`);
            if (pc.iceConnectionState == 'disconnected' || pc.iceConnectionState == 'failed') {
                this.isOpen = false;
                // this.emit('close');
                FightEventMgr.Instance.Emit(FightEventList.PEER_CLOSE);
            }
        }
        pc.onicegatheringstatechange = () => console.log(`Gathering state: ${pc.iceGatheringState}`);
        pc.onicecandidate = (e) => {
            if (e.candidate && e.candidate.candidate) {
                this.sendLocalCandidate(e.candidate);
            }
        }
        pc.ondatachannel = (e) => {
            this.setupDataChannel(e.channel);
        }

        this.pc = pc
    }
    setupDataChannel(dc: RTCDataChannel) {
        dc.onopen = () => {
            console.log('open');
            this.isOpen = true;
            // this.emit('connect');
            FightEventMgr.Instance.Emit(FightEventList.PEER_CONNECT);
        }
        dc.onclose = () => {
            this.isOpen = false
            console.log('close');
            // this.emit('close');
            FightEventMgr.Instance.Emit(FightEventList.PEER_CLOSE);
        }
        dc.onmessage = (e: { data: any[]; }) => {
            let data = e.data;
            data = window['notepack'].decode(data);
            // this.emit('data', data);
            FightEventMgr.Instance.Emit(FightEventList.PEER_MESSAGE, data);
        }
        this.dc = dc
    }
    send(data: any) {
        if (this.isOpen) {
            const datastr = window['notepack'].encode(data);
            this.dc.send(datastr);
        }
    }
    sendLocalCandidate(cand: RTCIceCandidate) {
        // this.emit('signal', {
        //     type: 'candidate',
        //     candidate: cand.candidate,
        //     mid: cand.sdpMid
        // })
        FightEventMgr.Instance.Emit(FightEventList.PEER_SIGNAL, {
            type: 'candidate',
            candidate: cand.candidate,
            mid: cand.sdpMid,
        });
    }
    async signal(data: { sdp: any; type: any; candidate: any; mid: any; }) {
        if (data.sdp) {
            await this.pc.setRemoteDescription({
                sdp: data.sdp,
                type: data.type,
            })

            let desc = await this.pc.createAnswer();
            await this.pc.setLocalDescription(desc);
            const {
                sdp,
                type
            } = this.pc.localDescription
            // this.emit('signal', {
            //     type: type,
            //     sdp: sdp
            // });
            FightEventMgr.Instance.Emit(FightEventList.PEER_SIGNAL, {
                type: type,
                sdp: sdp,
            });
        } else if (data.candidate) {
            this.pc.addIceCandidate({
                candidate: data.candidate,
                sdpMid: data.mid,
            })
        }

    }
}