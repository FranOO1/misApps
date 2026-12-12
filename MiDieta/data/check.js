// Run from MiDieta. Check the exact catalog shipped to the WebView.
const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const app = fs.readFileSync("assets/app.js", "utf8");
const source = [
  "foods",
  "library",
  "spain",
  "search",
  "med",
  "casa",
  "prepared",
]
  .map((file) => fs.readFileSync("assets/" + file + ".js", "utf8"))
  .join("\n;");
const scope = { assert, console };
vm.runInNewContext(
  source +
    "\n;" +
    app.slice(
      app.indexOf("const defaults ="),
      app.indexOf("const normText ="),
    ) +
    `
const index=makeIndex()
assert.equal(index.length,16061)
assert.equal(new Set(index.map(x=>x.id)).size,index.length)
assert.equal(defaults.length,223)
assert.equal(new Set(defaults.map(x=>x.n)).size,223)
assert.equal(Object.keys(prepared).length,861)
const counts={}
for(const row of index){
 const x=foodById(row.id)
 assert(x.n && x.original && x.source && Number.isFinite(x.k)&&x.k>=0)
 assert(Object.values(x.u).every(v=>Number.isFinite(v)&&v>0))
 const src=library[row.id]?.[4]||"Open Food Facts"
 counts[src]=(counts[src]||0)+1
}
for(const r of defaults){
 assert(r.parts.every(x=>Number.isFinite(x.k)&&x.u[x.unit]>0&&x.q>0),r.n)
}
console.log(counts,index.length,defaults.length)
`,
  scope,
);
