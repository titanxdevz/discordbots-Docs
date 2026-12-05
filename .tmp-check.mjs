import fs from "fs";
import path from "path";
import ts from "typescript";

const root = process.cwd();
function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (e.name.endsWith(".mdx") || e.name.endsWith(".md")) out.push(p);
  }
  return out;
}
const files = walk(path.join(root, "content", "docs"));
let tsBlocks = [], pyBlocks = [], goBlocks = [];
for (const f of files) {
  const s = fs.readFileSync(f, "utf8");
  const re = /```([a-zA-Z0-9_-]+)([^\n]*)\n([\s\S]*?)```/g;
  let m; let i = 0;
  while ((m = re.exec(s))) {
    i++;
    const lang = m[1].toLowerCase();
    const code = m[3];
    if (["ts","typescript"].includes(lang)) tsBlocks.push({file:f,idx:i,code});
    if (["python","py"].includes(lang)) pyBlocks.push({file:f,idx:i,code});
    if (["go"].includes(lang)) goBlocks.push({file:f,idx:i,code});
  }
}
const outDir = path.join(root, ".tmp-snippets");
fs.rmSync(outDir,{recursive:true,force:true});
fs.mkdirSync(outDir,{recursive:true});
const report={ts:[],py:[],go:[]};
for (let i=0;i<tsBlocks.length;i++){
  const b=tsBlocks[i];
  const p=path.join(outDir,`snippet-${i}.ts`);
  fs.writeFileSync(p,b.code);
  const res=ts.transpileModule(b.code,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022},reportDiagnostics:true,fileName:p});
  const diags=(res.diagnostics||[]).map(d=>ts.flattenDiagnosticMessageText(d.messageText,' '));
  report.ts.push({file:path.relative(root,b.file),idx:b.idx,ok:diags.length===0,diags});
}
for (let i=0;i<pyBlocks.length;i++){
  const b=pyBlocks[i];
  const p=path.join(outDir,`snippet-${i}.py`);
  fs.writeFileSync(p,b.code);
  report.py.push({file:path.relative(root,b.file),idx:b.idx,path:p});
}
for (let i=0;i<goBlocks.length;i++){
  const b=goBlocks[i];
  const p=path.join(outDir,`snippet-${i}.go`);
  fs.writeFileSync(p,b.code);
  report.go.push({file:path.relative(root,b.file),idx:b.idx,path:p});
}
fs.writeFileSync(path.join(outDir,'report.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({ts:tsBlocks.length,py:pyBlocks.length,go:goBlocks.length,tsErrors:report.ts.filter(x=>!x.ok)},null,2));
