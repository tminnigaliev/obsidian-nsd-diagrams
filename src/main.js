// Obsidian plugin: `nsd` code blocks -> Nassi–Shneiderman diagrams (Structorizer pseudocode in many languages, programming languages, .nsd files).
const { Plugin, PluginSettingTab, Setting, Notice, Menu, MarkdownRenderChild, parseYaml, normalizePath } = require('obsidian');
const core = require('./core');
const KW = require('./keywords');
const { profileNote } = require('./profile-template');
const { toSvgElement } = require('./svg-dom');

const DEFAULTS = { defaultSyntax: 'structorizer', fontSize: 14, arrows: true, profilesFolder: 'nsd-languages' };

// One rendered nsd block. It stays registered while its note is shown, so the plugin can draw it
// again when a language profile or a file= source changes (reading view and Live Preview alike).
class NsdBlock extends MarkdownRenderChild {
  constructor(plugin, el, src, ctx) { super(el); this.plugin = plugin; this.src = src; this.ctx = ctx; this.filePath = null; }
  onload() { this.plugin.blocks.add(this); }
  onunload() { this.plugin.blocks.delete(this); }
  redraw() { return this.plugin.draw(this); }
}

class NsdPlugin extends Plugin {
  async onload() {
    this.settings = Object.assign({}, DEFAULTS, await this.loadData());
    this.profileReport = [];
    this.blocks = new Set();
    this.canvas = document.createElement('canvas');
    // Profiles are read from the vault once its index is ready; blocks wait for that.
    this.profilesReady = new Promise((resolve) => this.app.workspace.onLayoutReady(() => {
      this.loadProfiles().then(resolve, resolve);
      const onChange = (file, oldPath) => {
        if (this.isProfilePath(file.path) || (oldPath && this.isProfilePath(oldPath))) this.scheduleReload();
        else this.redrawWhere(b => b.filePath === file.path || (oldPath && b.filePath === oldPath));
      };
      for (const ev of ['create', 'modify', 'delete']) this.registerEvent(this.app.vault.on(ev, (f) => onChange(f)));
      this.registerEvent(this.app.vault.on('rename', (f, old) => onChange(f, old)));
    }));
    this.addSettingTab(new NsdSettingTab(this.app, this));
    this.registerMarkdownCodeBlockProcessor('nsd', (src, el, ctx) => this.process(src, el, ctx));
    this.addCommand({ id: 'reload-language-profiles', name: 'Reload language profiles', callback: () => this.reloadProfiles(true) });
  }

  onunload() { clearTimeout(this.reloadTimer); core.setUserProfiles([]); }

  folder() { return normalizePath((this.settings.profilesFolder || '').trim() || DEFAULTS.profilesFolder); }

  isProfilePath(path) {
    const dir = this.folder();
    return path.startsWith(dir + '/') && /^template-.+\.md$/i.test(path.slice(dir.length + 1));
  }

  // Read <folder>/template-*.md. Errors are shown in the settings tab, not in the console.
  async loadProfiles() {
    const report = [], list = [];
    try {
      const folder = this.app.vault.getAbstractFileByPath(this.folder());
      const files = folder && folder.children ? folder.children.filter(f => f.extension === 'md' && this.isProfilePath(f.path)) : [];
      files.sort((a, b) => a.path.localeCompare(b.path));
      for (const f of files) {
        const r = core.profileFromNote(f.path, await this.app.vault.cachedRead(f), parseYaml);
        if (!r) continue;
        report.push({ path: f.path, code: r.code, name: r.profile ? r.profile.name : '', errors: r.errors });
        if (r.profile) list.push(r);
      }
    } catch (e) { console.error('[nsd] cannot read language profiles', e); report.push({ path: this.folder(), code: '', name: '', errors: [String(e && e.message || e)] }); }
    core.setUserProfiles(list);
    this.profileReport = report;
  }

  scheduleReload() {
    clearTimeout(this.reloadTimer);
    this.reloadTimer = setTimeout(() => this.reloadProfiles(false), 700);
  }

  async reloadProfiles(notify) {
    this.profilesReady = this.loadProfiles();
    await this.profilesReady;
    this.redrawWhere(() => true);
    if (notify) new Notice(`NSD: ${this.profileReport.filter(r => r.name).length} language profile(s) loaded`);
  }

  redrawWhere(pred) { for (const b of Array.from(this.blocks)) if (pred(b)) b.redraw(); }

  // Copy the plugin's profiles (and English) into the profiles folder, to edit them there. Existing files are kept.
  async exportProfiles() {
    const dir = this.folder(), vault = this.app.vault;
    if (!vault.getAbstractFileByPath(dir)) await vault.createFolder(dir);
    let n = 0;
    for (const { code, source } of core.languages()) {
      if (source === 'vault') continue;
      const path = normalizePath(`${dir}/template-${code}.md`);
      if (vault.getAbstractFileByPath(path)) continue;
      await vault.create(path, KW.bundledText(code) || profileNote(code)); n++;
    }
    new Notice(`NSD: ${n} profile file(s) written to ${dir}`);
    await this.reloadProfiles(false);
  }

  measurer(fontFamily, fontSize) {
    const c = this.canvas.getContext('2d');
    c.font = `${fontSize}px ${fontFamily}`;
    const cache = new Map();
    return (s) => {
      if (cache.has(s)) return cache.get(s);
      const w = c.measureText(s).width; cache.set(s, w); return w;
    };
  }

  async process(src, el, ctx) {
    const block = new NsdBlock(this, el, src, ctx);
    ctx.addChild(block);
    await this.draw(block);
  }

  async draw(block) {
    const { src, ctx } = block, el = block.containerEl;
    el.empty();
    const box = el.createDiv({ cls: 'nsd-container' });
    try {
      await this.profilesReady;
      let { opts, body } = core.readOptions(src);
      let syntax = core.normSyntax(opts.syntax);
      block.filePath = null;
      if (opts.file) {
        const f = this.app.metadataCache.getFirstLinkpathDest(opts.file.replace(/^\[\[|\]\]$/g, ''), ctx.sourcePath);
        if (!f) throw new core.NsdError(`file not found: ${opts.file}`);
        block.filePath = f.path;
        body = await this.app.vault.cachedRead(f);
        syntax = syntax || core.syntaxFromPath(f.path);
      }
      syntax = syntax || core.normSyntax(this.settings.defaultSyntax) || 'structorizer';
      const roots = core.toModel(body, syntax, core.parseOpts(opts, this.settings));
      const fontSize = parseFloat(opts.fontsize) || this.settings.fontSize;
      const fontFamily = getComputedStyle(el.isConnected ? el : document.body).fontFamily || 'sans-serif';
      const diagrams = core.render(roots, { measure: this.measurer(fontFamily, fontSize), fontFamily, fontSize }, opts);
      if (!diagrams.length) throw new core.NsdError('nothing to draw (check "only=")');
      const scale = parseFloat(opts.scale) || 1;
      if (opts.layout === 'column') box.addClass('nsd-column');
      for (const d of diagrams) {
        const wrap = box.createDiv({ cls: 'nsd-diagram' });
        const svg = toSvgElement(d.svg);
        wrap.appendChild(svg);
        if (scale !== 1) { svg.setAttribute('width', String(Math.round(d.width * scale))); svg.setAttribute('height', String(Math.round(d.height * scale))); }
        wrap.addEventListener('contextmenu', (ev) => this.menu(ev, svg));
      }
    } catch (e) {
      box.empty();
      const err = box.createDiv({ cls: 'nsd-error' });
      err.createEl('strong', { text: 'NSD: ' });
      err.appendText(e && e.message ? e.message : String(e));
      if (!(e instanceof core.NsdError)) console.error('[nsd]', e);
    }
  }

  standaloneSvg(svg) {
    const clone = svg.cloneNode(true);
    const color = getComputedStyle(svg).color || '#000';
    clone.setAttribute('style', `color:${color}`);
    return '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(clone);
  }

  menu(ev, svg) {
    const m = new Menu();
    m.addItem(i => i.setTitle('Copy diagram as SVG').setIcon('copy').onClick(async () => {
      await navigator.clipboard.writeText(this.standaloneSvg(svg)); new Notice('SVG copied');
    }));
    m.addItem(i => i.setTitle('Copy diagram as PNG').setIcon('image').onClick(() => this.copyPng(svg)));
    m.showAtMouseEvent(ev);
    ev.preventDefault();
  }

  copyPng(svg) {
    const s = this.standaloneSvg(svg);
    const img = new Image();
    const w = parseFloat(svg.getAttribute('width')), h = parseFloat(svg.getAttribute('height'));
    img.onload = () => {
      const k = 2, c = document.createElement('canvas');
      c.width = w * k; c.height = h * k;
      const g = c.getContext('2d');
      g.fillStyle = getComputedStyle(document.body).backgroundColor || '#fff';
      g.fillRect(0, 0, c.width, c.height);
      g.scale(k, k); g.drawImage(img, 0, 0, w, h);
      c.toBlob(async (b) => {
        try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]); new Notice('PNG copied'); }
        catch (e) { new Notice('Could not copy PNG: ' + e.message); }
      });
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
  }

  async saveSettings() { await this.saveData(this.settings); }
}

class NsdSettingTab extends PluginSettingTab {
  constructor(app, plugin) { super(app, plugin); this.plugin = plugin; }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    new Setting(containerEl).setName('Default syntax')
      .setDesc('Used when an nsd block has no syntax= line.')
      .addDropdown(d => d.addOptions(Object.assign(
        Object.fromEntries(core.languages().map(p => [p.code === 'eng' ? 'structorizer' : p.code, `Structorizer (${p.name})`])), {
        python: 'Python', c: 'C', cpp: 'C++', csharp: 'C#', java: 'Java', js: 'JavaScript', go: 'Go', rust: 'Rust', kotlin: 'Kotlin', swift: 'Swift',
        pascal: 'Pascal', basic: 'BASIC', lua: 'Lua', ruby: 'Ruby', octave: 'Octave / MATLAB',
      }))
        .setValue(this.plugin.settings.defaultSyntax)
        .onChange(async v => { this.plugin.settings.defaultSyntax = v; await this.plugin.saveSettings(); }));
    new Setting(containerEl).setName('Font size').setDesc('Pixels.')
      .addText(t => t.setValue(String(this.plugin.settings.fontSize))
        .onChange(async v => { const n = parseFloat(v); if (n > 4) { this.plugin.settings.fontSize = n; await this.plugin.saveSettings(); } }));
    new Setting(containerEl).setName('Show assignments as ←')
      .setDesc('Draw "<-", ":=" (and "=" in Python, C, Octave) as an arrow, like Structorizer.')
      .addToggle(t => t.setValue(this.plugin.settings.arrows)
        .onChange(async v => { this.plugin.settings.arrows = v; await this.plugin.saveSettings(); }));

    new Setting(containerEl).setName('Language profiles').setHeading();
    new Setting(containerEl).setName('Language profiles folder')
      .setDesc('Every pseudocode language except English is a profile: a note template-<code>.md with the keywords in its YAML front matter; syntax=<code> uses it. The plugin comes with Deutsch, Français, Español, Nederlands, Русский and Українська. A note in this folder adds a language, or replaces the plugin\'s profile with the same code.')
      .addText(t => t.setPlaceholder(DEFAULTS.profilesFolder).setValue(this.plugin.settings.profilesFolder)
        .onChange(async v => { this.plugin.settings.profilesFolder = v; await this.plugin.saveSettings(); this.plugin.scheduleReload(); }));
    new Setting(containerEl).setName('Copy the plugin\'s profiles into the folder')
      .setDesc('Only to change their words: the plugin\'s profiles work without this. Creates template-deu.md, template-rus.md, … (and template-eng.md); existing files are not changed.')
      .addButton(b => b.setButtonText('Copy').onClick(async () => { await this.plugin.exportProfiles(); this.display(); }))
      .addButton(b => b.setButtonText('Reload').onClick(async () => { await this.plugin.reloadProfiles(true); this.display(); }));
    const box = containerEl.createDiv({ cls: 'nsd-profiles' });
    const SRC = { 'built-in': 'built in', plugin: 'profile of the plugin', vault: 'profile in the vault' };
    for (const l of core.languages()) {
      const p = box.createEl('p');
      p.createEl('code', { text: `syntax=${l.code}` });
      const r = this.plugin.profileReport.find(x => x.code === l.code && x.name);
      p.appendText(` — ${l.name} (${SRC[l.source]}${l.source === 'vault' && r ? ': ' + r.path : ''})`);
    }
    for (const r of this.plugin.profileReport.filter(x => x.errors.length)) {
      const p = box.createEl('p');
      p.appendText(r.path + (r.name ? '' : ' — not loaded'));
      for (const e of r.errors) p.createDiv({ cls: 'nsd-profile-error', text: e });
    }
  }
}

module.exports = NsdPlugin;
