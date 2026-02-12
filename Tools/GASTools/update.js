const child_process = require("child_process");
const path = require("path");
const runCmd = (command, args, option) => child_process.spawnSync(command, args, option || { encoding: "utf8", shell: true });
const autocommit = process.argv[2] === "autocommit";
const jenkins = process.argv[3] === "jenkins";
const gasDir = path.join(`${__dirname}/../../assets/plugin/GAS/GASGen`);
const gasList = [
    path.join(`${__dirname}/generateGTagLib.js`),
    path.join(`${__dirname}/generateGAttrLib.js`),
    path.join(`${__dirname}/generateGAbilityLib.js`),
    path.join(`${__dirname}/generateGASCLib.js`),
    path.join(`${__dirname}/generateGEffectLib.js`),
    path.join(`${__dirname}/generateGFormulaLib.js`),
    path.join(`${__dirname}/generateAbilityUnitLib.js`),
    path.join(`${__dirname}/generateTriggerGeLib.js`),
    path.join(`${__dirname}/generateTriggerCueLib.js`),
    path.join(`${__dirname}/generateMonsterLib.js`),
    path.join(`${__dirname}/generateSkillLib.js`),
    path.join(`${__dirname}/generateGCueLib.js`),
    path.join(`${__dirname}/generateConstantLib.js`),
];

function updateGas () {
    gasList.forEach(gas => {
        console.log(`更新${gas}`)
        runCmd('node', [gas]);
    });
    if (autocommit) {
        result = runCmd("svn", ["ci", ` ${gasDir} -m ==============updateGas==============`]);
        if (result.error) {
            console.log(result.stderr);
        }
    }
    else {
        console.log(`/path:"${gasDir}"`);
        result = runCmd("TortoiseProc", ["/command:commit", `/path:"${gasDir}"`, `/logmsg:"========== 更新战斗表 =========="`]);
    }
    if (result.error) {
        console.log(result.stderr);
        return;
    }
}

updateGas();
