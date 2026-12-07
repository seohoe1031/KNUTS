// src/*.jsx → app.js (브라우저에서 바로 실행되는 JS). 실행: node build.js
const fs = require("fs");
const path = require("path");
let ts;
try { ts = require("typescript"); } catch { ts = require("/opt/node22/lib/node_modules/typescript"); }
const src = ["data.jsx", "app.jsx"].map((f) => fs.readFileSync(path.join(__dirname, "src", f), "utf8")).join("\n");
// 앱 버전: 빌드한 시각(한국 시간 MMDDHH) — 화면 머리의 「ver. 120721」. 최신판을 보고 있는지 확인용(사용자 요청 2026-12-07)
const BUILD_VER = new Date(Date.now() + 9 * 3600e3).toISOString().replace(/^\d{2}(\d{2})-(\d{2})-(\d{2})T(\d{2}).*/, "$2$3$4");
const r = ts.transpileModule(`(function(){\nconst BUILD_VER = ${JSON.stringify(BUILD_VER)};\n${src}\n})();`, {
  reportDiagnostics: true,
  compilerOptions: { jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2019, removeComments: false },
});
if (r.diagnostics.length) {
  r.diagnostics.forEach((d) => { const p = d.file.getLineAndCharacterOfPosition(d.start); console.error(`${p.line}: ${ts.flattenDiagnosticMessageText(d.messageText, "\n")}`); });
  process.exit(1);
}
fs.writeFileSync(path.join(__dirname, "app.js"), "/* 빌드 결과물 — src/를 고친 뒤 node build.js */\n" + r.outputText);
console.log("app.js", (r.outputText.length / 1024).toFixed(0) + "KB", "ver. " + BUILD_VER);
