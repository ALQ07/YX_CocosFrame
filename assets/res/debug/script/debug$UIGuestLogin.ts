import { Button, EditBox, Label, Node, Prefab, Toggle, ToggleContainer, Vec3, error, instantiate, sys } from "cc";
import ConfigMgr from "../../../GM/ConfigMgr/ConfigMgr";
import GM from "../../../GM/GM";
import { PlayerPMList } from "../../../GM/PlayerPrefsMgr/PlayerPrefsMgr";
import { UIGuestLogin, UserOrPassWord } from "../../../script/modules/Login/UIGuestLogin";
import { debugLoad, debugPolyfill } from "./debug";
import { UILogin } from "db://assets/script/modules/Login/UILogin";

let OriginGetGameServer = ConfigMgr.prototype.GetGameServer;

@debugPolyfill(UIGuestLogin, "start") class _ {
    public start(target: UIGuestLogin): void {
        debugLoad("debug$UIGuestLogin", Prefab, (err, res: Prefab) => {
            if (err) return error(err);
            let root = instantiate(res);
            root.setParent(target.node);
            root.setSiblingIndex(1);
            root.position = new Vec3(0, 0, 0);
            let servers: { name: string, url: string }[] = [
                { name: "【内网】", url: "ws://172.16.16.237:12500" },
                { name: "【开发服】", url: "wss://cn-rouge-wss.atm.run/zombiegame/1" },
                { name: "【验收服】", url: "wss://cn-rouge-wss.atm.run/zombiegame/2" },
                { name: "【知趣APK】", url: "wss://cn-rouge-wss.atm.run/zombiegame_online/1" },
                { name: "【秋昕】", url: "ws://172.16.16.190:10500" },
                { name: "【杨进1】", url: "ws://172.16.16.95:12500" },
                { name: "【杨进2】", url: "ws://172.16.16.95:13500" },
                { name: "【思宏】", url: "ws://172.16.16.121:12500" },
                { name: "【炜琦】", url: "ws://172.16.16.112:12500" },
                { name: "【泽楠】", url: "ws://172.16.16.136:12500" },
                { name: "【雁龙】", url: "ws://172.16.16.103:12500" },
                //{ name: "【乐天】", url: "ws://172.16.16.116:12500" }, 
                { name: "【乐天】", url: "ws://172.16.16.217:12500" },
                { name: "【锦伟】", url: "ws://172.16.16.237:12106" },
            ];
            let node1s: Node[] = root.getChildByName("servers").children.slice();
            for (let index = 0; index < servers.length; index++) {
                let node1 = node1s[index];
                if (!node1) {
                    node1 = instantiate(node1s[0]);
                    node1.parent = node1s[0].parent;
                    node1s.push(node1);
                }
                node1.active = true;
                node1.getChildByName("Label").getComponent(Label).string = servers[index].name + " " + servers[index].url;

                node1.off(Toggle.EventType.TOGGLE);
                node1.on(Toggle.EventType.TOGGLE, (toggle: Toggle) => toggle.isChecked && onSelectServer(index));
            }
            for (let index = servers.length; index < node1s.length; index++) {
                node1s[index].active = false;
            }
            let onSelectServer = (index: number, force: boolean = false) => {
                if (force) {
                    let toggle = node1s[index].getComponent(Toggle);
                    toggle.isChecked = true;
                    node1s[index].parent.getComponent(ToggleContainer).notifyToggleCheck(toggle);
                }
                sys.localStorage.setItem("__debug:serverIndex", index);

                let server = servers[index].url;
                ConfigMgr.prototype.GetGameServer = server ? (function () {
                    return new Promise(resolve => {
                        console.log(server);
                        resolve(server);
                    });
                }) : OriginGetGameServer;
            };


            let accounts: UserOrPassWord[], node2s: Node[];
            let onSelectAccount = (account: UserOrPassWord, force: boolean = false) => {
                if (!account) return;

                if (force && node2s.length > 0) {
                    let toggle = node2s.find(node => node.getChildByName("Label").getComponent(Label).string == account.user)?.getComponent(Toggle);
                    if (toggle) {
                        toggle.isChecked = true;
                        node2s[0].parent.getComponent(ToggleContainer).notifyToggleCheck(toggle);
                    }
                }
                target.node.getChildByPath('resPar/NewNode1/User').getComponent(EditBox).string = account.user;
                target.node.getChildByPath('resPar/NewNode2/Pwd').getComponent(EditBox).string = account.pass;
            };
            let refreshAccounts = (force?: boolean) => {
                if (force) {
                    accounts = JSON.parse(GM.PlayerPM.GetValueByKey(PlayerPMList.LastLoginUser, null, '[]', false));
                    for (let cache of JSON.parse(sys.localStorage.getItem("__debug:accounts") || "[]")) {
                        if (!cache.user) continue;
                        let account = accounts.find(account => account.user == cache.user);
                        if (!account) accounts.push(account = { user: cache.user, pass: cache.pass });
                        account.pass = cache.pass;
                    }
                    sys.localStorage.setItem("__debug:accounts", JSON.stringify(accounts));
                }

                node2s = root.getChildByName("accounts").children.slice();
                for (let index = 0; index < accounts.length; index++) {
                    let node2 = node2s[index], account = accounts[index];
                    if (!node2) {
                        node2 = instantiate(node2s[0]);
                        node2.parent = node2s[0].parent;
                        node2s.push(node2);
                    }
                    node2.active = true;
                    node2.getChildByName("Label").getComponent(Label).string = account.user;

                    node2.off(Toggle.EventType.TOGGLE);
                    node2.on(Toggle.EventType.TOGGLE, (toggle: Toggle) => toggle.isChecked && onSelectAccount(account));

                    let deleteBtn = node2.getChildByName("delete");
                    deleteBtn.off(Button.EventType.CLICK);
                    deleteBtn.on(Button.EventType.CLICK, () => {
                        let index = accounts.indexOf(account);
                        index >= 0 && accounts.splice(index, 1);
                        sys.localStorage.setItem("__debug:accounts", JSON.stringify(accounts));
                        refreshAccounts();
                    });
                }
                for (let index = accounts.length; index < node2s.length; index++) {
                    node2s[index].active = false;
                }
            }
            refreshAccounts(true);

            onSelectServer(+(sys.localStorage.getItem("__debug:serverIndex") || "0"), true);
            onSelectAccount(null, true);
            root.getChildByPath('btm/node/Checkmark').active = UILogin.isGm;
            root.getChildByPath('btm/node').off(Button.EventType.CLICK);
            root.getChildByPath('btm/node').on(Button.EventType.CLICK, () => {
                UILogin.isGm = !UILogin.isGm;
                root.getChildByPath('btm/node/Checkmark').active = UILogin.isGm;
            });
        });
    }
}