const child_process = require("child_process");
const path = require("path");
const fs = require("fs");
const PubUrl = `http://a1svn.360me.cn:10062/svn/h5_rogue/pub/`;
/** 策划数据地址配置 ，会有主分支和分支两种形式*/
const docRootUrlDir = `http://a1svn.360me.cn:10062/svn/h5_rogue/pub/`;
const trunkName = "trunk";
const branchDirName = "branches";
let docUrl = null;//最终的数据地址,运行时确定
const copyDir = path.join(`${__dirname}/../../../`);
let excelTempDir = path.join(copyDir, "./tempsvn/pub");

let runCmd = (command, args, option) => child_process.spawnSync(command, args, option || { encoding: "utf8", shell: true });
/** 寻找当前工作副本 */
{
    let result = runCmd("svn", ["info", copyDir, "--show-item=url"]);
    if (result.error) {
        console.log(result.stderr);
        return;
    }
    let url = result.stdout.trim();
    let name = url.split('/').pop();
    docUrl = docRootUrlDir + branchDirName + "/" + name;
    console.log();
    console.log(`workspace url: ${url}`);
    console.log(`doc url: ${docUrl}`);
    console.log();
}

console.log("\n2. svn checkout");
{
    let result;

    //result = runCmd("svn", ["co", docUrl, excelTempDir, "--username", "jenkins_rouge_client", "--password", "tSLQdGgV"]);
    result = runCmd("svn", ["co", docUrl, excelTempDir]);

    if (result.error) {
        console.log(result.stderr);
        return;
    }
    result = runCmd("svn", ["sw", docUrl, excelTempDir]);
    if (result.error) {
        console.log(result.stderr);
        return;
    }
    result = runCmd("svn", ["up", excelTempDir]);
    if (result.error) {
        console.log(result.stderr);
        return;
    }
}


const protobuf = path.join(__dirname, '../../../node_modules/protobufjs-cli/'),
    pbjsApp = path.join(protobuf, 'bin/pbjs'),
    pbtsApp = path.join(protobuf, 'bin/pbts'),
    enumApp = path.join(__dirname, 'ProtocolEnum.js');

const dataClass = path.join(__dirname, 'ProtocolProcess.js');

const proto = path.normalize(process.argv[2]),
    outDir = process.argv[3],
    outJs = path.join(outDir, 'pb.js'),
    outTs = path.join(outDir, 'pb.d.ts'),
    outEnum = path.join(outDir, 'pbenum.ts');
const outClassDir = process.argv[4];

let result = child_process.spawnSync('node.exe', [pbjsApp, '-d', 'protobufjs/index.js', '-t', 'static-module', '-w', 'commonjs', '-o', outJs, proto], { shell: true, stdio: 'inherit' });
result.status && process.exit(result.status);

result = child_process.spawnSync('node.exe', [pbtsApp, '-o', outTs, outJs], { shell: true, stdio: 'inherit' });
result.status && process.exit(result.status);

result = child_process.spawnSync("node.exe", [enumApp, proto, outEnum], { shell: true, stdio: 'inherit' });
result.status && process.exit(result.status);

result = child_process.spawnSync("node.exe", [dataClass, proto, outClassDir], { shell: true, stdio: 'inherit' });
result.status && process.exit(result.status);

fs.writeFileSync(outJs, fs.readFileSync(outJs, 'utf8'));
fs.writeFileSync(outTs, fs.readFileSync(outTs, 'utf8'));
fs.writeFileSync(outEnum, fs.readFileSync(outEnum, 'utf8'));
// fs.copyFileSync(path.join(protobuf, 'dist/minimal/protobuf.js'), path.join(outDir, 'protobuf.js'));
// fs.copyFileSync(path.join(protobuf, 'index.d.ts'), path.join(outDir, 'protobuf.d.ts'));

[outTs, outEnum].forEach(ts => {
    fs.writeFileSync(ts + '.tmp', fs.readFileSync(ts, 'utf8'));
    fs.unlinkSync(ts);
    fs.renameSync(ts + '.tmp', ts);
});
