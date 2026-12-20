// ===== Configurações =====

// Número da pizzaria: 55 (Brasil) + DDD + número, só dígitos
const TELEFONE_PIZZARIA = '5511999999999';

// Tamanhos das pizzas, na ordem em que aparecem nos botões.
// "nome" é a letra mostrada no botão, no carrinho e no WhatsApp;
// "descricao" é o texto curto que aparece embaixo da letra.
const TAMANHOS = [
    { nome: 'P', descricao: '4 fatias' },
    { nome: 'M', descricao: '6 fatias' },
    { nome: 'G', descricao: '8 fatias' }
];

// Tamanho que já vem selecionado no cartão
const TAMANHO_PADRAO = 'M';

// Preço da pizza meio a meio, no tamanho escolhido:
// 'maior' = cobra o sabor mais caro (o mais comum em pizzarias)
// 'media' = cobra a média dos dois sabores
const REGRA_PRECO_MEIO_A_MEIO = 'maior';

// Bairros atendidos e a taxa de entrega de cada um (número em reais).
// Para mudar, basta editar esta lista; a lista de bairros do formulário é
// criada a partir dela, na mesma ordem.
const BAIRROS_ENTREGA = [
    { nome: 'Centro', taxa: 4 },
    { nome: 'Vila Esperança', taxa: 5 },
    { nome: 'Jardim das Flores', taxa: 6.5 },
    { nome: 'Parque do Lago', taxa: 8 },
    { nome: 'Alto da Serra', taxa: 10 },
    { nome: 'Recanto Verde', taxa: 12 }
];

// Cardápio: cada categoria vira uma seção, e cada item vira um cartão.
// Para mudar o cardápio, basta editar esta lista. Preços são números em reais.
// - Item com tamanhos (pizzas): use "precos", com um preço por tamanho.
// - Item sem tamanho (bebidas): use "preco", com um preço só.
// "imagem" é opcional: caminho de uma foto WebP de 600x400 na pasta imagens.
// "meioAMeio: true" na categoria cria, no topo dela, o cartão "Monte sua pizza
// meio a meio", com os sabores daquela categoria (assim salgadas e doces não
// se misturam).
const cardapio = [
    {
        categoria: 'Pizzas salgadas',
        meioAMeio: true,
        itens: [
            { nome: 'Margherita', descricao: 'Molho de tomate, mussarela, tomate e manjericão fresco', precos: { P: 36, M: 45, G: 56 }, imagem: 'imagens/margherita.webp' },
            { nome: 'Calabresa', descricao: 'Molho de tomate, mussarela, calabresa e cebola', precos: { P: 38, M: 48, G: 60 }, imagem: 'imagens/calabresa.webp' },
            { nome: 'Portuguesa', descricao: 'Mussarela, presunto, ovo, cebola, ervilha e azeitona', precos: { P: 42, M: 52, G: 65 }, imagem: 'imagens/portuguesa.webp' },
            { nome: 'Frango com Catupiry', descricao: 'Molho de tomate, mussarela, frango e catupiry', precos: { P: 45, M: 56, G: 70 }, imagem: 'imagens/frango-com-catupiry.webp' }
        ]
    },
    {
        categoria: 'Pizzas doces',
        itens: [
            { nome: 'Chocolate com morango', descricao: 'Chocolate ao leite e morangos frescos', precos: { P: 40, M: 50, G: 62 }, imagem: 'imagens/chocolate-com-morango.webp' }
        ]
    },
    {
        categoria: 'Bebidas',
        itens: [
            { nome: 'Refrigerante 2L', descricao: 'Coca-Cola, Guaraná ou Fanta', preco: 14, imagem: 'imagens/refrigerante-2l.webp' },
            { nome: 'Suco Jarra', descricao: 'Manga, Morango ou Laranja', preco: 18, imagem: 'imagens/suco-jarra.webp' }
        ]
    }
];

// ===== Pedido =====

// Lista de itens do pedido. Começa vazia.
// Cada item: { chave, nome, tamanho, preco, quantidade }. "tamanho" é null
// para itens sem tamanho. "chave" identifica o item + tamanho (ver criarChave).
const carrinho = [];

// Itens do cardápio pelo id criado em montarCardapio(), ex.: itensPorId['item-calabresa']
const itensPorId = {};

// Transforma 45 em "R$ 45,00"
function formatarPreco(valor) {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Tamanhos que o item oferece: os de TAMANHOS que têm preço em "precos".
// Lista vazia = item sem tamanho (ex.: bebidas).
function tamanhosDoItem(item) {
    if (!item.precos) {
        return [];
    }

    return TAMANHOS.filter(function (tamanho) {
        return item.precos[tamanho.nome] !== undefined;
    });
}

// Tamanho que já vem marcado no cartão: o TAMANHO_PADRAO, se o item tiver;
// senão, o primeiro. null para itens sem tamanho.
function tamanhoInicial(item) {
    const tamanhos = tamanhosDoItem(item);

    if (tamanhos.length === 0) {
        return null;
    }

    const padrao = tamanhos.find(function (tamanho) {
        return tamanho.nome === TAMANHO_PADRAO;
    });

    return (padrao || tamanhos[0]).nome;
}

// Preço do item no tamanho escolhido, ou o preço único se não tiver tamanho
function precoDoItem(item, tamanho) {
    return tamanho ? item.precos[tamanho] : item.preco;
}

// Identifica um item do carrinho pela combinação item + tamanho,
// ex.: "item-calabresa|G". Itens sem tamanho ficam "item-suco-jarra|".
function criarChave(idItem, tamanho) {
    return `${idItem}|${tamanho || ''}`;
}

// Tamanhos que o meio a meio oferece: os que TODOS os sabores possíveis têm,
// para qualquer combinação de sabores ter preço
function tamanhosMeioAMeio(idsSabores) {
    return TAMANHOS.filter(function (tamanho) {
        return idsSabores.every(function (idItem) {
            return itensPorId[idItem].precos[tamanho.nome] !== undefined;
        });
    });
}

// Preço da pizza meio a meio no tamanho escolhido, conforme REGRA_PRECO_MEIO_A_MEIO
function precoMeioAMeio(idSabor1, idSabor2, tamanho) {
    const preco1 = itensPorId[idSabor1].precos[tamanho];
    const preco2 = itensPorId[idSabor2].precos[tamanho];

    if (REGRA_PRECO_MEIO_A_MEIO === 'media') {
        // Arredonda para centavos (ex.: média de 45 e 48 = 46,50)
        return Math.round((preco1 + preco2) / 2 * 100) / 100;
    }

    return Math.max(preco1, preco2);
}

// Coloca os dois sabores na ordem em que aparecem no cardápio. Assim
// Calabresa/Portuguesa e Portuguesa/Calabresa viram a mesma pizza.
function ordenarSabores(idSabor1, idSabor2) {
    const ordem = Object.keys(itensPorId);

    return [idSabor1, idSabor2].sort(function (a, b) {
        return ordem.indexOf(a) - ordem.indexOf(b);
    });
}

// Identifica uma pizza meio a meio no carrinho, com os sabores já ordenados,
// ex.: "meio:item-calabresa+item-portuguesa|G"
function criarChaveMeioAMeio(idsOrdenados, tamanho) {
    return `meio:${idsOrdenados[0]}+${idsOrdenados[1]}|${tamanho}`;
}

// Como o item aparece no carrinho, no aviso e no WhatsApp: "Calabresa (G)"
// ou "Meio Calabresa / Meio Portuguesa (G)"
function nomeNoPedido(itemDoCarrinho) {
    if (itemDoCarrinho.tamanho) {
        return `${itemDoCarrinho.nome} (${itemDoCarrinho.tamanho})`;
    }

    return itemDoCarrinho.nome;
}

// Preço de um item do carrinho vezes a quantidade
function calcularSubtotal(item) {
    return item.preco * item.quantidade;
}

// Soma de todos os itens do carrinho, sem a taxa de entrega
function calcularTotalItens() {
    let total = 0;

    carrinho.forEach(function (item) {
        total += calcularSubtotal(item);
    });

    return total;
}

// "entrega" ou "retirada", conforme a escolha no formulário (null se nenhuma)
function tipoDoPedido() {
    const marcado = document.querySelector('input[name="tipo-pedido"]:checked');
    return marcado ? marcado.value : null;
}

// Bairro escolhido no formulário (um item de BAIRROS_ENTREGA) ou null
function bairroEscolhido() {
    const nome = document.getElementById('bairro').value;

    return BAIRROS_ENTREGA.find(function (bairro) {
        return bairro.nome === nome;
    }) || null;
}

// Taxa de entrega: a do bairro escolhido, só para entrega. Retirada, carrinho
// vazio ou bairro ainda não escolhido = 0.
function calcularTaxaEntrega() {
    const bairro = bairroEscolhido();

    if (carrinho.length === 0 || tipoDoPedido() !== 'entrega' || !bairro) {
        return 0;
    }

    return bairro.taxa;
}

// Total do pedido: itens + taxa de entrega. Único lugar onde o total é
// calculado; usado no carrinho, na barra "Ver pedido" e no WhatsApp.
function calcularTotal() {
    return calcularTotalItens() + calcularTaxaEntrega();
}

// Troca os caracteres que têm significado em HTML (& < > " ') pelos seus
// códigos, para que qualquer texto apareça na tela exatamente como foi escrito
function escaparHtml(texto) {
    return String(texto)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Transforma um nome em id, com um prefixo na frente. Tira acentos e troca o
// resto por hífen: ("Pizzas doces", "cat-") vira "cat-pizzas-doces".
// Categorias usam "cat-" (id da seção e link do menu, ex.: #cat-pizzas-doces),
// para não coincidir com ids que já existem na página (uma categoria
// "Carrinho" não pode virar "#carrinho"). Itens usam "item-".
function criarId(texto, usados, prefixo) {
    let id = texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    id = `${prefixo}${id}`;

    // Garante um id válido e diferente dos outros, mesmo com nomes repetidos
    if (id === prefixo || usados.includes(id)) {
        id = `${prefixo}${usados.length + 1}`;
    }

    usados.push(id);
    return id;
}

// Botões P / M / G de um cartão. São botões de opção (radio) de verdade, só
// com outra aparência: leitores de tela anunciam "P 4 fatias, 1 de 3", e as
// setas do teclado trocam o tamanho. "nomeDoGrupo" precisa ser único na página;
// "legenda" é o que o leitor de tela fala antes das opções.
function montarTamanhos(tamanhos, inicial, nomeDoGrupo, legenda) {
    let opcoes = '';

    tamanhos.forEach(function (tamanho) {
        const marcado = tamanho.nome === inicial ? ' checked' : '';

        opcoes += `
            <label>
                <input type="radio" name="${nomeDoGrupo}" value="${escaparHtml(tamanho.nome)}"${marcado}>
                <span><strong>${escaparHtml(tamanho.nome)}</strong> <small>${escaparHtml(tamanho.descricao)}</small></span>
            </label>`;
    });

    return `
        <fieldset class="tamanhos">
            <legend class="so-leitor-de-tela">${escaparHtml(legenda)}</legend>
            <div class="opcoes-tamanho">${opcoes}</div>
        </fieldset>`;
}

// O que aparece no lugar do preço do meio a meio enquanto faltam sabores.
// O traço é só visual; o leitor de tela ouve a frase.
const SEM_PRECO_MEIO_A_MEIO = '<span aria-hidden="true">—</span><span class="so-leitor-de-tela">Escolha os dois sabores para ver o preço</span>';

// Cartão "Monte sua pizza meio a meio" de uma categoria. Os sabores são as
// pizzas da categoria que têm tamanhos. Devolve '' se não houver ao menos 2.
function montarCartaoMeioAMeio(idCategoria, idsDaCategoria) {
    const sabores = idsDaCategoria.filter(function (idItem) {
        return tamanhosDoItem(itensPorId[idItem]).length > 0;
    });
    const tamanhos = tamanhosMeioAMeio(sabores);

    if (sabores.length < 2 || tamanhos.length === 0) {
        return '';
    }

    const idCartao = `meio-${idCategoria}`;

    const padrao = tamanhos.find(function (tamanho) {
        return tamanho.nome === TAMANHO_PADRAO;
    });
    const inicial = (padrao || tamanhos[0]).nome;

    let opcoes = '<option value="">Escolha um sabor</option>';
    sabores.forEach(function (idItem) {
        opcoes += `<option value="${idItem}">${escaparHtml(itensPorId[idItem].nome)}</option>`;
    });

    const regra = REGRA_PRECO_MEIO_A_MEIO === 'media'
        ? 'o preço é a média dos dois sabores'
        : 'vale o preço do sabor mais caro';

    return `
        <article class="item meio-a-meio" data-meio="${idCartao}">
            <div class="item-texto">
                <h3>Monte sua pizza meio a meio</h3>
                <p>Escolha o tamanho e dois sabores diferentes; ${regra}.</p>
            </div>
            ${montarTamanhos(tamanhos, inicial, `tamanho-${idCartao}`, 'Tamanho da pizza meio a meio')}
            <fieldset class="sabores">
                <legend class="so-leitor-de-tela">Sabores da pizza meio a meio</legend>
                <div class="opcoes-sabor">
                    <label>1º sabor <select class="sabor">${opcoes}</select></label>
                    <label>2º sabor <select class="sabor">${opcoes}</select></label>
                </div>
            </fieldset>
            <span class="preco" aria-live="polite">${SEM_PRECO_MEIO_A_MEIO}</span>
            <button type="button" class="adicionar">Adicionar</button>
        </article>`;
}

// Monta as seções do cardápio e o menu de categorias a partir da lista
function montarCardapio() {
    let html = '';
    let links = '';
    const idsUsados = [];
    const idsItens = [];

    cardapio.forEach(function (secao) {
        const id = criarId(secao.categoria, idsUsados, 'cat-');

        links += `<a href="#${id}">${escaparHtml(secao.categoria)}</a>`;
        html += `<section id="${id}" class="categoria"><h2>${escaparHtml(secao.categoria)}</h2>`;

        // Primeiro cria os ids dos itens (o cartão meio a meio precisa deles)
        const idsDaCategoria = secao.itens.map(function (item) {
            const idItem = criarId(item.nome, idsItens, 'item-');
            itensPorId[idItem] = item;
            return idItem;
        });

        if (secao.meioAMeio) {
            html += montarCartaoMeioAMeio(id, idsDaCategoria);
        }

        secao.itens.forEach(function (item, indice) {
            const idItem = idsDaCategoria[indice];

            // As classes com-foto e com-tamanhos escolhem o layout do cartão no CSS
            let classes = 'item';
            let foto = '';
            let tamanhos = '';
            let anunciarPreco = '';

            // Foto opcional. width/height reservam o espaço antes de a foto
            // carregar (a página não "pula"); loading="lazy" só baixa a foto
            // quando ela estiver perto de aparecer na tela.
            if (item.imagem) {
                classes += ' com-foto';
                foto = `<img src="${escaparHtml(item.imagem)}" alt="${escaparHtml(item.nome)}" width="600" height="400" loading="lazy" decoding="async">`;
            }

            // Pizzas: botões de tamanho. aria-live faz o leitor de tela
            // anunciar o preço novo quando o tamanho muda.
            if (tamanhosDoItem(item).length > 0) {
                classes += ' com-tamanhos';
                tamanhos = montarTamanhos(tamanhosDoItem(item), tamanhoInicial(item), `tamanho-${idItem}`, `Tamanho: ${item.nome}`);
                anunciarPreco = ' aria-live="polite"';
            }

            html += `
                <article class="${classes}" data-item="${idItem}">
                    ${foto}
                    <div class="item-texto">
                        <h3>${escaparHtml(item.nome)}</h3>
                        <p>${escaparHtml(item.descricao)}</p>
                    </div>
                    ${tamanhos}
                    <span class="preco"${anunciarPreco}>${formatarPreco(precoDoItem(item, tamanhoInicial(item)))}</span>
                    <button type="button" class="adicionar">Adicionar</button>
                </article>`;
        });

        html += '</section>';
    });

    document.getElementById('carrinho').insertAdjacentHTML('beforebegin', html);
    document.getElementById('menu-categorias').innerHTML = links;
}

// Precisa vir antes de procurar os botões "Adicionar", que são criados aqui
montarCardapio();

// Pegando os elementos da página que vamos usar
const botoes = document.querySelectorAll('.item .adicionar');
const lista = document.getElementById('lista-carrinho');
const vazio = document.getElementById('carrinho-vazio');
const totalEl = document.getElementById('total');
const resumoEl = document.getElementById('resumo-valores');
const subtotalItensEl = document.getElementById('subtotal-itens');
const rotuloTaxaEl = document.getElementById('rotulo-taxa');
const taxaEl = document.getElementById('taxa-entrega');
const barra = document.getElementById('barra-carrinho');
const qtdEl = document.getElementById('qtd');
const totalBarra = document.getElementById('total-barra');
const aviso = document.getElementById('aviso');

// Guarda o temporizador do aviso, para reiniciar a contagem a cada clique
let temporizadorAviso = null;

// Mostra o aviso por 2 segundos. Se já estiver na tela, só troca o texto
// e recomeça a contagem, em vez de criar outro aviso.
function mostrarAviso(texto) {
    aviso.textContent = texto;
    aviso.classList.add('visivel');

    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(function () {
        aviso.classList.remove('visivel');
    }, 2000);
}

// Mostra no cartão o preço do tamanho marcado
function atualizarPrecoDoCartao(cartao) {
    const item = itensPorId[cartao.dataset.item];
    cartao.querySelector('.preco').textContent = formatarPreco(precoDoItem(item, tamanhoMarcado(cartao)));
}

// Ao trocar o tamanho de uma pizza, atualiza o preço mostrado no cartão
document.querySelectorAll('.item.com-tamanhos').forEach(function (cartao) {
    cartao.addEventListener('change', function () {
        atualizarPrecoDoCartao(cartao);
    });
});

// Tamanho marcado num cartão (null para itens sem tamanho)
function tamanhoMarcado(cartao) {
    const marcado = cartao.querySelector('.tamanhos input:checked');
    return marcado ? marcado.value : null;
}

// Cartão meio a meio: a cada troca de tamanho ou sabor, impede o mesmo sabor
// nas duas listas e atualiza o preço
function atualizarMeioAMeio(cartao) {
    const listas = cartao.querySelectorAll('.sabor');

    // Garantia extra: se as duas listas tiverem o mesmo sabor (ex.: restaurado
    // pelo navegador), esvazia a segunda
    if (listas[0].value !== '' && listas[0].value === listas[1].value) {
        listas[1].value = '';
    }

    listas.forEach(function (lista, indice) {
        const escolhidoNaOutra = listas[1 - indice].value;

        lista.querySelectorAll('option').forEach(function (opcao) {
            opcao.disabled = opcao.value !== '' && opcao.value === escolhidoNaOutra;
        });
    });

    const preco = cartao.querySelector('.preco');

    if (listas[0].value && listas[1].value) {
        preco.textContent = formatarPreco(precoMeioAMeio(listas[0].value, listas[1].value, tamanhoMarcado(cartao)));
    } else {
        preco.innerHTML = SEM_PRECO_MEIO_A_MEIO;
    }
}

document.querySelectorAll('.item.meio-a-meio').forEach(function (cartao) {
    cartao.addEventListener('change', function () {
        atualizarMeioAMeio(cartao);
    });
});

// Põe um item no carrinho. Se já existe um com a mesma chave, só aumenta a
// quantidade. Devolve o item do carrinho.
function adicionarAoCarrinho(chave, nome, tamanho, preco) {
    let itemDoCarrinho = carrinho.find(function (existente) {
        return existente.chave === chave;
    });

    if (itemDoCarrinho) {
        itemDoCarrinho.quantidade++;
    } else {
        itemDoCarrinho = { chave: chave, nome: nome, tamanho: tamanho, preco: preco, quantidade: 1 };
        carrinho.push(itemDoCarrinho);
    }

    return itemDoCarrinho;
}

// "Adicionar" de um item comum: a mesma pizza em tamanhos diferentes vira
// linhas separadas no carrinho
function adicionarItem(cartao) {
    const idItem = cartao.dataset.item;
    const item = itensPorId[idItem];
    const tamanho = tamanhoMarcado(cartao);

    return adicionarAoCarrinho(criarChave(idItem, tamanho), item.nome, tamanho, precoDoItem(item, tamanho));
}

// "Adicionar" do meio a meio. Devolve null (e avisa) se faltar sabor.
function adicionarMeioAMeio(cartao) {
    const listas = cartao.querySelectorAll('.sabor');
    const vazia = Array.from(listas).find(function (lista) {
        return lista.value === '';
    });

    if (vazia) {
        mostrarAviso('Escolha os dois sabores');
        vazia.focus();
        return null;
    }

    const tamanho = tamanhoMarcado(cartao);
    const sabores = ordenarSabores(listas[0].value, listas[1].value);
    const nome = `Meio ${itensPorId[sabores[0]].nome} / Meio ${itensPorId[sabores[1]].nome}`;

    return adicionarAoCarrinho(criarChaveMeioAMeio(sabores, tamanho), nome, tamanho, precoMeioAMeio(sabores[0], sabores[1], tamanho));
}

// O que acontece ao clicar em cada botão "Adicionar"
botoes.forEach(function (botao) {
    botao.addEventListener('click', function () {
        const cartao = botao.closest('.item');
        const itemDoCarrinho = cartao.classList.contains('meio-a-meio')
            ? adicionarMeioAMeio(cartao)
            : adicionarItem(cartao);

        if (itemDoCarrinho) {
            atualizarCarrinho();
            mostrarAviso(`${nomeNoPedido(itemDoCarrinho)} no pedido ✓`);
        }
    });
});

// Tira uma unidade do item. Se chegar a zero, remove da lista.
function removerItem(indice) {
    carrinho[indice].quantidade--;

    if (carrinho[indice].quantidade === 0) {
        carrinho.splice(indice, 1);
    }

    atualizarCarrinho();
}

// Redesenha o carrinho na tela com base na lista
function atualizarCarrinho() {
    lista.innerHTML = '';
    const total = calcularTotal();
    const tipo = tipoDoPedido();
    const bairro = bairroEscolhido();
    let quantidadeTotal = 0;

    carrinho.forEach(function (item, indice) {
        const subtotal = calcularSubtotal(item);
        quantidadeTotal += item.quantidade;

        const li = document.createElement('li');
        li.innerHTML = `
            <span>${item.quantidade}x ${escaparHtml(nomeNoPedido(item))}</span>
            <span>${formatarPreco(subtotal)}</span>
        `;

        const botaoRemover = document.createElement('button');
        botaoRemover.textContent = '−';
        botaoRemover.className = 'remover';
        botaoRemover.addEventListener('click', function () {
            removerItem(indice);
        });

        li.appendChild(botaoRemover);
        lista.appendChild(li);
    });

    // Linha da taxa: depende de entrega/retirada e do bairro
    subtotalItensEl.textContent = formatarPreco(calcularTotalItens());

    if (tipo === 'retirada') {
        rotuloTaxaEl.textContent = 'Retirada';
        taxaEl.textContent = 'grátis';
    } else if (tipo === 'entrega' && bairro) {
        rotuloTaxaEl.textContent = `Taxa de entrega (${bairro.nome})`;
        taxaEl.textContent = formatarPreco(calcularTaxaEntrega());
    } else if (tipo === 'entrega') {
        rotuloTaxaEl.textContent = 'Taxa de entrega';
        taxaEl.textContent = 'escolha o bairro';
    } else {
        rotuloTaxaEl.textContent = 'Taxa de entrega';
        taxaEl.textContent = 'escolha entrega ou retirada';
    }

    totalEl.textContent = formatarPreco(total);
    totalBarra.textContent = formatarPreco(total);
    qtdEl.textContent = quantidadeTotal;

    // Mostra ou esconde a mensagem de vazio, o resumo (subtotal e taxa) e a barra
    if (carrinho.length === 0) {
        vazio.style.display = 'block';
        resumoEl.hidden = true;
        barra.style.display = 'none';
    } else {
        vazio.style.display = 'none';
        resumoEl.hidden = false;
        barra.style.display = 'block';
    }
}

// ===== Entrega ou retirada =====

const campoBairro = document.getElementById('bairro');
const camposEntrega = document.getElementById('campos-entrega');

// Cria as opções da lista de bairros a partir de BAIRROS_ENTREGA
function montarBairros() {
    let opcoes = '<option value="">Escolha seu bairro</option>';

    BAIRROS_ENTREGA.forEach(function (bairro) {
        opcoes += `<option value="${escaparHtml(bairro.nome)}">${escaparHtml(bairro.nome)} (taxa ${formatarPreco(bairro.taxa)})</option>`;
    });

    campoBairro.innerHTML = opcoes;
}

// Mostra bairro e endereço só na entrega, e atualiza taxa e total
function atualizarEntrega() {
    camposEntrega.hidden = tipoDoPedido() !== 'entrega';
    atualizarCarrinho();
}

montarBairros();

document.querySelectorAll('input[name="tipo-pedido"]').forEach(function (opcao) {
    opcao.addEventListener('change', atualizarEntrega);
});
campoBairro.addEventListener('change', atualizarCarrinho);

// ===== Página coerente ao carregar =====

// Alguns navegadores lembram tamanhos, sabores, entrega/retirada e bairro ao
// recarregar a página ou voltar a ela. Esta função faz preços, opções
// desativadas, campos de entrega e totais refletirem o que está marcado.
function sincronizarTela() {
    document.querySelectorAll('.item.com-tamanhos').forEach(atualizarPrecoDoCartao);
    document.querySelectorAll('.item.meio-a-meio').forEach(atualizarMeioAMeio);
    atualizarEntrega();
}

sincronizarTela();

// "pageshow" acontece depois que o navegador restaura os campos, tanto ao
// carregar quanto ao voltar para a página pelo histórico
window.addEventListener('pageshow', sincronizarTela);

// ===== Menu de categorias =====

const topoFixo = document.getElementById('topo-fixo');
const menuCategorias = document.getElementById('menu-categorias');
const linksMenu = menuCategorias.querySelectorAll('a');
const secoesCategoria = document.querySelectorAll('section.categoria');
const secaoCarrinho = document.getElementById('carrinho');

// Id da categoria destacada no menu agora (null = nenhuma)
let categoriaAtiva = null;

// Mede a altura do menu fixo e passa para o CSS (--altura-menu), para que
// o título da seção não fique escondido atrás do menu ao pular para ela
function medirMenu() {
    document.documentElement.style.setProperty('--altura-menu', `${topoFixo.offsetHeight}px`);
}

// No celular o menu pode ser mais largo que a tela: rola ele para o lado
// até o link aparecer inteiro (sem mexer na rolagem da página)
function mostrarLinkNoMenu(link) {
    const menu = menuCategorias.getBoundingClientRect();
    const posicao = link.getBoundingClientRect();

    if (posicao.left < menu.left) {
        menuCategorias.scrollLeft -= menu.left - posicao.left + 20;
    } else if (posicao.right > menu.right) {
        menuCategorias.scrollLeft += posicao.right - menu.right + 20;
    }
}

// A categoria visível é a última cujo topo já chegou logo abaixo do menu.
// Quando a tela chega ao carrinho, nenhuma categoria fica destacada.
function atualizarCategoriaAtiva() {
    const linha = topoFixo.getBoundingClientRect().bottom + 40;
    let novaAtiva = null;

    secoesCategoria.forEach(function (secao) {
        if (secao.getBoundingClientRect().top <= linha) {
            novaAtiva = secao.id;
        }
    });

    if (secaoCarrinho.getBoundingClientRect().top <= linha) {
        novaAtiva = null;
    }

    // Só mexe no menu quando a categoria muda
    if (novaAtiva === categoriaAtiva) {
        return;
    }

    categoriaAtiva = novaAtiva;

    linksMenu.forEach(function (link) {
        if (link.getAttribute('href') === `#${categoriaAtiva}`) {
            link.classList.add('ativa');
            link.setAttribute('aria-current', 'true');
            mostrarLinkNoMenu(link);
        } else {
            link.classList.remove('ativa');
            link.removeAttribute('aria-current');
        }
    });
}

// Ao rolar, atualiza o destaque no máximo uma vez por quadro da tela
let atualizacaoAgendada = false;

window.addEventListener('scroll', function () {
    if (atualizacaoAgendada) {
        return;
    }

    atualizacaoAgendada = true;
    requestAnimationFrame(function () {
        atualizacaoAgendada = false;
        atualizarCategoriaAtiva();
    });
}, { passive: true });

// Se a tela mudar de tamanho (ex.: girar o celular), mede o menu de novo
window.addEventListener('resize', function () {
    medirMenu();
    atualizarCategoriaAtiva();
});

medirMenu();
atualizarCategoriaAtiva();

// ===== Envio do pedido =====

const botaoEnviar = document.getElementById('enviar-pedido');

botaoEnviar.addEventListener('click', function () {
    const campoNome = document.getElementById('nome-cliente');
    const campoEndereco = document.getElementById('endereco');
    const nomeCliente = campoNome.value.trim();
    const endereco = campoEndereco.value.trim();
    const tipo = tipoDoPedido();
    const bairro = bairroEscolhido();
    const pagamento = document.getElementById('pagamento').value;
    const observacoes = document.getElementById('observacoes').value.trim();

    // Validações: não deixa enviar pedido incompleto
    if (carrinho.length === 0) {
        alert('Adicione pelo menos um item ao pedido.');
        return;
    }

    // Junta tudo o que falta numa mensagem só e leva o cursor ao primeiro campo
    const faltando = [];
    let primeiroCampo = null;

    function faltar(texto, campo) {
        faltando.push(texto);
        primeiroCampo = primeiroCampo || campo;
    }

    if (nomeCliente === '') {
        faltar('seu nome', campoNome);
    }

    if (tipo === null) {
        faltar('se é para entrega ou retirada no local', document.querySelector('input[name="tipo-pedido"]'));
    } else if (tipo === 'entrega') {
        if (!bairro) {
            faltar('o bairro de entrega', campoBairro);
        }
        if (endereco === '') {
            faltar('o endereço de entrega (rua e número)', campoEndereco);
        }
    }

    if (faltando.length > 0) {
        alert('Para enviar o pedido, falta informar:\n- ' + faltando.join('\n- '));
        primeiroCampo.focus();
        return;
    }

    // Monta o texto da mensagem
    let mensagem = '*Novo pedido - Pizzaria Forno da Vila*\n\n';

    carrinho.forEach(function (item) {
        mensagem += `${item.quantidade}x ${nomeNoPedido(item)} - ${formatarPreco(calcularSubtotal(item))}\n`;
    });

    mensagem += `\nSubtotal: ${formatarPreco(calcularTotalItens())}\n`;

    if (tipo === 'entrega') {
        mensagem += `Taxa de entrega (${bairro.nome}): ${formatarPreco(calcularTaxaEntrega())}\n`;
    } else {
        mensagem += 'Retirada: grátis\n';
    }

    mensagem += `*Total: ${formatarPreco(calcularTotal())}*\n\n`;
    mensagem += `*Tipo: ${tipo === 'entrega' ? 'Entrega' : 'Retirada no local'}*\n`;
    mensagem += `Nome: ${nomeCliente}\n`;

    if (tipo === 'entrega') {
        mensagem += `Bairro: ${bairro.nome}\n`;
        mensagem += `Endereço: ${endereco}\n`;
    }

    mensagem += `Pagamento: ${pagamento}`;

    if (observacoes !== '') {
        mensagem += `\nObservações: ${observacoes}`;
    }

    // Abre o WhatsApp com a mensagem pronta
    const link = `https://wa.me/${TELEFONE_PIZZARIA}?text=${encodeURIComponent(mensagem)}`;
    window.open(link, '_blank');
});