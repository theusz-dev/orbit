# 🪐 Orbit

**Sua página inicial, do seu jeito — rápida, autoral e 100% local-first.**

Orbit é uma startpage open source para navegador (disponível como **PWA** e **extensão oficial Manifest V3** para Chrome, Edge e Firefox). Sem contas, sem backend, com **17 temas autorais**, **17 estilos de cards**, paleta de comandos (`Ctrl+K`), busca com bangs, kit completo de foco e suporte a **Português e Inglês**.

---

## 👀 Preview

<div align="center">

![Orbit Preview](./public/preview.png)

</div>

---

## 🤔 Por que usar?

Você abre uma nova aba dezenas de vezes por dia. Em vez de uma tela genérica ou invasiva, o Orbit transforma cada nova aba em um espaço bonito, rápido e útil — onde seus atalhos, buscas, tarefas, foco e clima ficam a um toque do teclado, 100% salvos no seu navegador.

---

## ✨ Funcionalidades

### 🎨 17 Temas Autorais, 17 Layouts de Cards e Wallpaper Próprio
Teste qualquer combinação **ao vivo** numa gaveta lateral com botão de tela cheia, copie um link compartilhável do seu visual (`?theme=sumie&layout=tanzaku`) ou suba seu próprio wallpaper com controle de visibilidade, escurecimento e desfoque.

| Tema | Layout Combinado | Estética |
|------|------------------|----------|
| ☀️ Minimal Light | Clássico | Limpo, leve, minimalista |
| ⬛ Premium Dark | Clássico | Grafite + branco escovado, mostrador orbital e cometa no cursor |
| 🌌 Space | *(livre)* | Campo estelar animado em canvas |
| 💜 Cyberpunk | Cyber | Neon vibrante, slots netrunner |
| 🗃️ Arquivo Noûs | Arquivo | Papel analógico, placas editoriais |
| 🔵 Detroit | Android | Interface Cyberlife RK800, jardim zen e boot |
| 🌑 Berserk · Eclipse | Painel | Quadros de mangá, cinzas e coroa do Eclipse |
| 🎋 Sumi-e | Tanzaku | Papel washi, tinta sumi e tiras verticais com selo hanko |
| 🌿 Herbário · Naturalista | Exsicata | Folhas animadas e fichas botânicas prensadas |
| 🏜️ Horizonte · Dunas | Dunas | Terreno de partículas, firmamento e placas astronômicas |
| ✨ Supernova | Estilhaço | Nebulosa prismática e fragmentos |
| 🌀 Vórtice | Espiral | Espiral áurea e traços técnicos |
| 🪟 Monólito | Lâmina | Painéis translúcidos de vidro cósmico |
| 🏛️ Rinascimento | Códice | Pergaminho sépia, Duomo de Florença e geometria vitruviana |
| 🌊 Abismo Azul | Abissal | Íris óptica bioluminescente |
| 🔺 Pilar Estelar | Obelisco | Estelas verticais ciano e carmesim |
| 💎 Nebulosa Jade | Jade | Cristais esmeralda lapidados |

*(Além dos layouts **Dualidade** e **Spin** quânticos, combináveis com qualquer tema.)*

### ⚡ Paleta de Comandos (`Ctrl+K` / `⌘K`)
Faça quase tudo sem tirar a mão do teclado:
- Abra qualquer site ou troque de espaço/tema
- `+ reunião 14h` → cria tarefa na agenda com lembrete no horário
- `n ideia rápida` → adiciona às notas
- `10m chá` → inicia timer avulso
- `2*37 + 15` → calculadora instantânea (Enter copia)
- `100 usd` → conversão de câmbio em tempo real (AwesomeAPI)
- `!yt lo-fi` → busca direta via bang

### 🔍 Barra de Busca Inteligente com Bangs e IA
- Filtra seus sites localmente enquanto digita (com contagem ao vivo)
- `Tab` alterna entre **Google**, **DuckDuckGo**, **YouTube**, **Ecosia**, **Perplexity**, **ChatGPT**, **Claude**, **AI Chat** e **buscadores customizados** criados por você
- **Bangs prontos**: `!g`, `!ddg`, `!yt`, `!p`, `!gpt`, `!cl`, `!gh`, `!w`, `!r`, `!npm`, `!mdn`, `!maps` + seus próprios bangs
- **Chat IA flexível**: compatível com **DeepSeek**, **OpenRouter** (modelos gratuitos), **Groq**, **OpenAI**, **Google Gemini**, **Ollama (local, sem API key)** ou qualquer endpoint OpenAI-compatible

### 🗂️ Organização Poderosa + Importação de Favoritos
- **Importe seus favoritos em segundos**: arquivo `bookmarks.html` (Chrome, Firefox, Edge, Safari, Brave) ou **1 clique direto do navegador** na extensão oficial — pastas viram categorias e subcategorias automaticamente
- **Espaços de trabalho** independentes (Pessoal, Trabalho, Estudos…) — cada espaço tem suas próprias categorias e subcategorias
- **Abrir todos**: abra todos os sites de uma categoria ou projeto em 1 clique
- **Atalhos de 1 tecla** (`a`–`z` / `0`–`9`), **arrastar e soltar** e aba automática de **Sites Frequentes**

### 🧘 Kit de Foco no Dock Inferior
- **Agenda do dia** (`t`): tarefas com lembretes por horário e rollover automático à meia-noite
- **Pomodoro persistente**: sobrevive a recarregamento de aba, com ritmos `25/5`, `50/10` e `15/3`
- **Timers avulsos** com contagem no título e anel de progresso no favicon da aba
- **Notas rápidas** com salvamento automático
- **Som ambiente sintetizado** em Web Audio (chuva, lareira, ondas, ruídos) — funciona 100% offline sem MP3
- **Resumo semanal** com horas de foco, tarefas concluídas e sites mais abertos

### 🕐 Relógio, 🌤️ Clima e 📰 Notícias Multi-fonte
- **Relógio personalizável**: 24h/12h, exibir/ocultar segundos e saudação opcional com seu nome
- **Clima** via Open-Meteo (gratuito, sem API key)
- **Feed de notícias opcional**: escolha **TabNews**, **Hacker News**, **Reddit** (qualquer subreddit), **RSS / Atom** — ou desligue completamente para uma página minimalista

### 💾 Backup, Sync Bidirecional e 🌍 PT-BR / EN
- **Sync sem conta**: aponte o backup automático para um arquivo numa pasta sincronizada (Google Drive, iCloud, Dropbox, OneDrive) para sincronizar entre PCs — ou use o **sync nativo do navegador** na extensão oficial
- **Internacionalização**: Português (Brasil) e English com detecção automática
- **PWA Offline** + **Modo Leve de Animações** + **code-splitting** de temas e fontes sob demanda

---

## 🚀 Como Usar

### Opção 1 — Extensão Oficial (Recomendado)
Abre instantaneamente em cada nova aba (0 ms), com importação de favoritos em 1 clique, sync do navegador e zero analytics:

```bash
npm install
npm run build:extension   # gera dist-extension/ (Chrome, Edge, Brave, Opera)
npm run build:firefox     # gera dist-firefox/ (Firefox)
```

Depois carregue `dist-extension/` em `chrome://extensions` (*Modo do desenvolvedor → Carregar sem compactação*). Veja detalhes em [extension/README.md](./extension/README.md) e [CHROMEWEBSTORE.md](./CHROMEWEBSTORE.md).

### Opção 2 — Web / PWA
1. Acesse **[orbit-portal.netlify.app](https://orbit-portal.netlify.app/)**
2. Passe pelo onboarding rápido de 20 segundos (tema + perfil/favoritos + clima)
3. Instale como PWA ou use a extensão oficial para abrir em cada nova aba

---

## 🛡️ Filosofia & Privacidade

- 🔒 **100% local-first** — seus sites, notas, agenda e preferências ficam no seu navegador
- 🚫 **Sem contas e sem backend**
- 🆓 **Sem API key obrigatória** — clima, notícias, câmbio e busca com Perplexity/ChatGPT/Claude funcionam direto
- 🔍 **Transparência total** — na versão web hospedada há um toggle explícito em *Configurações > Backup e privacidade* para métricas agregadas anônimas (Umami, sem ID de usuário). Na **extensão oficial**, nenhum script de analytics é incluído.
- 🤝 **Open source** sob licença MIT

---

## 🛠️ Stack

| | Tecnologia |
|-------|-----------|
| ⚛️ UI | React 18 (JSX) |
| ⚡ Build | Vite 5 (Web PWA + Extensão Manifest V3) |
| 🎨 Estilo | Tailwind CSS 3 + CSS Custom Properties |
| 🗃️ Estado | Zustand |
| ✋ Drag & Drop | dnd-kit |
| 🖼️ Ícones | Lucide React |

---

## 📄 Licença

MIT — use livremente para qualquer propósito.

---

<div align="center">

**Feito com 💜 por Theus Dev**

[X/Twitter](https://x.com/theusdev_) · [LinkedIn](https://www.linkedin.com/in/matheusz-nied/) · [Portfolio](https://theusdev.vercel.app/minimal)

</div>
