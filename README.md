# TWDU — Ficha de Sobrevivente para Owlbear Rodeo

Protótipo independente de ficha compacta em português (Brasil), com rolagens Year Zero, armazenamento local/metadados do jogador no Owlbear e exportação/importação JSON. Pensado para hospedar como site estático, inclusive em GitHub Pages: todos os caminhos de assets são relativos.

## Testar e instalar

1. Publique o conteúdo desta pasta em um host HTTPS estático (por exemplo, GitHub Pages). Não é necessário compilar.
2. No Owlbear Rodeo, adicione a extensão usando a URL HTTPS para `manifest.json` publicado.
3. Abra **Ficha TWDU**, preencha e role tocando no nome de um atributo ou perícia.
4. Use **Exportar** para guardar um JSON e **Importar** para recuperar a ficha em outro navegador.

Para executar fora do Owlbear em desenvolvimento: `python3 -m http.server 8000`, depois acesse `http://localhost:8000`.

## Regras implementadas

- Atributos: Força, Agilidade, Astúcia e Empatia.
- Perícias por atributo: Lutar, Forçar, Suportar; Mobilidade, Atirar, Furtividade; Patrulhar, Sobrevivência, Tecnologia; Liderança, Manipulação e Medicina.
- Rolagem de atributo/perícia com dados base, perícia, estresse e dados de equipamento/situação opcionais.
- Cada 6 em dados base/perícia/equipamento conta sucesso. Um 1 nos dados de estresse é destacado como risco de pânico.
- Forçar uma vez: re-roda dados elegíveis (base/equipamento não repetem 1 ou 6; perícia não repete 6; estresse não repete 1 ou 6), adiciona um dado de estresse e aumenta estresse em 1.
- Estado de vitalidade (bloqueia testes quando Acabado), anotações, valores de ficha, save automático, export/import e reset manual com confirmação.

As regras de rolagem são uma implementação compacta inspirada no dado Year Zero; trate o livro e as regras oficiais como fonte final, especialmente em procedimentos de pânico, combate e efeitos de equipamento.

## Escopo e limitações

Não é um port integral do Foundry VTT nem do sistema inteiro. Não há inventário/equipamentos detalhados, talentos, ferimentos críticos, ataques/armas, relógios de campanha, fichas de NPC/animais, automações de Haven/campanha ou sincronização de ficha do Foundry. No Owlbear, a ficha usa uma chave namespaced nos metadados do jogador atual. Metadados são compartilháveis no ambiente de extensões do Owlbear; não use a ficha para dados pessoais sensíveis. Para transferir para outra conta, use exportação/importação. O SDK 3.1.0 é carregado dinamicamente do jsDelivr quando aberto dentro do Owlbear; sem SDK, a ficha funciona em `localStorage` do navegador. O manifesto segue a estrutura documentada do Owlbear (manifest v1, popover como URL, tamanhos no nível da ação, paths relativos). A validação em Chromium headless não substitui uma conferência com o app/conta Owlbear real.

## Créditos e licença

Este protótipo é distribuído sob GPL-3.0; veja [NOTICE.md](NOTICE.md) e [licença GPL-3.0](https://www.gnu.org/licenses/gpl-3.0.txt). O sistema de referência está em [DrOgres/twdu](https://github.com/DrOgres/twdu). Extensão comunitária não oficial.
