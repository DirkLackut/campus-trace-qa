const { spawnSync } = require("node:child_process");
const resultado = spawnSync(process.execPath, ["--test"], { stdio: "inherit" });
process.exitCode = resultado.status ?? 1;
