# Cardápio Digital — Pizzaria Forno da Vila

Cardápio online para pizzaria: o cliente escolhe as pizzas, monta o pedido e o envia já formatado pelo WhatsApp do estabelecimento. Feito com HTML, CSS e JavaScript puro, sem frameworks, sem build e sem dependências.

🔗 **Acesse:** https://felipesande.github.io/cardapio-pizzaria/

> A pizzaria e o número de WhatsApp são fictícios: este é um projeto de demonstração para portfólio.

<p align="center">
  <img src="capturas/computador.png" alt="Cardápio no computador: cabeçalho com o selo 'Aberto agora', menu de categorias e o cartão de pizza meio a meio" width="620">
  &nbsp;
  <img src="capturas/celular.jpg" alt="Cardápio no celular: mesmo conteúdo em uma coluna, com a barra 'Ver pedido' no rodapé da tela" width="210">
</p>

## Funcionalidades

**Cardápio**
- Gerado a partir de uma lista de dados no `script.js`: categorias, itens, descrições, preços e fotos não ficam escritos à mão no HTML.
- Menu de categorias fixo no topo, que destaca a categoria visível e, no celular, rola para o lado.
- Fotos otimizadas (WebP, 600×400, carregamento sob demanda), sem a página "pular" enquanto elas carregam.

**Pizzas**
- Tamanhos P, M e G (com número de fatias), e o preço do cartão muda na hora.
- Pizza meio a meio: dois sabores diferentes da mesma categoria (salgadas e doces não se misturam). O preço segue uma regra configurável: o sabor mais caro (padrão) ou a média dos dois.
- No carrinho, "Calabresa/Portuguesa" e "Portuguesa/Calabresa" do mesmo tamanho somam na mesma linha.

**Pedido**
- Carrinho com quantidades, remoção item a item, botão "Limpar pedido" (com confirmação) e aviso discreto a cada item adicionado.
- Entrega com taxa por bairro, ou retirada no local sem taxa. O carrinho mostra subtotal, taxa e total.
- Forma de pagamento: Pix, cartão ("na entrega" ou "na retirada", conforme o pedido) ou dinheiro, com campo opcional de troco, validado contra o total.
- Validações com mensagens claras, listando tudo o que falta de uma vez e levando o cursor ao primeiro campo vazio.
- Mensagem do WhatsApp completa: itens, subtotal, taxa, total, tipo do pedido, endereço, pagamento, troco e observações.
- Barra "Ver pedido" sempre à mão no cardápio, escondida quando o carrinho já está na tela para não cobrir o formulário.

**Horário de funcionamento**
- Horário por dia da semana, com dias fechados e horários que passam da meia-noite, sempre no horário de Brasília (e não no fuso do aparelho do cliente).
- Selo "Aberto agora · fecha às 23h" ou "Fechado · abre terça às 18h", que se atualiza sozinho. O texto de horário do rodapé sai da mesma configuração.
- Fora do horário, o envio é bloqueado com uma explicação; o cliente ainda pode ver o cardápio e montar o pedido.
- **Modo demonstração** (ligado neste site): o status aparece normalmente, mas o envio não é bloqueado, com um aviso discreto. Assim quem visita o portfólio pode testar a qualquer hora.

**Pedido salvo**
- Carrinho e dados do cliente ficam salvos no navegador (localStorage): nada se perde ao fechar ou recarregar a página.
- Só a identificação dos itens é salva. Nomes e preços são recalculados do cardápio atual, e itens que saíram do cardápio são descartados.
- Sem localStorage (navegação anônima) ou com dados corrompidos, o site funciona normalmente, só sem salvar. A chave salva tem versão (`cardapio-pizzaria-v1`), para mudanças futuras não quebrarem dados antigos.
- Depois do envio, o carrinho é esvaziado e os dados do cliente ficam para o próximo pedido.

**Acessibilidade e qualidade**
- Botões de tamanho e de entrega/retirada são botões de opção (radio) de verdade, com outra aparência: funcionam com leitor de tela e com as setas do teclado.
- Áreas de toque de pelo menos 44 px, contornos de foco visíveis para quem navega pelo teclado, rótulos em todos os campos e anúncios para leitores de tela (preço que muda, item adicionado).
- Layout responsivo, pensado primeiro para o celular.
- Todo texto do cardápio é escapado antes de entrar na página (aspas, `<`, `>` e `&` aparecem como foram escritos).
- A página fica coerente quando o navegador restaura escolhas ao recarregar ou voltar a ela.

## Como adaptar para outra pizzaria

Tudo se configura no topo do `script.js`, na seção **Configurações**. Não é preciso mexer na lógica:

| O quê | Onde |
|---|---|
| Número do WhatsApp | `TELEFONE_PIZZARIA` (55 + DDD + número, só dígitos) |
| Itens, preços, categorias e fotos | lista `cardapio` (pizzas usam `precos` por tamanho; bebidas usam `preco`) |
| Tamanhos e o tamanho que vem marcado | `TAMANHOS` e `TAMANHO_PADRAO` |
| Meio a meio | `meioAMeio: true` na categoria e regra de preço em `REGRA_PRECO_MEIO_A_MEIO` (`'maior'` ou `'media'`) |
| Bairros e taxas de entrega | `BAIRROS_ENTREGA` |
| Horário de funcionamento e fuso | `HORARIO_FUNCIONAMENTO`, `FUSO_HORARIO` e `NOME_DO_FUSO` |
| Bloquear ou não pedidos fora do horário | `MODO_DEMONSTRACAO` (`false` para uma pizzaria real) |

Depois, troque o nome e o slogan no cabeçalho do `index.html`, as fotos da pasta `imagens/` e, se quiser, as cores no `style.css`.

## Como rodar e testar

Não há instalação: basta abrir o `index.html` no navegador.

Para testar o horário de funcionamento a qualquer hora, acrescente `?simular=AAAA-MM-DDTHH:MM` ao endereço. Exemplo: [`?simular=2026-12-21T19:30`](https://felipesande.github.io/cardapio-pizzaria/?simular=2026-12-21T19:30) mostra a pizzaria fechada numa segunda-feira.

## Estrutura

- `index.html`: estrutura fixa da página (cabeçalho, carrinho, formulário e rodapé).
- `script.js`: configurações, cardápio e toda a lógica (pedido, entrega, pagamento, horário e pedido salvo).
- `style.css`: layout responsivo.
- `imagens/`: fotos dos itens e a imagem de prévia do link (`previa-compartilhamento.jpg`, 1200×630).
- `favicon.svg`, `favicon-32.png` e `apple-touch-icon.png`: ícone de pizza da aba e da tela inicial.
- `capturas/`: as imagens deste README.

## Créditos das fotos
As fotos dos itens são ilustrativas e vêm do [Unsplash](https://unsplash.com). Elas são usadas sob a [Licença Unsplash](https://unsplash.com/license), que permite uso gratuito, inclusive comercial, sem exigir atribuição; os créditos abaixo são uma cortesia aos fotógrafos. As imagens foram recortadas para 600×400 px e convertidas para WebP. Ficam na pasta `imagens/`.

| Item | Arquivo | Foto | Fotógrafo |
|---|---|---|---|
| Margherita | `margherita.webp` | [Unsplash](https://unsplash.com/photos/zTxiTnTag78) | amirali mirhashemian |
| Calabresa | `calabresa.webp` | [Unsplash](https://unsplash.com/photos/xIqVfW8XUt4) | David Foodphototasty |
| Portuguesa | `portuguesa.webp` | [Unsplash](https://unsplash.com/photos/NzHRSLhc6Cs) | Masimo Grabar |
| Frango com Catupiry | `frango-com-catupiry.webp` | [Unsplash](https://unsplash.com/photos/MqT0asuoIcU) | Chad Montano |
| Chocolate com morango | `chocolate-com-morango.webp` | [Unsplash](https://unsplash.com/photos/I_9FkvP3b6s) | Adam Bartoszewicz |
| Refrigerante 2L | `refrigerante-2l.webp` | [Unsplash](https://unsplash.com/photos/i597Mg_WSPw) | Qasim Malick |
| Suco Jarra | `suco-jarra.webp` | [Unsplash](https://unsplash.com/photos/2bqWnhje4Nk) | Michael Navarro |
