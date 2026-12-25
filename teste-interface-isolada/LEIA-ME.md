# Prévia isolada — TWDU

**PRÉVIA DE TESTE, NÃO É A VERSÃO OFICIAL.** Use somente fichas fictícias: foi observada possível perda do nome após importar e recarregar. Esta pasta é uma cópia mínima do `main` no commit `1dd8fad38fe1963c09e11d1ffca0fe77a896243f`, com a camada de interface integrada pelo loader de teste. A versão oficial não foi substituída.

## Proteções do build de teste

- O loader só executa `connectOwlbear()` como stub: `obr` fica `null`, mostra o aviso de prévia e não importa nem chama o SDK. Não há conexão com Owlbear nem leitura/escrita de metadados. Recursos que dependem do GM/Owlbear permanecem indisponíveis.
- O loader redireciona referências a `localStorage` e `sessionStorage` para um wrapper que prefixa **todas** as chaves com `__twdu_preview_stage_v1__:`. Leituras, gravações e remoções sem esse prefixo não são feitas pelo app; `clear()` remove somente chaves da prévia. O formato dos dados JSON da ficha não foi mudado.
- Mesmo com a proteção de namespace, use esta prévia numa janela/perfil de navegador separado e **não a abra dentro do Owlbear**. Não use dados privados ou a única cópia de uma ficha. Importação/exportação JSON ainda está disponível: use apenas arquivos de teste e confira/guarde o backup antes de importar.
- Esta prévia está em um diretório separado. Não a use como substituta da versão oficial nem para uma campanha real.

## Como abrir localmente

No diretório `twdu-preview-stage`, inicie um servidor estático, por exemplo:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Abra `http://127.0.0.1:8765/foundry-fichas-index.html`. Use janela/perfil separado. Ao terminar, feche a página; se quiser apagar dados **da prévia**, limpe apenas as chaves iniciadas por `__twdu_preview_stage_v1__:` neste origin/perfil. Não use `localStorage.clear()` no origin do site oficial.

## Inventário exato

Origem do app base: `main` acima. Arquivos copiados do main:

- `foundry-fichas-index.html` — loader oficial como ponto de partida; alterado somente nesta cópia para carregar UI, aplicar namespace de armazenamento e desativar conexão SDK.
- `foundry-fichas-css-01.css` a `foundry-fichas-css-16.css` (16 arquivos), `foundry-fichas-survivor-layout-1.css`, `foundry-fichas-survivor-layout-2.css`.
- `foundry-fichas-html-01.txt` a `foundry-fichas-html-06.txt` (6 arquivos).
- `foundry-fichas-js-01.js` a `foundry-fichas-js-22.js` (22 arquivos), `foundry-fichas-survivor-layout.js`.
- `LICENSE`, `NOTICE.md`, `README.md`.

Integração adicionada a partir de `/home/daytona/workspace/twdu-sheet-current`:

- `twdu-refactor-ui.css`
- `twdu-refactor-ui.js`

Total: **54 arquivos** (51 copiados do main + 2 arquivos da interface + este `LEIA-ME.md`); o loader está incluído nos 51 arquivos copiados, mas é a única cópia alterada no estágio. Nenhum bundle de build, dependência vendorizada, credencial ou pasta `.git` foi incluído.

## Verificações executadas

- Smoke Playwright passou no Chromium com `--single-process --no-zygote` (e `--no-sandbox` para o ambiente de execução): HTTP 200, título da ficha, aviso de prévia e alternador da nova UI visíveis; edição de teste salvou sob `__twdu_preview_stage_v1__:`.
- Um marcador pré-existente na chave oficial `com.toqi.twdu-owlbear/sheet` e outro em `sessionStorage` permaneceram intactos. Nenhum pedido ao SDK/CDN Owlbear, erro de página ou erro de console foi observado.
- Os assets referenciados pelo loader estão presentes. O modelo/formato JSON upstream não foi alterado; apenas o loader desta cópia aplica a proteção e inclui a camada visual.
