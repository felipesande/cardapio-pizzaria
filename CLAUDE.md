# CLAUDE.md

## Sobre o projeto

Cardápio digital da **Pizzaria Forno da Vila** (fictícia, projeto de demonstração). O cliente escolhe os itens, monta o pedido e o envia formatado pelo WhatsApp.

Publicado no GitHub Pages: https://felipesande.github.io/cardapio-pizzaria/
Repositório: https://github.com/felipesande/cardapio-pizzaria (branch `main`)

## Estrutura

Site estático em HTML, CSS e JavaScript puro, sem frameworks, sem build e sem dependências. Para testar, basta abrir o `index.html` no navegador.

- `index.html`: cardápio por categorias (pizzas salgadas, doces e bebidas), carrinho e formulário do cliente (nome, endereço, forma de pagamento, observações). Cada item é um `<article class="item">` com um botão que guarda o nome e o preço em `data-nome` e `data-preco`.
- `script.js`: lógica do carrinho (adicionar, remover uma unidade, total, barra fixa "Ver pedido") e montagem da mensagem enviada via `https://wa.me/`. O número da pizzaria fica na constante `TELEFONE_PIZZARIA`.
- `style.css`: layout responsivo, pensado primeiro para celular.
- `README.md`: descrição pública do projeto.

## Convenções

- Textos da interface, nomes de variáveis e funções e comentários em português.
- Preços formatados em reais com `toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })`.
- Para adicionar um item ao cardápio, basta criar um novo `<article class="item">` no `index.html`; o script pega os botões automaticamente.

## Regras para todas as tarefas

- **Nunca faça commit nem push sem eu pedir.**
- Mensagens de commit em português, curtas e começando com verbo (ex.: "Adiciona pizza de quatro queijos").
- Ao terminar cada mudança, mostre o diff completo do que foi alterado.
