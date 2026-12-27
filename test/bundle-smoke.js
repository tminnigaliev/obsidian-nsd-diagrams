// node test/bundle-smoke.js — loads main.js (run build.ps1 first) with a stub "obsidian" module, a fake vault
// and a tiny fake DOM; renders a few blocks, then checks that a new profile and a changed file= source redraw them.
const Module = require('module');
const path = require('path');
const fs = require('fs');
const origLoad = Module._load;
class Base { constructor(app) { this.app = app; } }
class Child { constructor(el) { this.containerEl = el; } onload() {} onunload() {} }
Module._load = function (req, ...rest) {
  if (req === 'obsidian') return {
    Plugin: class extends Base { addSettingTab() {} addCommand() {} registerEvent() {} registerMarkdownCodeBlockProcessor(n, f) { this.proc = f; } async loadData() { return {}; } },
    PluginSettingTab: Base, Setting: class {}, Notice: class {}, Menu: class {}, MarkdownRenderChild: Child,
    normalizePath: (p) => p.replace(/\\/g, '/').replace(/\/+$/, ''),
    parseYaml: require('../src/mini-yaml'),
  };
  return origLoad.call(this, req, ...rest);
};
function fakeEl() {
  const el = { children: [], classes: [], isConnected: false,
    createDiv(o) { const c = fakeEl(); c.cls = o && o.cls; this.children.push(c); return c; },
    createEl(t, o) { const c = fakeEl(); c.text = o && o.text; this.children.push(c); return c; },
    appendText(t) { this.children.push({ text: t }); }, empty() { this.children = []; }, addClass(c) { this.classes.push(c); },
    addEventListener() {}, appendChild(c) { this.children.push(c); return c; } };
  return el;
}
// SVG parsing is stubbed: the markup is kept as text (test/svg-dom.js checks the cleaning in a real browser).
global.DOMParser = class { parseFromString(s) { return { documentElement: { nodeName: 'svg', markup: s, children: [], attributes: [], setAttribute() {} }, getElementsByTagName: () => [] }; } };
global.document = { importNode: (n) => n, createElement: () => ({ getContext: () => ({ set font(v) {}, measureText: (s) => ({ width: s.length * 7.7 }) }) }), body: {} };
global.getComputedStyle = () => ({ fontFamily: 'sans-serif' });
const P = require(path.join(__dirname, '..', 'main.js'));

let fails = 0;
const check = (ok, msg) => { console.log(ok ? 'ok   ' : 'FAIL ', msg); if (!ok) fails++; };
const result = (el) => {
  const d = el.children[0].children[0];
  return d.cls === 'nsd-diagram' ? 'diagram ' + d.children[0].markup : 'error ' + d.children.map(c => c.text).join('');
};

(async () => {
  // fake vault
  const text = {};
  const file = (p) => ({ path: p, extension: p.split('.').pop() });
  const folder = { path: 'nsd-languages', children: [] };
  const handlers = {};
  const vault = {
    getAbstractFileByPath: (p) => (p === 'nsd-languages' ? folder : (p in text ? file(p) : null)),
    cachedRead: async (f) => text[f.path],
    on: (ev, fn) => { (handlers[ev] = handlers[ev] || []).push(fn); return {}; },
  };
  const put = (p, t) => { const isNew = !(p in text); text[p] = t; if (p.startsWith('nsd-languages/') && isNew) folder.children.push(file(p)); (handlers[isNew ? 'create' : 'modify'] || []).forEach(h => h(file(p))); };
  const app = { vault, workspace: { onLayoutReady: (cb) => cb() }, metadataCache: { getFirstLinkpathDest: (l) => (l in text ? file(l) : null) } };
  const p = new P(app);
  await p.onload();
  await p.profilesReady;
  check(p.profileReport.length === 0, 'no profiles in the vault at start');

  const ctx = { sourcePath: 'a.md', addChild: (c) => c.onload() };
  const render = async (src) => { const el = fakeEl(); await p.proc(src, el, ctx); return el; };
  check(/^diagram/.test(result(await render('syntax=Python\nfor i in range(3):\n    print(i)'))), 'Python block');
  check(/never closed/.test(result(await render('if x then\n y <- 1\n'))), 'error message for an open IF');
  check(/unknown syntax "Fortran"/.test(result(await render('syntax=Fortran\nx'))), 'error message for an unknown syntax');
  check(/^diagram/.test(result(await render('syntax=ru\nесли a > 0 то\n  записать a\nконец'))), 'Russian profile from the plugin');

  // a new profile in the vault redraws a block that was an error
  const pl = await render('syntax=pl\nwczytaj a\njeżeli a > 0 to\n  wypisz a\nkoniec');
  check(/unknown syntax "pl"/.test(result(pl)), 'syntax=pl unknown before the profile exists');
  put('nsd-languages/template-pol.md', fs.readFileSync(path.join(__dirname, '..', 'docs', 'profiles', 'template-pol.md'), 'utf8'));
  await new Promise(r => setTimeout(r, 900));
  check(p.profileReport.some(r => r.code === 'pol' && !r.errors.length), 'the Polish profile is loaded after "create"');
  check(/^diagram/.test(result(pl)), 'the open syntax=pl block is drawn again');

  // file= block follows its source file
  text['algo.py'] = 'x = 1';
  const fb = await render('file=algo.py');
  const before = result(fb);
  put('algo.py', 'while x < 10:\n    x += 1');
  await new Promise(r => setTimeout(r, 50));
  check(/^diagram/.test(result(fb)) && result(fb) !== before, 'a file= block is drawn again when its file changes');

  console.log(fails ? `${fails} failure(s)` : 'all ok');
  process.exit(fails ? 1 : 0);
})();
