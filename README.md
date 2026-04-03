# VSCode Pokémon Translation Generator

For use with
[jakobhoeg/vscode-pokemon](https://github.com/jakobhoeg/vscode-pokemon)

Scrapes Pokémon name translations and generates language files.

### Usage

```shell
deno task generate
```

This will output the language files to `./out/l10n/pokemon`. The folder is ready
to be copied to `l10n/pokemon` of `vscode-pokemon`
