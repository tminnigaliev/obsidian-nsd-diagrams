# NSD Diagrams (Nassi-Shneiderman)

An Obsidian plugin that draws Nassi–Shneiderman diagrams (structograms) from `nsd` code blocks. It works offline.

Input:
- [Structorizer](https://structorizer.fisch.lu/) pseudocode in English, German, French, Spanish, Dutch, Russian or Ukrainian;
- Python, C, C++, C#, Java, JavaScript/TypeScript, Go, Rust, Kotlin, Swift, Pascal/Delphi, BASIC, Lua, Ruby, Octave/MATLAB;
- Structorizer `.nsd` files.

````
```nsd
title="Euclid"
INPUT a, b
while a <> b
  if a > b then
    a <- a - b
  else
    b <- b - a
  end
end
OUTPUT "gcd = ", a
```
````

![Example](docs/examples/img/structorizer-short.svg)

**Documentation:** [English](docs/en/README.md) · [Русский](docs/ru/README.md) · [Deutsch](docs/de/README.md) · [Français](docs/fr/README.md) · [Español](docs/es/README.md) · [Nederlands](docs/nl/README.md) · [Українська](docs/uk/README.md) · [Examples](docs/examples/README.md)

## Development

- Sources: `src/` (plain CommonJS). The bundle is `main.js` in the repository root (not in git; it is attached to each release).
- Pseudocode languages: English is in `src/keywords.js`; all other languages are profiles in `profiles/template-<code>.md` (YAML front matter with the keywords). `node tools/pack-profiles.js` packs them into `src/bundled-profiles.js`; the build runs it. See [docs/profiles](docs/profiles/README.md).
- Build: `npm ci && npm run build`. On Windows without a `node_modules` folder: `.\build.ps1` (the same esbuild command through `npx`); `.\build.ps1 -Vaults "<path to vault>"` also installs the plugin into vaults.
- Tests: `npm test`, or one by one: `node test/run.js <out folder>` renders all samples; `node test/profiles.js` checks the language profiles; `node test/security.js` feeds hostile input; `node test/bundle-smoke.js` loads `main.js` with an Obsidian stub; `node test/svg-dom.js` checks the SVG cleaning in headless Edge (skipped without Edge). `node test/check-md.js <file.md>` renders every nsd block of a Markdown file.
- Documentation examples: `npm run docs` regenerates `docs/examples/`, `docs/keywords.md` and `docs/profiles/`.
- Release: set the same version in `manifest.json`, `package.json` and `versions.json`, commit, then push a tag with that version (no "v"): `git tag 0.1.3 && git push origin 0.1.3`. The [release workflow](.github/workflows/release.yml) builds `main.js`, runs the tests, attests `main.js`, `manifest.json` and `styles.css` and creates the GitHub release.