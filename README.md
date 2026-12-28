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
- Pseudocode languages: English is in `src/keywords.js`; all other languages are profiles in `profiles/template-<code>.md` (YAML front matter with the keywords). `node tools/pack-profiles.js` packs them into `src/bundled-profiles.js`; `build.ps1` runs it. See [docs/profiles](docs/profiles/README.md).
- Build: `.\build.ps1`. Build and install into vaults: `.\build.ps1 -Vaults "<path to vault>"`. The script runs esbuild through `npx` (Node.js needed; esbuild is downloaded on the first run).
- Tests: `node test/run.js <out folder>` renders all samples to HTML/SVG; `node test/bundle-smoke.js` loads the bundle with an Obsidian stub; `node test/profiles.js` checks the language profiles; `node test/check-md.js <file.md>` renders every nsd block of a Markdown file; `test/shots.ps1 -Out <folder>` makes PNG screenshots with headless Edge.
- Documentation examples: `node tools/gen-docs.js` regenerates `docs/examples/` and `docs/keywords.md` from `test/samples.js` and `src/keywords.js`.
