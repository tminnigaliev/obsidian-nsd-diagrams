// Loads main.js (run build.ps1 first) with a stub "obsidian" module and a tiny fake DOM, runs one code block.
const Module = require('module');
const path = require('path');
const origLoad = Module._load;
class Base { constructor(app) { this.app = app; } }
Module._load = function (req, ...rest) {
  if (req === 'obsidian') return {
    Plugin: class extends Base { addSettingTab() {} addCommand() {} registerEvent() {} registerMarkdownCodeBlockProcessor(n, f) { this.proc = f; } async loadData() { return {}; } },
    PluginSettingTab: Base, Setting: class {}, Notice: class {}, Menu: class {},
    normalizePath: (p) => p.replace(/\\/g, '/').replace(/\/+$/, ''),
    parseYaml: require('../src/mini-yaml'),
  };
  return origLoad.call(this, req, ...rest);
};
function fakeEl() {
  const el = { children: [], classes: [], isConnected: false, innerHTML: '',
    createDiv(o) { const c = fakeEl(); c.cls = o && o.cls; this.children.push(c); return c; },
    createEl(t, o) { const c = fakeEl(); c.text = o && o.text; this.children.push(c); return c; },
    appendText(t) { this.children.push({ text: t }); }, empty() { this.children = []; }, addClass(c) { this.classes.push(c); },
    addEventListener() {}, appendChild(c) { this.children.push(c); return c; } };
  return el;
}
// SVG parsing is stubbed: the markup is kept as text (the cleaning itself needs a real DOM).
global.DOMParser = class { parseFromString(s) { return { documentElement: { nodeName: 'svg', markup: s, children: [], attributes: [], setAttribute() {} }, getElementsByTagName: () => [] }; } };
global.document = { importNode: (n) => n, createElement: () => ({ getContext: () => ({ set font(v) {}, measureText: (s) => ({ width: s.length * 7.7 }) }) }), body: {} };
global.getComputedStyle = () => ({ fontFamily: 'sans-serif' });
const P = require(path.join(__dirname, '..', 'main.js'));
(async () => {
  // fake vault: the profiles folder holds the Polish example profile
  const fs = require('fs');
  const polPath = path.join(__dirname, '..', 'docs', 'profiles', 'template-pol.md');
  const files = { 'nsd-languages/template-pol.md': fs.readFileSync(polPath, 'utf8') };
  const adapter = {
    exists: async (p) => p === 'nsd-languages' || p in files,
    list: async () => ({ files: Object.keys(files), folders: [] }),
    read: async (p) => files[p],
  };
  const p = new P({ vault: { adapter, on: () => ({}) }, workspace: { getLeavesOfType: () => [] } });
  await p.onload();
  await p.profilesReady;
  console.log('profiles', JSON.stringify(p.profileReport));
  for (const src of ['syntax=Python\nfor i in range(3):\n    print(i)', 'if x then\n y <- 1\n', 'syntax=Fortran\nx',
    'syntax=pl\nwczytaj a\njeżeli a > 0 to\n  wypisz a\nkoniec', 'syntax=ru\nесли a > 0 то\n  записать a\nконец']) {
    const el = fakeEl();
    await p.proc(src, el, { sourcePath: 'a.md' });
    const box = el.children[0];
    const d = box.children[0];
    console.log(d.cls, d.cls === 'nsd-diagram' ? d.children[0].markup.slice(0, 60) + '…' : JSON.stringify(d.children.map(c => c.text)));
  }
})();
