/***
 * 工具必须在工程的根目录下运行。
 */
var processArgs = process.argv.splice(1); //最多接受1个命令行参数

var cmd = require("child_process");
var svnRepositoryRoot = "http://192.168.0.200";  //svn仓库根目录
var data  = {
    currentRepositoryType: null,    //当前仓库的类型//1.trunk（主支） 2.branches（分支）3.tags（标记分支）
    currentBranchName: null,        //当前分支的名称
    mergeType: null,                //当前合并类型//1.branches2trunk（分支合并到主分支）  2.branches2branches（分支合并到分支）
    trunk:{     //主分支地址
        client: svnRepositoryRoot + "/new_pro/client/trunk",
        res:    svnRepositoryRoot + "/new_pro/pub/Project/demo_1",
        doc:    svnRepositoryRoot + "/new_pro/pub/Doc/Forms/trunk",
    },
    branches:{  //分支地址
        client: svnRepositoryRoot + "/new_pro/client/branches",
        res:    svnRepositoryRoot + "/new_pro/pub/Project/branches",
        doc:    svnRepositoryRoot + "/new_pro/pub/Doc/Forms/branches",
    },
    tags:{      //tag地址
        client: svnRepositoryRoot + "/new_pro/client/tags",
        res:    svnRepositoryRoot + "/new_pro/pub/Project/tags",
        doc:    svnRepositoryRoot + "/new_pro/pub/Doc/Forms/tags",
    },
};

function svn_info(cb)
{
    cmd.exec("svn info", (error, stdout, stderr)=>{
        if(error)
        {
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
        if(url.indexOf(svnRepositoryRoot) < 0)
        {
            console.error("svn_info_check: svn Repository Root 地址已更换！详情查看 svn info命令。");
            return;
        }

        let splitArr = url.split("/");
        if(url.indexOf(data.trunk.client) >= 0)
        {
            data.currentRepositoryType = splitArr[splitArr.length - 1];
            data.currentBranchName = splitArr[splitArr.length - 1];
        }
        else if(url.indexOf(data.branches.client) >= 0)
        {
            data.currentRepositoryType = splitArr[splitArr.length - 2];
            data.currentBranchName = splitArr[splitArr.length - 1];
        }
        else if(url.indexOf(data.tags.client) >= 0)
        {
            data.currentRepositoryType = splitArr[splitArr.length - 2];
            data.currentBranchName = splitArr[splitArr.length - 1];
        }
        else{
            console.error("svn_info_check: 无法辨别当前目录的类型(trunk、branches、tags)!");
            return;
        }

        data.mergeType = "branches2" + data.currentRepositoryType;

        console.log("current url: " + url);
        console.log("current url type: ", data.currentRepositoryType);
        console.log("current branch name: ", data.currentBranchName);
        console.log("current merge type: ", data.mergeType);
        (data[data.currentRepositoryType] && data[data.currentRepositoryType].client) && cb();//验证一下正确性，没问题就回调出去
    });
}

function cmd_start(dir, cb)
{
    let windowStylePathStr = dir.replace("/","\\");
    cmd.exec(`start ${windowStylePathStr}`, (error, stdout, stderr)=>{
        if(error)
        {
            console.log("error------------------------------>:\n" + error);
            console.log("stdout----------------------------->:\n" + stdout);
            console.log("stderr----------------------------->:\n" + stderr);
            console.log("=====================================================================");
            return;
        }
        cb();
    });
}

function svn_update(wc, cb)
{
    cmd.exec("svn up " + wc, (error, stdout, stderr)=>{
        if(error)
        {
            console.log("error------------------------------>:\n" + error);
            console.log("stdout----------------------------->:\n" + stdout);
            console.log("stderr----------------------------->:\n" + stderr);
            console.log("=====================================================================");
            return;
        }
        cb();
    });
}

function svn_st(wc, cb)
{
    cmd.exec("svn st " + wc, (error, stdout, stderr)=>{
        if(error)
        {
            console.log("error------------------------------>:\n" + error);
            console.log("stdout----------------------------->:\n" + stdout);
            console.log("stderr----------------------------->:\n" + stderr);
            console.log("=====================================================================");
            return;
        }
        var result = stdout;
        cb(result);
    });
}

function svn_merge(sourceURL, wc, cb)
{
    cmd.exec(`svn merge ${sourceURL} ${wc}`, (error, stdout, stderr)=>{
        if(error)
        {
            console.log("error------------------------------>:\n" + error);
            console.log("stdout----------------------------->:\n" + stdout);
            console.log("stderr----------------------------->:\n" + stderr);
            console.log("=====================================================================");
            return;
        }
        cb();
    });
}

function input(tips, cb)
{
    //input
    var readline = require('readline')
    const rl = readline.createInterface({
        input:process.stdin,
        output:process.stdout
    });
    //read
    console.log(tips);
    rl.on('line',function(branchName) {
        rl.close();
        cb(branchName);
    });
}


function main()
{
    

    input(`Input sources branch name:`, (inputStr)=>{
        let sourceBranchName = inputStr;

        if("trunk" == sourceBranchName)
        {
            console.log("无法从主分支合并到其他分支！");
            return;
        }

        svn_info(()=>{

            if("tags" == data.currentRepositoryType)
            {
                console.log("无法合并到tags分支！");
                return;
            }
            let mergeData = {
                 branches2trunk:{  //分支合并到主分支
                    client:{
                        sourceUrlPath: svnRepositoryRoot + "/new_pro/client/branches/",
                        workCopy: "."
                    },
                    res:{
                        sourceUrlPath: svnRepositoryRoot + "/new_pro/pub/Project/branches/",
                        workCopy: "../../pub/Project/"
                    },
                },
                branches2branches:{ //分支合并到分支
                    client:{
                        sourceUrlPath: svnRepositoryRoot + "/new_pro/client/branches/",
                        workCopy: "."
                    },
                    res:{
                        sourceUrlPath: svnRepositoryRoot + "/new_pro/pub/Project/branches/",
                        workCopy: "../../../pub/Project/branches/"
                    },
                },
            };
            let clientSourceUrl = mergeData[data.mergeType].client.sourceUrlPath + sourceBranchName;
            let clientWorkCopy = mergeData[data.mergeType].client.workCopy;
            let resSourceUrl = mergeData[data.mergeType].res.sourceUrlPath + sourceBranchName;
            let resWorkCopyPath = mergeData[data.mergeType].res.workCopy;
            let resWorkCopy = null;
            if(data.currentBranchName === "trunk")
            {
                resWorkCopy = resWorkCopyPath + "demo_1";
                resWorkCopyPath = resWorkCopy;
            }
            else
            {
                resWorkCopy = resWorkCopyPath + data.currentBranchName;
            }

            console.log("merge... " + clientSourceUrl + " ---> " + clientWorkCopy);
            console.log("merge... " + resSourceUrl + " ---> " + resWorkCopy);
            //client
            svn_update(clientWorkCopy, ()=>{
                svn_st(clientWorkCopy, (result)=>{
                    if(result.length > 0)
                    {
                        console.log(`client(${clientWorkCopy}) svn st:\n` + result);
                    }
                    svn_merge(clientSourceUrl, clientWorkCopy, ()=>{
                        console.log("merge client done!");
                        cmd_start(clientWorkCopy, ()=>{
                            console.log(`代码合并后的文件夹(${clientWorkCopy})已经打开,检查错误后可以提交！`);
                            console.log("============================================================================");
                        });
                    });
                });
            });
            //res
            svn_update(resWorkCopyPath, ()=>{
                svn_st(resWorkCopy, (result)=>{
                    if(result.length > 0)
                    {
                        console.log(`res(${resWorkCopy}) svn st:\n` + result);
                    }
                    svn_merge(resSourceUrl, resWorkCopy, ()=>{
                        console.log("merge res done!");
                        cmd_start(resWorkCopy, ()=>{
                            console.log(`资源合并后的文件夹(${resWorkCopy})已经打开,检查错误后可以提交！`);
                            console.log("============================================================================");
                        });
                    });
                });
            });
        });
    });
}


main();
