const child_process = require("child_process");
const path = require("path");
const fs = require("fs");
const PubUrl = `http://a1svn.360me.cn:10062/svn/h5_rogue/pub/`;
/** 策划数据地址配置 ，会有主分支和分支两种形式*/
const docRootUrlDir = `http://a1svn.360me.cn:10062/svn/h5_rogue/pub/`;
const trunkName = "trunk";
const branchDirName = "branches";
let docUrl = null;//最终的数据地址,运行时确定

/**autocommit 代表直接使用svn ci自动提交 */
const autocommit = process.argv[2] === "autocommit";
const jenkins = process.argv[3] === "jenkins";
const workcopyDir = path.join(`${__dirname}/../../`);
/** 当前目录 */
const curDir = __dirname;

/**
 * 更新代码并拷贝
 */
function UpdateAndCopy () {

    let runCmd = (command, args, option) => child_process.spawnSync(command, args, option || { encoding: "utf8", shell: true });
    /** 寻找当前工作副本 */ {
        let result = runCmd("svn", ["info", workcopyDir, "--show-item=url"]);
        if (result.error) {
            console.log(result.stderr);
            return;
        }
        let url = result.stdout.trim();
        let name = url.split('/').pop();
        if (name && name == trunkName) {
            docUrl = docRootUrlDir + name;
        }
        else {
            docUrl = docRootUrlDir + branchDirName + "/" + name;
        }
        console.log();
        console.log(`workspace url: ${url}`);
        console.log(`doc url: ${docUrl}`);
        console.log();
    }
    let tempDir = path.join(workcopyDir, "./tempsvn/pub");
    let targetDir = path.join(tempDir, "fight_ts");
    let copyDir = path.join(workcopyDir, "assets/plugin/FightServer");
    console.log("tempDir: " + tempDir);
    console.log("targetDir: " + targetDir);
    console.log("copyDir: " + copyDir);
    // console.log("1. clean excel temp directory");
    // {
    // try {
    //     fs.rmSync(out_dir, { recursive: true, force: true });
    // }
    // catch (_a) { };
    //}

    console.log("\n2. svn checkout");
    {
        let result;
        if (jenkins) {
            result = runCmd("svn", ["co", docUrl, tempDir, "--username", "jenkins_rouge_client", "--password", "tSLQdGgV"]);
        } else {
            result = runCmd("svn", ["co", docUrl, tempDir]);
        }
        if (result.error) {
            console.log(result.stderr);
            return;
        }
        result = runCmd("svn", ["sw", docUrl, tempDir]);
        if (result.error) {
            console.log(result.stderr);
            return;
        }
        result = runCmd("svn", ["up", tempDir]);
        if (result.error) {
            console.log(result.stderr);
            return;
        }

        result = runCmd("svn", ["info", workcopyDir, "--show-item=url"]);
        console.log(result.stdout);
    }

    console.log("\n3. process");
    {
        try {
            //无需处理
        }
        catch (error) {
            console.log(error);
            return;
        }
    }
    console.log("\n4. copy files");
    {
        let result = runCmd("svn", ["up", copyDir]);
        if (result.error) {
            console.log(result.stderr);
            return;
        }

        result = runCmd("xcopy", [targetDir, copyDir, "/S/E/Y/Q"]);
        if (result.error) {
            console.log(result.stderr);
            return;
        }

        let noOverWritePath = path.join(copyDir, "Tool/ExcelConfig.ts");
        result = runCmd("svn", ["revert", noOverWritePath]);
        if (result.error) {
            console.log(result.stderr);
            return;
        }
    }

    if (process.argv[2] != 1) {
        console.log("\n5. commit");
        {
            let result;
            if (autocommit) {
                console.log("auto commit...");
                result = runCmd("svn", ["add", `-force ${copyDir}`]);
                if (result.error) {
                    console.log(result.stderr);
                }
                result = runCmd("svn", ["ci", ` ${copyDir} -m \"==============update fight code==============\"`]);
                if (result.error) {
                    console.log(result.stderr);
                }
            }
            else {
                console.log(`/path:"${copyDir}"`);
                // result = runCmd("TortoiseProc", ["/command:commit", `/path:"${copy_js_dir}"`, `/logmsg:"========== 更新策划表结构 =========="`]);
                // result = runCmd("TortoiseProc", ["/command:commit", `/path:"${copy_json_dir}"`, `/logmsg:"========== 更新策划表数据 =========="`]);
                //result = runCmd("TortoiseProc", ["/command:commit", `/path:"${copyDir}*${copy_json_dir}"`, `/logmsg:"========== 更新策划表 =========="`]);
                result = runCmd("TortoiseProc", ["/command:commit", `/path:"${copyDir}"`, `/logmsg:"========== 更新战斗代码 =========="`]);

            }
            if (result.error) {
                console.log(result.stderr);
                return;
            }
        }
    }

    console.log("\n6. clean temp files.");
    // {
    //     fs.rmSync(out_dir, { recursive: true, force: true });
    // }
    console.log("\ndone.");
}

/*process.argv.forEach(function (val, index, array) {
    console.log(index + ': ' + val);
  });
console.log(process.argv[2]);*/
UpdateAndCopy();
