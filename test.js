"use strict";
/* Xgo Space Robot Assistant v1000.0 — test suite. Run: node test.js */
const fs = require("fs");
const path = require("path");
const dir = __dirname;
let passed = 0, failed = 0;
function check(name, cond) {
  if (cond) { passed++; } else { failed++; console.log("FAIL: " + name); }
}
function eq(name, a, b) { check(name + " (got " + JSON.stringify(a) + ", want " + JSON.stringify(b) + ")", a === b); }

/* ---- Exactly 9 files ---- */
const expected = ["index.html","README.md","LICENSE","CODEOWNERS","CONTRIBUTING.md","BRANCH-PROTECTION.md","CODE_OF_CONDUCT.md","test.js","icon.webp"];
const actual = fs.readdirSync(dir).filter(f => fs.statSync(path.join(dir,f)).isFile()).sort();
eq("exactly 9 files", actual.length, 9);
expected.forEach(f => check("file exists: " + f, actual.includes(f)));
actual.forEach(f => check("no unexpected file: " + f, expected.includes(f)));

const read = f => fs.readFileSync(path.join(dir,f), "utf8");
const html = read("index.html"), readme = read("README.md"), license = read("LICENSE");
const contributing = read("CONTRIBUTING.md"), codeowners = read("CODEOWNERS");
const branch = read("BRANCH-PROTECTION.md"), conduct = read("CODE_OF_CONDUCT.md");

/* ---- Version, price, honesty, offline ---- */
check("html version v1000.0", html.includes("v1000.0"));
check("readme version v1000.0", readme.includes("v1000.0"));
check("html price A$20/month", html.includes("A$20/month"));
check("readme price A$20/month", readme.includes("A$20/month"));
check("html simulation only", /Simulation and planning only|Simulation\/planning only/i.test(html));
check("html no real robot control claim", html.includes("does <strong>not</strong> control a real robot"));
check("html no real telemetry disclaimer", /telemetry/i.test(html));
check("readme honest limits", /does \*\*not\*\* control a real robot/.test(readme));
check("license All Rights Reserved", license.includes("All Rights Reserved"));
check("license Joel Garland", license.includes("Joel Garland"));
check("license Xgo", license.includes("Xgo"));
check("codeowners moelzy", codeowners.includes("@moelzy"));
check("contributing ask-first", /ask first/i.test(contributing));
check("contributing PR-only", /pull request only/i.test(contributing));
check("contributing moelzy merges", /moelzy merges/i.test(contributing));
check("branch protection PR required", /pull request/i.test(branch));
check("branch protection moelzy merges", /moelzy merges/i.test(branch));
check("code of conduct present", /Code of Conduct/.test(conduct));

/* No external scripts/links/network in any file */
for (const f of expected) {
  const c = read(f);
  const cNoPayment = f === "index.html" ? c.replace(/href="https:\/\/(?:buy\.stripe\.com|checkout\.stripe\.com|www\.paypal\.com)\/[^"]+"/g, 'href=""') : f === "README.md" ? c.replace(/https:\/\/(?:buy\.stripe\.com|checkout\.stripe\.com|www\.paypal\.com)\/[^\s\"'<]+/g, "") : c;
  check(f + ": no http/https URL (README live demo + Stripe/PayPal subscription links allowed)", f === "README.md" ? !/https?:\/\/(?!(?:mrj101-dotcom\.github\.io|github\.com\/mrj101-dotcom)\/Xgo-Space-Robot-Assistant)/i.test(cNoPayment) : !/https?:\/\//i.test(cNoPayment));
  check(f + ": no external src", !/<script[^>]+src=/i.test(c) && !/<link(?![^>]*rel="(?:icon|apple-touch-icon)")[^>]+href=/i.test(c) && !/<img[^>]+src="https?:/i.test(c));
  check(f + ": no fetch/XHR/WebSocket", !/\bfetch\s*\(|XMLHttpRequest|WebSocket/.test(c) || f === "test.js");
}
check("html no @import", !html.includes("@import"));
const styleBlock = (html.match(/<style>([\s\S]*?)<\/style>/) || ["",""])[1];
check("html no CSS url() external", !/url\s*\(\s*https?:/i.test(styleBlock));
check("html viewport phone-first", html.includes('name="viewport"'));
check("html left rail", html.includes('class="rail"'));
check("rail scrolls vertically", /\.rail\{[^}]*overflow-y:auto/.test(html));
check("rail is left/first in layout", html.indexOf('class="rail"') < html.indexOf("<main>"));
check("dark terminal background", html.includes("#05080d") || html.includes("#070b12"));
check("monospace terminal font", /monospace/.test(html));

/* ---- Panels & nav ---- */
["overview","map","tasks","planner","battery","schedule","export","help"].forEach(p => {
  check("panel exists: " + p, html.includes('id="panel-' + p + '"'));
  check("nav button exists: " + p, html.includes('data-nav="' + p + '"'));
});
check("nav wired", html.includes('querySelectorAll("[data-nav]")'));

/* ---- Every static button is wired ---- */
const buttonIds = [...html.matchAll(/<button[^>]*\bid="([^"]+)"/g)].map(m => m[1]);
check("at least 15 static buttons", buttonIds.length >= 15);
buttonIds.forEach(id => {
  check("button wired: " + id, html.includes('$("' + id + '").addEventListener("click"'));
});
["inspect","deliver","photo"].forEach(t => check("task type button: " + t, html.includes('data-type="' + t + '"')));
check("type seg wired", html.includes('querySelectorAll("#typeSeg button")'));
check("dynamic task buttons wired", html.includes("taskBtn(") && html.includes('b.addEventListener("click",fn)'));
check("map module buttons wired", html.includes('cell.addEventListener("click"'));
check("export copy uses clipboard fallback", html.includes("navigator.clipboard"));
check("export download uses Blob", html.includes("new Blob"));
check("no dead href buttons", !/href="#"/.test(html));

/* ---- Extract and run pure logic ---- */
const m = html.match(/\/\* PURE START \*\/([\s\S]*?)\/\* PURE END \*\//);
check("pure logic block present", !!m);
const api = new Function(m[1] + `
  return {VERSION,PRICE_USD,MODULES,TASK_TYPES,BATTERY_RATES,STEP_MINUTES,moduleById,manhattan,
    pathSteps,clamp,round1,validateTask,buildPlan,batteryUse,batteryLeft,missionMinutes,
    formatClock,buildSchedule,priorityRank,sortByPriority,sampleTasks,exportMission,clampZoomScale,clampZoomPan};`)();

eq("VERSION", api.VERSION, "1000.0");
eq("PRICE_USD", api.PRICE_USD, 19);
eq("8 modules", api.MODULES.length, 8);
["dock","lab","solar","comms","habitat","cargo","airlock","observatory"].forEach(id => {
  const mod = api.moduleById(id);
  check("module " + id + " exists", !!mod);
  check("module " + id + " in 5x5 grid", mod.x >= 0 && mod.x <= 4 && mod.y >= 0 && mod.y <= 4);
  check("module " + id + " has icon+name", !!mod.icon && !!mod.name);
});
check("module coords unique", new Set(api.MODULES.map(x => x.x + "," + x.y)).size === 8);
eq("unknown module null", api.moduleById("nope"), null);
eq("task types", api.TASK_TYPES.join(","), "inspect,deliver,photo");

/* Path checks for every module pair (64 checks) */
for (const a of api.MODULES) for (const b of api.MODULES) {
  const steps = api.pathSteps(a, b);
  check(`path ${a.id}->${b.id} length = manhattan`, steps.length === api.manhattan(a, b));
  if (steps.length) {
    const last = steps[steps.length - 1];
    check(`path ${a.id}->${b.id} ends at target`, last.x === b.x && last.y === b.y);
  }
}
eq("same-cell path empty", api.pathSteps({x:2,y:2},{x:2,y:2}).length, 0);
eq("manhattan dock->solar", api.manhattan(api.moduleById("dock"), api.moduleById("solar")), 6);

/* Validation */
const good = {id:"x",type:"inspect",moduleId:"lab",title:"Check lab",minutes:10,priority:"normal"};
eq("valid task passes", api.validateTask(good), "");
check("bad type rejected", api.validateTask({...good,type:"hack"}) !== "");
check("bad module rejected", api.validateTask({...good,moduleId:"moon"}) !== "");
check("empty title rejected", api.validateTask({...good,title:"  "}) !== "");
check("0 minutes rejected", api.validateTask({...good,minutes:0}) !== "");
check("61 minutes rejected", api.validateTask({...good,minutes:61}) !== "");
check("bad priority rejected", api.validateTask({...good,priority:"urgent"}) !== "");
check("null task rejected", api.validateTask(null) !== "");
["inspect","deliver","photo"].forEach(t => eq("valid type " + t, api.validateTask({...good,type:t}), ""));

/* Sample mission + plan */
const sample = api.sampleTasks();
eq("sample has 3 tasks", sample.length, 3);
sample.forEach(t => eq("sample task valid: " + t.title, api.validateTask(t), ""));
const plan = api.buildPlan(sample);
eq("plan legs = tasks + return", plan.legs.length, 4);
eq("last leg returns to dock", plan.legs[3].moduleId, "dock");
eq("flat length = totalSteps", plan.flat.length, plan.totalSteps);
check("plan totalSteps > 0", plan.totalSteps > 0);
const legSum = plan.legs.reduce((s,l) => s + l.distance, 0);
eq("leg distances sum to total", legSum, plan.totalSteps);
const emptyPlan = api.buildPlan([]);
eq("empty plan 0 steps", emptyPlan.totalSteps, 0);
eq("empty plan only return leg", emptyPlan.legs.length, 1);

/* Battery */
eq("battery use empty", api.batteryUse([], 0), 0);
eq("battery 10 steps only", api.batteryUse([], 10), 12);
eq("battery inspect 10min", api.batteryUse([{type:"inspect",minutes:10}], 0), 3);
eq("battery deliver 10min", api.batteryUse([{type:"deliver",minutes:10}], 0), 4.5);
eq("battery photo 10min", api.batteryUse([{type:"photo",minutes:10}], 0), 2);
check("sample battery left < 100", api.batteryLeft(100, sample, plan.totalSteps) < 100);
check("sample battery left > 0", api.batteryLeft(100, sample, plan.totalSteps) > 0);
eq("battery left clamps start", api.batteryLeft(150, [], 0), 100);

/* Time & schedule */
eq("mission minutes empty", api.missionMinutes([], 0), 0);
eq("mission minutes steps+work", api.missionMinutes([{minutes:10}], 5), 20);
eq("clock 09:00+0", api.formatClock("09:00", 0), "09:00");
eq("clock 09:00+90", api.formatClock("09:00", 90), "10:30");
eq("clock wraps midnight", api.formatClock("23:30", 60), "00:30");
const sched = api.buildSchedule(sample, "09:00");
eq("schedule rows", sched.rows.length, 3);
eq("schedule first start", sched.rows[0].start, "09:00");
check("schedule total = mission minutes", sched.totalMinutes === api.missionMinutes(sample, plan.totalSteps));
check("schedule finish after start", sched.finish !== "09:00");
sched.rows.forEach((r,i) => check("schedule row " + i + " travel+work", r.totalMinutes === r.travelMinutes + r.workMinutes));

/* Priority sort */
const sorted = api.sortByPriority([
  {title:"low",priority:"low"},{title:"high",priority:"high"},{title:"normal",priority:"normal"}]);
eq("sort high first", sorted[0].title, "high");
eq("sort low last", sorted[2].title, "low");

/* Export */
const exp = api.exportMission(sample, 100, "09:00");
eq("export app", exp.app, "Xgo Space Robot Assistant");
eq("export version", exp.version, "1000.0");
eq("export price", exp.priceUSD, 19);
check("export disclaimer honest", /No real robot control/.test(exp.disclaimer));
eq("export tasks", exp.tasks.length, 3);
eq("export legs", exp.legs.length, 4);
check("export JSON serialisable", typeof JSON.stringify(exp) === "string" && JSON.stringify(exp).length > 200);
check("export battery fields numeric", isFinite(exp.batteryUsedPercent) && isFinite(exp.batteryLeftPercent));
check("export schedule present", !!exp.schedule && exp.schedule.rows.length === 3);

/* UI feature strings */
["Station modules map","Task queue","Path planner","Battery simulation","Mission schedule","Export mission JSON",
 "Load sample mission","Step robot","Run to end","Recharge to 100%","Sort by priority","Clear all tasks",
 "Generate JSON","Copy JSON","Download JSON"].forEach(s => check("UI text: " + s, html.includes(s)));


/* ---- 3D pop rail, animated hero, zoom ---- */
check("3d rail perspective", html.includes("perspective:700px"));
check("3d preserve-3d", html.includes("transform-style:preserve-3d"));
check("3d gradient face", html.includes("linear-gradient(145deg,#1d4d2e"));
check("3d layered shadows", html.includes("0 6px 0 #04120a,0 12px 18px"));
check("3d pop-in keyframes", html.includes("@keyframes xgoPop"));
check("3d staggered delays", html.includes("nth-child(9){animation-delay:.42s}"));
check("3d hover fine pointer", html.includes("@media(hover:hover) and (pointer:fine)"));
check("3d hover lift tilt", html.includes("translateZ(20px)") && html.includes("rotateY(-7deg)"));
check("3d selected raised", /\.rail button\.active\{transform:translateZ\(15px\)/.test(html));
check("3d press compress", /\.rail button:active\{transform:translateZ\(2px\)[^}]*scale\(\.96\)/.test(html));
check("rail tap target >=48px", html.includes("min-width:52px;min-height:52px"));
check("hero canvas present", html.includes('id="heroCanvas"'));
check("hero aria label robot corridor", /aria-label="Stylised simulation animation: a free-flying robot/.test(html));
check("hero caption stylised", html.includes("Stylised simulation — free-flying robot in a station corridor"));
check("hero corridor depth frames", html.includes("receding door frames"));
check("hero robot eyes glow", html.includes("glowing eyes") && html.includes("shadowBlur=13"));
check("hero reduced motion css", html.includes("@media (prefers-reduced-motion: reduce)"));
check("hero reduced motion js", html.includes('matchMedia("(prefers-reduced-motion: reduce)")'));
check("hero fps cap 33ms", html.includes("if(ts-last<33) return;"));
check("hero dpr cap", html.includes("Math.min(window.devicePixelRatio||1,2)"));
check("hero pause when hidden", html.includes("document.hidden") && html.includes("visibilitychange"));
check("hero canvas pointer-events none", html.includes("#heroCanvas{display:block;width:100%;height:100%;pointer-events:none}"));
check("hero raf loop", html.includes("requestAnimationFrame(frame)"));
["hero","map"].forEach(function(pre){
  ["ZoomIn","ZoomOut","ZoomReset","ZoomLabel"].forEach(function(suf){
    check("zoom control "+pre+suf, html.includes('id="'+pre+suf+'"'));
  });
});
check("zoom views present", html.includes('id="heroZoomView"') && html.includes('id="mapZoomView"'));
check("zoom inners present", html.includes('id="heroZoomInner"') && html.includes('id="mapZoomInner"'));
check("zoom wheel listener", html.includes('addEventListener("wheel"') && html.includes("{passive:false}"));
check("zoom pinch pointer events", html.includes('addEventListener("pointerdown"') && html.includes('addEventListener("pointermove"') && html.includes("Math.hypot"));
check("zoom drag pan", html.includes("startPanX+dx") && html.includes("drag to pan"));
check("zoom reset function", html.includes("function resetZoom()") && html.includes("scale=1; x=0; y=0;"));
check("zoom smooth transition", html.includes("transition:transform .3s cubic-bezier"));
check("zoom touch-action none", html.includes("touch-action:none"));
check("zoom keyboard", html.includes('e.key==="+"') && html.includes('e.key==="0"'));
check("zoom buttons 48px", /\.zoombar button\{min-width:48px;min-height:48px/.test(html));
check("zoom dblclick toggle", html.includes('addEventListener("dblclick"'));
eq("clampZoomScale min", api.clampZoomScale(0.2), 1);
eq("clampZoomScale max", api.clampZoomScale(99), 3.5);
eq("clampZoomScale mid", api.clampZoomScale(2), 2);
eq("clampZoomPan at 1x", api.clampZoomPan(500,1,300), 0);
eq("clampZoomPan bounded hi", api.clampZoomPan(500,2,300), 150);
eq("clampZoomPan bounded lo", api.clampZoomPan(-500,2,300), -150);


/* Xgo style + picture guide */
;(()=>{const _h=require("fs").readFileSync(__dirname+"/index.html","utf8");const _ok=(c,m)=>{if(!c){console.error("FAIL style: "+m);process.exitCode=1;throw new Error(m);}};
_ok(_h.includes("xgo-watermark"),"watermark");_ok(_h.includes("data:image/webp;base64,"),"embedded icon");_ok(_h.includes("xgo-diagram"),"diagram");_ok(_h.includes("How it works — picture guide"),"picture guide");_ok(_h.includes("Pick module")&&_h.includes("Watch battery"),"diagram steps");_ok(_h.includes("font-size:15.5px"),"smaller clearer font");})();
console.log(`\nXgo Space Robot Assistant v1000.0: ${passed} passed, ${failed} failed, ${passed + failed} total checks.`);
process.exit(failed ? 1 : 0);
