# CLAUDE.md

## Sobre o projeto

Cardápio digital da **Pizzaria Forno da Vila** (fictícia, projeto de demonstração). O cliente escolhe os itens, monta o pedido e o envia formatado pelo WhatsApp.

Publicado no GitHub Pages: https://felipesande.github.io/cardapio-pizzaria/
Repositório: https://github.com/felipesande/cardapio-pizzaria (branch `main`)

## Estrutura

Site estático em HTML, CSS e JavaScript puro, sem frameworks, sem build e sem dependências. Para testar, basta abrir o `index.html` no navegador.

- `index.html`: estrutura fixa da página (cabeçalho, carrinho, formulário do cliente com nome, endereço, forma de pagamento e observações, rodapé, barra "Ver pedido" e o `#aviso` de item adicionado). Os itens do cardápio **não** ficam escritos aqui.
- `script.js`, nesta ordem:
  - **Configurações:** a constante `TELEFONE_PIZZARIA` e a lista `cardapio`. É aqui que se muda o número e os itens.
  - **Pedido:** a lista `carrinho` e as funções `formatarPreco()`, `calcularSubtotal()` e `calcularTotal()`. O total é calculado só em `calcularTotal()`, usada tanto no carrinho quanto na mensagem do WhatsApp; não some os itens em outro lugar.
  - Montagem do cardápio (`escaparHtml()` e `montarCardapio()`), o aviso (`mostrarAviso()`), a lógica do carrinho (adicionar, remover uma unidade, barra fixa) e a montagem da mensagem enviada via `https://wa.me/`.
- `style.css`: layout responsivo, pensado primeiro para celular.
- `README.md`: descrição pública do projeto.

## Convenções

- Textos da interface, nomes de variáveis e funções e comentários em português.
- Preços formatados em reais com `toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })`.
- Ao clicar em "Adicionar", `mostrarAviso()` exibe "Nome no pedido ✓" no topo da tela por 2 segundos. Há um único `#aviso`: cliques seguidos só trocam o texto e reiniciam a contagem. Ele fica no topo para não ser coberto pela barra "Ver pedido", que fica embaixo.

## Como mudar o cardápio

Edite só a lista `cardapio`, no início do `script.js`. Não escreva itens à mão no `index.html`.

- **Novo item:** acrescente um objeto no `itens` da categoria certa, com `nome`, `descricao` e `preco` (número em reais, sem "R$" e com ponto nos centavos, ex.: `47.5`):
  ```js
  { nome: 'Quatro Queijos', descricao: 'Mussarela, provolone, parmesão e gorgonzola', preco: 54 }
  ```
- **Nova categoria:** acrescente um objeto `{ categoria: 'Nome', itens: [ ... ] }` na lista. As categorias aparecem na página na mesma ordem da lista.
- Preço exibido, botão "Adicionar" e carrinho são gerados automaticamente: não há mais nada a alterar.
- Nomes, descrições e categorias podem ter qualquer caractere (aspas, `<`, `>`, `&`): a função `escaparHtml()` faz com que apareçam como foram escritos. Todo texto do cardápio inserido via HTML deve passar por ela.
- `montarCardapio()` precisa ser chamada antes de o script procurar os botões `.item button`; mantenha essa ordem.

## Regras para todas as tarefas

- Depois de terminar e testar cada mudança no navegador, faça commit e push para o GitHub sem precisar perguntar.
- **Nunca faça push de código que você não testou ou que esteja quebrado.**
- O código é revisado depois, direto no repositório público do GitHub. Se a revisão encontrar problemas, as correções entram num commit seguinte.
- Mensagens de commit em português, curtas e começando com verbo (ex.: "Adiciona pizza de quatro queijos").
- Ao terminar cada mudança, mostre o diff completo do que foi alterado.
- Ao terminar, informe o hash do commit e um resumo curto do que mudou, para repassar para a revisão.
