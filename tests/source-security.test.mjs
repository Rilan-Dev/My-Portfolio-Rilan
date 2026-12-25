// Static source-security regression guard — added after the 2026-12-25 supply-chain
// incident (docs/SECURITY_INCIDENT_20261225.md). These tests never execute any
// repository file; they only read and match. They fail the suite if any confirmed
// malicious execution vector re-enters the tree:
//   1. the editor chain (.vscode/tasks.json folderOpen task, .vscode/ini payload,
//      the task.allowAutomaticTasks arming flag, or any executable in .vscode/),
//   2. the build chain (a root `init` bootstrap, `node init` wired into npm
//      scripts, or an unexpected npm lifecycle hook),
//   3. the utility chain (scripts/utils dropper namespace, dropper imports or the
//      Ethereum control endpoint in python utilities),
//   4. obfuscated payloads (javascript-obfuscator signatures, tab padding in the
//      worker runtime, Ethereum-dropper RPC calls).
// The signature strings below are deliberately built by concatenation so that this
// guard file itself never contains them as plain literals.
import assert from "node:assert/strict";
import {existsSync, readFileSync, readdirSync} from "node:fs";
import {test} from "node:test";

const root = new URL("../", import.meta.url);
const read = p => readFileSync(new URL(p, root), "utf8");

const signature = {
  obfuscator: new RegExp("hAJAesq" + "_JLSEuFACQC"),
  globalRequire: new RegExp("\\}\\(global,\\s*require\\)"),
  ethTx: new RegExp("eth_" + "getTransactionByHash"),
  hexFn: new RegExp("function _0x[0-9a-f]+"),
};
// Guard files may legitimately contain the signature strings as assertion
// literals; no other file may.
const signatureAllowlist = new Set(["tests/project-endpoints.test.mjs"]);

function* walk(dir) {
  for (const e of readdirSync(new URL(dir, root), {withFileTypes: true})) {
    const rel = dir + "/" + e.name;
    if (e.isDirectory()) yield* walk(rel);
    else yield rel;
  }
}

test("source security: editor workspace has no auto-execution task or arming flag", () => {
  for (const f of readdirSync(new URL(".vscode", root))) {
    assert.ok(!/^tasks\.json$/i.test(f), ".vscode/tasks.json must not exist");
    assert.ok(!/^ini$/i.test(f), ".vscode/ini must not exist");
    assert.ok(!/\.(?:exe|dll|so|dylib|bin|sh|bat|cmd|ps1|js|mjs|cjs)$/i.test(f), ".vscode must not carry executable files: " + f);
    const content = read(".vscode/" + f);
    assert.doesNotMatch(content, /folderOpen/i, ".vscode/" + f + " must not reference folderOpen");
    assert.doesNotMatch(content, /allowAutomaticTasks/i, ".vscode/" + f + " must not enable automatic tasks");
    assert.doesNotMatch(content, signature.obfuscator, ".vscode/" + f + " carries the obfuscator signature");
  }
});

test("source security: no executable initialization file or unexpected lifecycle hook", () => {
  assert.equal(existsSync(new URL("init", root)), false, "a root init bootstrap file must not exist");
  assert.equal(existsSync(new URL("scripts/utils", root)), false, "the scripts/utils dropper namespace must not exist");
  const pkg = JSON.parse(read("package.json"));
  for (const key of ["dev", "build", "start", "preview", "test", "qa"]) {
    assert.doesNotMatch(pkg.scripts[key] ?? "", /(?:^|&&|\s)node\s+init\b/, "npm run " + key + " must not execute a root init file");
  }
  for (const hook of ["preinstall", "postinstall", "prepublish", "prepublishOnly", "prebuild", "postbuild", "prepare"]) {
    assert.equal(pkg.scripts[hook], undefined, "unexpected npm lifecycle hook: " + hook);
  }
});

test("source security: python utilities carry no dropper imports or control endpoints", () => {
  for (const f of readdirSync(new URL("scripts", root))) {
    if (!f.endsWith(".py")) continue;
    const content = read("scripts/" + f);
    assert.doesNotMatch(content, /import\s+utils\.(?:session|transport)/, "scripts/" + f + " imports the dropper namespace");
    assert.doesNotMatch(content, /ethplorer|publicnode|87eeaf7a915e82e91c206a8d27621ae8f63eb1da/i, "scripts/" + f + " references a dropper control endpoint");
  }
});

test("source security: worker runtime is unpadded and free of obfuscation", () => {
  const worker = read("worker/index.mjs");
  assert.ok(worker.length < 16384, "worker/index.mjs grew beyond the accepted size (possible appended payload): " + worker.length);
  assert.doesNotMatch(worker, /\t{100,}/, "worker/index.mjs contains tab-run padding");
  assert.doesNotMatch(worker, signature.hexFn, "worker/index.mjs contains a hex-identifier obfuscator function");
  assert.doesNotMatch(worker, signature.obfuscator, "worker/index.mjs contains the obfuscator signature");
  assert.doesNotMatch(worker, signature.globalRequire, "worker/index.mjs hands payload the require function");
});

test("source security: tracked source surfaces carry no known obfuscator signature", () => {
  const surfaces = ["index.html", "package.json", "vite.config.ts", "vite.sw.config.ts", "tsconfig.json", "vercel.json", "firebase.json"];
  const dirs = ["src", "scripts", "worker", "tests", ".github"];
  const check = (p, content) => {
    if (signatureAllowlist.has(p)) return;
    for (const re of Object.values(signature)) assert.doesNotMatch(content, re, p + " carries a known malicious signature");
  };
  for (const p of surfaces) if (existsSync(new URL(p, root))) check(p, read(p));
  for (const d of dirs) if (existsSync(new URL(d, root))) for (const p of walk(d)) check(p, read(p));
});
