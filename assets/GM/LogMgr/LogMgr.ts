import { DEBUG } from "cc/env";
import GM from "../GM";

export default class LogMgr {


    private static instance: LogMgr;

    public static getInstance(): LogMgr {
        if (!LogMgr.instance) {
            LogMgr.instance = new LogMgr();
        }
        return LogMgr.instance;
    }

    private _saveConsole = {
        log: null,
        warn: null,
        error: null,
        assert: null,
    };
    private _maxRecordCount = 50;
    private _uploadRecord = {};
    private _mode = 0;
    private _version = "0.0.0";
    private _channel = "yx";
    private _url = "";

    protected constructor() {
        if ("admin" == GM.ConfigMgr.GetChannel()) {
            return;
        }
        this._saveConsole = {
            log: null,
            warn: null,
            error: null,
            assert: null,
        }
        this._maxRecordCount = 50;
        this._uploadRecord = {};
        this._mode = 0;
        this._version = "0.0.0";
        this._channel = "yx";
        this._url = "";
        //save origin (exclude console.info)
        this._saveConsole.log = console.log;
        this._saveConsole.warn = console.warn;
        this._saveConsole.error = console.error;
        this._saveConsole.assert = console.assert;



        //初始化状态
        this.SetState(
            DEBUG || GM.ConfigMgr.getWxDev() === 'develop' || GM.ConfigMgr.getWxDev() === 'trial' ? 0 : 1,
            GM.ConfigMgr.GetVersion(),
            GM.ConfigMgr.GetChannel(),
            GM.ConfigMgr.GetLogReportUrl()
        );
    }

    /**
     * 运行时开启log
     */
    public OpenLog() {
        this.SetState(
            0,
            this._version,
            this._channel,
            this._url
        );
    }

    /**
     * 设置状态
     * @param {0|1|2} mode 模式 0: 正常模式 1:无log输出，且不上报 2：无log输出，但上报
     * @param {string} version 上报的版本
     * @param {string} channel 上报的渠道
     * @param {string} url 上报的http地址
     */
    private SetState(mode, version, channel, url) {
        this._mode = mode;
        this._version = version;
        this._channel = channel;
        this._url = url;

        switch (this._mode) {
            case 0:
                console.log = this._saveConsole.log
                console.warn = this._saveConsole.warn
                console.error = this._saveConsole.error
                console.assert = this._saveConsole.assert
                if (typeof (console.assert) !== "function") {
                    console.assert = () => { }
                }
                break;
            case 1:
                console.log = () => { }
                console.warn = () => { }
                console.error = () => { }
                console.assert = () => { }
                break;
            case 2:
                this._Redirect();
                break;
            default:
                console.error("[log report]: set state error!");
                break;
        }
    }

    private _Redirect() {
        let self = this;
        window.onerror = function (errorMessage, scriptURI, lineNo, columnNo, error) {
            try {
                // 构建错误对象
                let errorObj = {
                    errorType: "uncatch error",
                    version: self._version,
                    channel: self._channel,
                    userAgent: window.navigator.userAgent,
                    time: new Date().getTime(),
                    errorMessage: errorMessage || null,
                    stack: error && error.stack ? error.stack : null,
                    scriptURI: scriptURI || null,
                    lineNo: lineNo || null,
                    columnNo: columnNo || null,
                };

                self._Upload(errorObj);
            } catch (e) {
                self._saveConsole.error("looppppppppppppppppppppp!");
            }
        }

        console.log = (txt, a1, a2, a3) => {
        };
        console.warn = (txt, a1, a2, a3) => {
        };
        console.error = (err1, err2) => {
            let mabyErrorObject = false;
            if (typeof err1 == "object") {
                mabyErrorObject = true;
            }
            this._Upload({
                errorType: "error",
                errorMessage: mabyErrorObject ? err1.message : err1 + ", " + err2,
                stack: mabyErrorObject ? err1.stack : null,
                version: this._version,
                channel: this._channel,
                userAgent: window.navigator.userAgent,
                time: new Date().getTime(),
            });
        }
        console.assert = (condition, err) => {
            if (!condition) {
                this._Upload({
                    errorType: "assert",
                    errorMessage: err,
                    version: this._version,
                    channel: this._channel,
                    userAgent: window.navigator.userAgent,
                    time: new Date().getTime(),
                });
            }
        }

    }

    private _Upload(errorObj) {
        let filterErrorObj = this._Filter(errorObj);
        if (!filterErrorObj) {
            return;
        }

        if (XMLHttpRequest) {
            var xhr = new XMLHttpRequest();
            xhr.open('post', this._url, true);
            xhr.setRequestHeader('Content-Type', 'application/json');
            xhr.send(JSON.stringify(filterErrorObj));
            //this._saveConsole.log(JSON.stringify(filterErrorObj));
        }
        else {
            this._saveConsole.error("LogMgr can't upload!");
        }
    }

    private _Filter(errorObj) {
        let BuildKey = (eo) => {

            if (eo.scriptURI && eo.lineNo && eo.columnNo) {
                return `v:${eo.version};f:${eo.scriptURI};l:${eo.lineNo};c${eo.columnNo}`;
            }
            else {
                return `v:${eo.version};m:${eo.errorMessage};`;
            }
        }

        let KeepRecordSize = () => {
            let keys = Object.keys(this._uploadRecord);
            if (keys.length >= this._maxRecordCount) {
                let byTimestamp = keys.sort((a, b) => {
                    return this._uploadRecord[a].timestamp - this._uploadRecord[b].timestamp;
                });
                byTimestamp[0] &&
                    delete this._uploadRecord[byTimestamp[0]];
            }
        }

        let ret
        let key = BuildKey(errorObj);
        let existRecord = this._uploadRecord[key];
        let timestampNow = new Date().getTime();
        if (existRecord) {
            existRecord.collectCount += 1;

            if (timestampNow - existRecord.timestamp < 1 * 60 * 1000)// 为保护错误收集服务器，相同的报错至少间隔一分钟才能上报
            {
                ret = null;//过滤掉
            }
            else {
                ret = errorObj;
                ret.errorCount = existRecord.collectCount;
                existRecord.timestamp = timestampNow;
                existRecord.collectCount = 0;
            }
        }
        else {
            ret = errorObj;
            ret.errorCount = 1;
            //新的记录
            this._uploadRecord[key] = { timestamp: timestampNow, collectCount: 0 };
            KeepRecordSize();
        }

        return ret;
    }
}