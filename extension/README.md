# Orbit — Extensão Oficial (Manifest V3)

Empacota o Orbit como página de **Nova Aba** nativa, abrindo instantaneamente (arquivos locais, zero latência), sem telemetria, com importação de favoritos em 1 clique e sincronização pela conta do navegador.

## Como testar localmente

### Chrome / Edge / Brave / Opera
```bash
npm run build:extension
```
1. Abra `chrome://extensions` (ou `edge://extensions`).
2. Ative o **Modo do desenvolvedor** (canto superior direito).
3. Clique em **Carregar sem compactação** (*Load unpacked*) e selecione a pasta `dist-extension/`.
4. Abra uma nova aba (`Ctrl+T` / `Cmd+T`).

### Firefox
```bash
npm run build:firefox
```
1. Abra `about:debugging#/runtime/this-firefox`.
2. Clique em **Carregar extensão temporária** (*Load Temporary Add-on…*).
3. Selecione `dist-firefox/manifest.json`.

## Como gerar o ZIP para publicação

```bash
npm run build:extension
cd dist-extension && zip -r ../orbit-chrome-extension.zip .
```

Consulte [CHROMEWEBSTORE.md](../CHROMEWEBSTORE.md) na raiz do projeto para o checklist completo, descrições e justificativas de permissão prontas para a Chrome Web Store.
