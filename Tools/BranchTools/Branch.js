/***
 * 工具必须在工程的根目录下运行。
 */
const processArgs = process.argv.splice(2); //最多接受4个命令行参数
const processArgs0 = processArgs[0]; //值可为：main_branches、main_externals。分别代表 拉分支功能入口函数 和 指定外部链接功能入口函数。
const processArgs1 = processArgs[1]; //值可为：branches、tags。只有当第一个参数为main_branches是有效，代表将要创建分支的类型。
const processArgs2 = processArgs[2]; //值可为：branch/tag名。仅仅当第一个参数为main_branches时生效。
const processArgs3 = processArgs[3]; //值可为：server。代表服务器使用，仅对server进行操作

const cmd = require("child_process");
const svnRepositoryRoot = "http://a1svn.360me.cn:10062/svn/h5_rogue";  //svn仓库根目录
const usernamepassword = " --username jenkins_rouge_client --password tSLQdGgV ";
const data = {
    createBranchType: processArgs1,  //将要创建分支的类型：1.branches（创建分支）2.tags（创建tags）
    currentRepositoryType: null,    //当前仓库的类型//1.trunk（主支） 2.branches（分支）3.tags（标记分支）
    branchName: null,               //将要创建的分支的名字
    currentBranchName: null,        //当前分支的名称
    trunk: {     //主分支地址
        client: svnRepositoryRoot + "/client/branches/trunk",
        // res: svnRepositoryRoot + "/pub/U3DUI/trunk",
        doc: svnRepositoryRoot + "/pub/branches/trunk",
        // codepub: svnRepositoryRoot + "/code_pub/trunk",
        // server: svnRepositoryRoot + "/server/trunk",
    },
    branches: {  //分支地址
        client: svnRepositoryRoot + "/client/branches",
        // res: svnRepositoryRoot + "/pub/U3DUI/branches",
        doc: svnRepositoryRoot + "/pub/branches",
        // codepub: svnRepositoryRoot + "/code_pub/branches",
        // server: svnRepositoryRoot + "/server/branches",
    },
    tags: {      //tag地址
        client: svnRepositoryRoot + "/client/tags",
        // res: svnRepositoryRoot + "/pub/U3DUI/tags",
        doc: svnRepositoryRoot + "/pub/doc/tags",
        // codepub: svnRepositoryRoot + "/code_pub/tags",
        // server: svnRepositoryRoot + "/server/tags",
    },
    trunkName: "trunk"
};

function svn_info_check (cb) {
    cmd.exec("svn info", (error, stdout, stderr) => {
        if (error) {
            console.log("error------------------------------>:\n" + error);
            console.log("stdout----------------------------->:\n" + stdout);
            console.log("stderr----------------------------->:\n" + stderr);
            console.log("=====================================================================");
            return;
        }
        var result = stdout;
        var arr = result.split("\r\n");
        //console.log(arr);
        var url = arr[2];
        url = url.replace("URL: ", "");
        console.log(url);
        if (url.indexOf(svnRepositoryRoot) < 0) {
            console.error("svn_info_check: svn Repository Root 地址已更换！详情查看 svn info命令。");
            return;
        }

        let trunkUrl = data.trunk.client;
        let branchUrl = data.branches.client;
        let tagUrl = data.tags.client;
        if (processArgs3 == "server") {
            trunkUrl = data.trunk.server;
            branchUrl = data.branches.server;
            tagUrl = data.tags.server;
        }
        let splitArr = url.split("/");
        if (url.indexOf(trunkUrl) >= 0) {
            data.currentRepositoryType = splitArr[splitArr.length - 1];
            data.currentBranchName = splitArr[splitArr.length - 1];
        }
        else if (url.indexOf(branchUrl) >= 0) {
            data.currentRepositoryType = splitArr[splitArr.length - 2];
            data.currentBranchName = splitArr[splitArr.length - 1];
        }
        else if (url.indexOf(tagUrl) >= 0) {
            data.currentRepositoryType = splitArr[splitArr.length - 2];
            data.currentBranchName = splitArr[splitArr.length - 1];
        }
        else {
            console.error("svn_info_check: 无法辨别当前目录的类型(trunk、branches、tags)!");
            return;
        }
        console.log("current url: " + url);
        console.log("current url type: ", data.currentRepositoryType);
        console.log("current branch name: ", data.currentBranchName);
        (data[data.currentRepositoryType] && data[data.currentRepositoryType].client) && cb();//验证一下正确性，没问题就回调出去
    });
}

function main_branches () {
    console.log("开始创建分支...");
    /**
     * svn copy
     * @param {*} subType     分子的子类型（client：客户端、doc：数据表、res：资源 等）
     * @param {*} cb          完成时的回调
     */
    var svn_branch = function (subType, cb) {
        var trunkUrl = data[data.currentRepositoryType][subType];
        if (data.currentBranchName != data.trunkName)//不是主分支需要拼接一下
        {
            trunkUrl = trunkUrl + "/" + data.currentBranchName;
        }
        var branchUrl = data[data.createBranchType][subType] + "/" + data.branchName;
        console.log(trunkUrl + " ---> " + branchUrl);
        console.log(`make ${subType} ${data.createBranchType}...`);


        cmd.exec(`svn cp ${trunkUrl} ${branchUrl} ${usernamepassword} -m "${data.createBranchType}: ${subType},name: ${data.branchName}, by tools!"`, (error, stdout, stderr) => {
            if (error) {
                console.error("svn_cp: " + error);
                console.error("svn_cp: " + stdout);
                console.error("svn_cp: " + stderr);
            }
            else {
                console.log(`make ${subType} branch done!`);
                cb();
            }
        });

        // cmd.exec(`svn info ${trunkUrl} `, (error, stdout, stderr)=>{
        //     if(error)
        //     {
        //         console.error("svn_cp: " + error);
        //         console.error("svn_cp: " + stdout);
        //         console.error("svn_cp: " + stderr);
        //     }
        //     else
        //     {
        //         console.log("svn info: " + stdout);
        //         console.log(`make ${subType} branch done!`);
        //         cb();
        //     }
        // });
    }

    //分支名
    data.branchName = processArgs2;
    console.log("branch name:" + data.branchName);
    if (data.branchName) {
        console.log(`${data.createBranchType} name: ` + data.branchName);
        //run
        svn_info_check(() => {
            if (processArgs3 == "server") {
                svn_branch("server", () => {
                    console.log("all done!!!");
                });
            } else {
                svn_branch("client", () => {
                    //svn_branch("res", ()=>{
                    svn_branch("doc", () => {
                        //svn_branch("codepub", () => {
                        console.log("all done!!!");
                        //});
                    });
                    //});
                });
            }
        });
    }
    else {
        console.log("输入的分支名无效,重新输入:");
    }
}


function main_externals () {
    var relative_svn_url = function (url) {
        return url.replace(svnRepositoryRoot, "^");
    }

    var svn_set_externals = function (workcopy, prop, cb) {
        let relative_prop = relative_svn_url(prop)
        var filename = "svn_externals_prop.txt";
        var fs = require('fs');
        fs.writeFileSync("./" + filename, relative_prop);

        cmd.exec(`svn ps svn:externals ${workcopy} -F ${filename}`, (error, stdout, stderr) => {
            if (error) {
                console.error("svn_set_externals: " + error);
                console.error("svn_set_externals: " + stdout);
                console.error("svn_set_externals: " + stderr);
            }
            else {
                console.log(`wordcopy:[${workcopy}] svn:externals:[${relative_prop}] ,set done!`);
                fs.unlinkSync(filename);
                cb();
            }
        });
    }
    //run
    if (processArgs3 == "server") {
        console.log("no externals on server!");
        return;
    }
    svn_info_check(() => {
        if ("trunk" == data.currentBranchName) {
            console.log("主分支无需指定外部链接！");
            return;
        }
        svn_set_externals("./Assets/UnbuildRes", `${data[data.currentRepositoryType].res}/${data.currentBranchName}/Assets/Resources/3D 3D`, () => {
            console.log("all done!!!");
        });
    });


}

console.log("进行中...");

if (processArgs0 == "main_branches") {
    main_branches();
}

if (processArgs0 == "main_externals") {
    main_externals();
}