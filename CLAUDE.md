# CLAUDE.md

## Sobre o projeto

Cardápio digital da **Pizzaria Forno da Vila** (fictícia, projeto de demonstração). O cliente escolhe os itens, monta o pedido e o envia formatado pelo WhatsApp.

Publicado no GitHub Pages: https://felipesande.github.io/cardapio-pizzaria/
Repositório: https://github.com/felipesande/cardapio-pizzaria (branch `main`)

## Estrutura

Site estático em HTML, CSS e JavaScript puro, sem frameworks, sem build e sem dependências. Para testar, basta abrir o `index.html` no navegador.

- `index.html`: estrutura fixa da página (cabeçalho com o selo `#status-funcionamento`, `#topo-fixo` com o menu de categorias e o `#aviso`, carrinho com subtotal, taxa e total, formulário do cliente com nome, entrega ou retirada, bairro e endereço em `#campos-entrega`, forma de pagamento, troco em `#campo-troco`, observações e `#aviso-envio`, rodapé com `#horario-rodape` e barra "Ver pedido"). Os itens do cardápio e os links do menu **não** ficam escritos aqui.
- `script.js`, nesta ordem:
  - **Configurações:** `TELEFONE_PIZZARIA`, o horário (`HORARIO_FUNCIONAMENTO`, `FUSO_HORARIO`, `NOME_DO_FUSO`), `MODO_DEMONSTRACAO`, os tamanhos das pizzas (`TAMANHOS` e `TAMANHO_PADRAO`), a regra de preço do meio a meio (`REGRA_PRECO_MEIO_A_MEIO`), os bairros e taxas de entrega (`BAIRROS_ENTREGA`) e a lista `cardapio`. É aqui que se muda o número, o horário, o modo demonstração, os tamanhos, a regra, os bairros e os itens.
  - **Pedido:** a lista `carrinho`, o mapa `itensPorId` e as funções de preço e tamanho (`formatarPreco()`, `tamanhosDoItem()`, `tamanhoInicial()`, `precoDoItem()`, `criarChave()`, `tamanhosMeioAMeio()`, `precoMeioAMeio()`, `ordenarSabores()`, `criarChaveMeioAMeio()`, `nomeNoPedido()`, `calcularSubtotal()`, `calcularTotalItens()`, `tipoDoPedido()`, `bairroEscolhido()`, `calcularTaxaEntrega()` e `calcularTotal()`). O total (itens + taxa de entrega) é calculado só em `calcularTotal()`, usada no carrinho, na barra "Ver pedido" e na mensagem do WhatsApp; não some os itens nem a taxa em outro lugar.
  - Montagem do cardápio e do menu de categorias (`escaparHtml()`, `criarId()`, `montarTamanhos()`, `montarCartaoMeioAMeio()` e `montarCardapio()`), o aviso (`mostrarAviso()`), a lógica do carrinho (`adicionarAoCarrinho()`, `adicionarItem()`, `adicionarMeioAMeio()`, `atualizarMeioAMeio()`, remover uma unidade, barra fixa), **Entrega ou retirada** (`montarBairros()`, `atualizarEntrega()`), **Forma de pagamento** (`atualizarPagamento()`, `lerTroco()`), **Página coerente ao carregar** (`sincronizarTela()`), o **Menu de categorias** (destaque da categoria visível), o **Envio do pedido** (mensagem enviada via `https://wa.me/`) e, por último, o **Horário de funcionamento** (`agoraNoFuso()`, `situacaoAgora()`, `textoDaSituacao()`, `envioBloqueado()`, `textoDoRodape()`, `atualizarFuncionamento()`).
- `style.css`: layout responsivo, pensado primeiro para celular.
- `imagens/`: fotos dos itens, em WebP de 600×400 px.
- `README.md`: descrição pública do projeto e créditos das fotos.

## Convenções

- Textos da interface, nomes de variáveis e funções e comentários em português.
- Preços formatados em reais com `toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })`.
- **Menu de categorias:** fica em `#topo-fixo`, que gruda no topo ao rolar (`position: sticky`). Tem um link por categoria, gerado por `montarCardapio()`; cada seção recebe um id a partir do nome, sempre com o prefixo `cat-` (`criarId()`, ex.: `#cat-pizzas-doces`), para não coincidir com ids fixos da página como `#carrinho`. A categoria visível recebe a classe `ativa`. No celular, se os links não couberem, o menu rola para o lado.
- **Títulos sob o menu:** o script mede a altura do menu em `--altura-menu`, e o CSS usa essa medida no `scroll-margin-top` das seções, para o título não ficar escondido ao clicar num link do menu ou em "Ver pedido".
- **Tamanhos e carrinho:** cada item recebe um id `item-...` (`criarId()`), guardado em `data-item` no cartão e em `itensPorId`. Um item do carrinho é identificado por `criarChave(idItem, tamanho)`, ex.: `item-calabresa|G`, **nunca pelo nome**: a mesma pizza em tamanhos diferentes vira linhas separadas ("1x Calabresa (P)", "2x Calabresa (G)"). `nomeNoPedido()` gera esse texto, usado no carrinho, no aviso e no WhatsApp. O preço sempre vem da lista `cardapio` (via `precoDoItem()`), não do HTML.
- **Botões de tamanho:** são `<input type="radio">` de verdade dentro de um `<fieldset>` com `<legend>` só para leitores de tela (classe `so-leitor-de-tela`); o círculo fica invisível (`opacity: 0`) por cima do botão visível. Isso dá suporte a leitores de tela e às setas do teclado de graça; não troque por `<div>` ou `<button>` sem refazer a acessibilidade. Altura mínima de 44px para o toque. O preço do cartão tem `aria-live` para o leitor de tela anunciar a troca.
- **Meio a meio:** a categoria com `meioAMeio: true` ganha, no topo, o cartão "Monte sua pizza meio a meio" (`montarCartaoMeioAMeio()`). Os sabores são só as pizzas com tamanhos **daquela** categoria, para salgadas e doces não se misturarem; os tamanhos oferecidos são os que todos esses sabores têm. São duas listas (`<select>` com rótulo "1º sabor" e "2º sabor"); o sabor escolhido numa fica desativado na outra. Enquanto faltar sabor, o preço mostra "—" (o leitor de tela ouve "Escolha os dois sabores para ver o preço"), e "Adicionar" mostra o aviso "Escolha os dois sabores" e leva o foco para a lista vazia. O preço segue `REGRA_PRECO_MEIO_A_MEIO`: `'maior'` (padrão, o sabor mais caro no tamanho) ou `'media'` (média, arredondada para centavos).
- **Meio a meio no carrinho:** os sabores são postos na ordem do cardápio (`ordenarSabores()`), então Calabresa/Portuguesa e Portuguesa/Calabresa no mesmo tamanho têm a mesma chave (`meio:item-calabresa+item-portuguesa|G`) e somam na mesma linha. Aparece como "Meio Calabresa / Meio Portuguesa (G)" no carrinho, no aviso e no WhatsApp.
- **Layout do cartão:** `.item` é uma grade (grid) com áreas `foto`, `texto`, `tamanhos`, `preco` e `botao`; as classes `com-foto`, `com-tamanhos` e `meio-a-meio` escolhem a arrumação (o meio a meio tem também a área `sabores`). Abaixo de 640px de largura, os tamanhos e a linha preço + botão vão para baixo do texto.
- **Entrega ou retirada:** o formulário tem dois botões de opção (`name="tipo-pedido"`, valores `entrega` e `retirada`), com o mesmo visual dos botões de tamanho; "Entrega" vem marcada. Na entrega, aparecem o bairro (lista criada a partir de `BAIRROS_ENTREGA`) e o endereço (rua, número e complemento), ambos obrigatórios. Na retirada, `#campos-entrega` fica escondido (`hidden`), não há taxa e esses campos não são exigidos. O carrinho mostra "Subtotal dos itens", a linha da taxa ("Taxa de entrega (Bairro)", "escolha o bairro" ou "Retirada: grátis") e o total; com o carrinho vazio, só o total. Mudar o tipo ou o bairro chama `atualizarCarrinho()`.
- **Validações do envio:** carrinho vazio tem aviso próprio; fora isso, tudo o que falta (nome, bairro, endereço) aparece numa mensagem só ("Para enviar o pedido, falta informar: ...") e o cursor vai para o primeiro campo vazio. A mensagem do WhatsApp traz subtotal, taxa (ou "Retirada: grátis"), total, tipo do pedido e, na entrega, bairro e endereço.
- **Forma de pagamento:** os valores do `<select id="pagamento">` são códigos (`pix`, `cartao`, `dinheiro`); a mensagem do WhatsApp usa o texto da opção. O texto do cartão vira "Cartão na entrega" ou "Cartão na retirada" conforme o tipo do pedido (`atualizarPagamento()`). Com "Dinheiro", aparece o campo opcional "Troco para quanto?": `lerTroco()` aceita "100", "100,50", "R$ 100" e "1.000,00"; se preenchido, precisa ser um valor maior que o total, e vai na mensagem como "Troco para: R$ ...". Com outra forma de pagamento, o troco é ignorado.
- **Horário de funcionamento:** o status usa o horário de `FUSO_HORARIO` (via `Intl.DateTimeFormat`), nunca o fuso do aparelho. O selo no cabeçalho mostra "Aberto agora · fecha às 23h" ou "Fechado · abre terça às 18h" ("hoje" se abrir no mesmo dia) e se atualiza a cada 30 segundos e ao voltar para a aba. Fora do horário, com `MODO_DEMONSTRACAO = false`, o botão de enviar fica desativado e `#aviso-envio` explica o motivo e quando abre (o clique também é conferido no envio); o cardápio e o carrinho continuam funcionando. Com `MODO_DEMONSTRACAO = true` (o padrão, porque o site é portfólio), nada é bloqueado e, fora do horário, aparece o aviso discreto "Projeto de demonstração: pedidos liberados fora do horário." O rodapé é gerado por `textoDoRodape()`, juntando dias seguidos com o mesmo horário e mostrando os abertos primeiro.
- **Testar o horário:** acrescente `?simular=AAAA-MM-DDTHH:MM` à URL (ex.: `index.html?simular=2026-12-22T19:30`). A página age como se fosse essa hora no `FUSO_HORARIO`, o relógio continua andando a partir dela e o selo ganha "(simulado)". É só para testes: não serve como bloqueio de verdade, porque tudo roda no navegador do cliente.
- **Página coerente ao carregar:** alguns navegadores lembram tamanhos, sabores, entrega/retirada, bairro e pagamento ao recarregar ou voltar à página. `sincronizarTela()` roda ao carregar e no evento `pageshow` e refaz preços dos cartões, o cartão meio a meio (opções desativadas e preço), os campos de entrega e de pagamento (texto do cartão e troco) e os totais. O selo de horário é atualizado à parte (`atualizarFuncionamento()`, também no `pageshow`). Ao criar um campo novo cujo estado muda a tela, inclua-o nessa função.
- **Aviso:** ao clicar em "Adicionar", `mostrarAviso()` exibe "Nome (G) no pedido ✓" (ou "Nome no pedido ✓" para itens sem tamanho) por 2 segundos. Há um único `#aviso`: cliques seguidos só trocam o texto e reiniciam a contagem. Ele fica dentro do `#topo-fixo`, posicionado logo abaixo do menu, então acompanha o menu e nunca fica coberto por ele nem pela barra "Ver pedido". Não o tire de dentro do `#topo-fixo`.

## Como mudar o cardápio

Edite só a lista `cardapio`, no início do `script.js`. Não escreva itens à mão no `index.html`.

- **Nova pizza (com tamanhos):** acrescente um objeto no `itens` da categoria certa, com `nome`, `descricao`, `precos` (um preço por tamanho, número em reais, sem "R$" e com ponto nos centavos, ex.: `47.5`) e, se tiver foto, `imagem`. As letras em `precos` precisam ser as mesmas do `nome` em `TAMANHOS`; um tamanho que ficar de fora não aparece nos botões daquela pizza:
  ```js
  { nome: 'Quatro Queijos', descricao: 'Mussarela, provolone, parmesão e gorgonzola', precos: { P: 43, M: 54, G: 67 }, imagem: 'imagens/quatro-queijos.webp' }
  ```
- **Novo item sem tamanho (bebidas etc.):** use `preco`, com um valor só, em vez de `precos`:
  ```js
  { nome: 'Água 500ml', descricao: 'Com ou sem gás', preco: 5 }
  ```
- **Meio a meio:** para liberar o meio a meio numa categoria, ponha `meioAMeio: true` nela (hoje só em "Pizzas salgadas"). Para mudar a regra de preço, troque `REGRA_PRECO_MEIO_A_MEIO` para `'maior'` ou `'media'`.
- **Horário de funcionamento:** edite `HORARIO_FUNCIONAMENTO` no topo do `script.js`, um item por dia, **de domingo a sábado, nesta ordem**: `{ dia: 'terça', abre: '18:00', fecha: '23:00' }` ou `{ dia: 'segunda', fechado: true }`. Se `fecha` for menor ou igual a `abre`, o horário passa da meia-noite (ex.: `fecha: '00:30'`). O nome em `dia` aparece no selo ("abre terça") e no rodapé. Para usar outro fuso, troque `FUSO_HORARIO` (nome IANA, ex.: `'America/Manaus'`) e `NOME_DO_FUSO`.
- **Bairros e taxas de entrega:** edite `BAIRROS_ENTREGA` no topo do `script.js` (`{ nome: 'Centro', taxa: 4 }`, taxa em reais, com ponto nos centavos). A lista do formulário segue a ordem dela.
- **Tamanhos:** para mudar letras, descrições ("4 fatias") ou a ordem, edite `TAMANHOS`; para mudar o tamanho que vem marcado, edite `TAMANHO_PADRAO`. Se trocar a letra de um tamanho, troque também a chave em `precos` de todas as pizzas.
- **Foto do item (opcional):** sem o campo `imagem`, o cartão aparece sem foto, no layout de antes. Com foto:
  - use só fotos com licença que permita uso comercial (Unsplash ou Pexels) e registre a origem na tabela "Créditos das fotos" do `README.md`;
  - salve em `imagens/`, em WebP, com 600×400 px (proporção 3:2) e, de preferência, menos de 80 KB. Fotos do Unsplash podem ser baixadas já assim, acrescentando `?w=600&h=400&fit=crop&fm=webp&q=60` ao endereço `https://images.unsplash.com/photo-...`;
  - o `<img>` é gerado com `alt` igual ao nome do item, `width="600" height="400"` (reserva o espaço, a página não "pula") e `loading="lazy"`. No cartão ela aparece com 120 px de largura no computador e 96 px no celular.
- **Nova categoria:** acrescente um objeto `{ categoria: 'Nome', itens: [ ... ] }` na lista. As categorias aparecem na página e no menu fixo na mesma ordem da lista; o link do menu é criado sozinho.
- Preço exibido, botão "Adicionar" e carrinho são gerados automaticamente: não há mais nada a alterar.
- Nomes, descrições e categorias podem ter qualquer caractere (aspas, `<`, `>`, `&`): a função `escaparHtml()` faz com que apareçam como foram escritos. Todo texto do cardápio inserido via HTML deve passar por ela.
- `montarCardapio()` precisa ser chamada antes de o script procurar os botões `.item .adicionar`; mantenha essa ordem.

## Regras para todas as tarefas

- Depois de terminar e testar cada mudança no navegador, faça commit e push para o GitHub sem precisar perguntar.
- **Nunca faça push de código que você não testou ou que esteja quebrado.**
- O código é revisado depois, direto no repositório público do GitHub. Se a revisão encontrar problemas, as correções entram num commit seguinte.
- Mensagens de commit em português, curtas e começando com verbo (ex.: "Adiciona pizza de quatro queijos").
- Ao terminar cada mudança, mostre o diff completo do que foi alterado.
- Ao terminar, informe o hash do commit e um resumo curto do que mudou, para repassar para a revisão.
