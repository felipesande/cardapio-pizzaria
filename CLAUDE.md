# CLAUDE.md

## Sobre o projeto

Cardápio digital da **Pizzaria Forno da Vila** (fictícia, projeto de demonstração). O cliente escolhe os itens, monta o pedido e o envia formatado pelo WhatsApp.

Publicado no GitHub Pages: https://felipesande.github.io/cardapio-pizzaria/
Repositório: https://github.com/felipesande/cardapio-pizzaria (branch `main`)

## Estrutura

Site estático em HTML, CSS e JavaScript puro, sem frameworks, sem build e sem dependências. Para testar, basta abrir o `index.html` no navegador.

- `index.html`: estrutura fixa da página (cabeçalho, carrinho, formulário do cliente com nome, endereço, forma de pagamento e observações, rodapé e barra "Ver pedido"). Os itens do cardápio **não** ficam escritos aqui.
- `script.js`: lista `cardapio` com as categorias e os itens; a função `montarCardapio()` gera as seções do cardápio a partir dela e as insere antes do `#carrinho`. Também tem a lógica do carrinho (adicionar, remover uma unidade, total, barra fixa) e a montagem da mensagem enviada via `https://wa.me/`. O número da pizzaria fica na constante `TELEFONE_PIZZARIA`.
- `style.css`: layout responsivo, pensado primeiro para celular.
- `README.md`: descrição pública do projeto.

## Convenções

- Textos da interface, nomes de variáveis e funções e comentários em português.
- Preços formatados em reais com `toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })`.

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
