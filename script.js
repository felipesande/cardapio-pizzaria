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

// Cardápio: cada categoria vira uma seção, e cada item vira um cartão.
// Para mudar o cardápio, basta editar esta lista. Preços são números em reais.
// - Item com tamanhos (pizzas): use "precos", com um preço por tamanho.
// - Item sem tamanho (bebidas): use "preco", com um preço só.
// "imagem" é opcional: caminho de uma foto WebP de 600x400 na pasta imagens.
const cardapio = [
    {
        categoria: 'Pizzas salgadas',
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

// Como o item aparece no carrinho, no aviso e no WhatsApp: "Calabresa (G)"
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

// Soma de todos os itens do carrinho. Usada na tela e na mensagem do WhatsApp.
function calcularTotal() {
    let total = 0;

    carrinho.forEach(function (item) {
        total += calcularSubtotal(item);
    });

    return total;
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

// Botões P / M / G do cartão. São botões de opção (radio) de verdade, só com
// outra aparência: leitores de tela anunciam "P 4 fatias, 1 de 3", e as setas
// do teclado trocam o tamanho.
function montarTamanhos(item, idItem) {
    const inicial = tamanhoInicial(item);
    let opcoes = '';

    tamanhosDoItem(item).forEach(function (tamanho) {
        const marcado = tamanho.nome === inicial ? ' checked' : '';

        opcoes += `
            <label>
                <input type="radio" name="tamanho-${idItem}" value="${escaparHtml(tamanho.nome)}"${marcado}>
                <span><strong>${escaparHtml(tamanho.nome)}</strong> <small>${escaparHtml(tamanho.descricao)}</small></span>
            </label>`;
    });

    return `
        <fieldset class="tamanhos">
            <legend class="so-leitor-de-tela">Tamanho: ${escaparHtml(item.nome)}</legend>
            <div class="opcoes-tamanho">${opcoes}</div>
        </fieldset>`;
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

        secao.itens.forEach(function (item) {
            const idItem = criarId(item.nome, idsItens, 'item-');
            itensPorId[idItem] = item;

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
                tamanhos = montarTamanhos(item, idItem);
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

// Ao trocar o tamanho de uma pizza, atualiza o preço mostrado no cartão
document.querySelectorAll('.item.com-tamanhos').forEach(function (cartao) {
    cartao.addEventListener('change', function (evento) {
        const item = itensPorId[cartao.dataset.item];
        cartao.querySelector('.preco').textContent = formatarPreco(precoDoItem(item, evento.target.value));
    });
});

// O que acontece ao clicar em cada botão "Adicionar"
botoes.forEach(function (botao) {
    botao.addEventListener('click', function () {
        const cartao = botao.closest('.item');
        const idItem = cartao.dataset.item;
        const item = itensPorId[idItem];

        // Tamanho marcado no cartão (null para itens sem tamanho)
        const marcado = cartao.querySelector('.tamanhos input:checked');
        const tamanho = marcado ? marcado.value : null;
        const chave = criarChave(idItem, tamanho);

        // Se o mesmo item, no mesmo tamanho, já está no carrinho, só aumenta
        // a quantidade. Tamanhos diferentes viram linhas separadas.
        let itemDoCarrinho = carrinho.find(function (existente) {
            return existente.chave === chave;
        });

        if (itemDoCarrinho) {
            itemDoCarrinho.quantidade++;
        } else {
            itemDoCarrinho = {
                chave: chave,
                nome: item.nome,
                tamanho: tamanho,
                preco: precoDoItem(item, tamanho),
                quantidade: 1
            };
            carrinho.push(itemDoCarrinho);
        }

        atualizarCarrinho();
        mostrarAviso(`${nomeNoPedido(itemDoCarrinho)} no pedido ✓`);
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

    totalEl.textContent = formatarPreco(total);
    totalBarra.textContent = formatarPreco(total);
    qtdEl.textContent = quantidadeTotal;

    // Mostra ou esconde a mensagem de vazio e a barra
    if (carrinho.length === 0) {
        vazio.style.display = 'block';
        barra.style.display = 'none';
    } else {
        vazio.style.display = 'none';
        barra.style.display = 'block';
    }
}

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
    const nomeCliente = document.getElementById('nome-cliente').value.trim();
    const endereco = document.getElementById('endereco').value.trim();
    const pagamento = document.getElementById('pagamento').value;
    const observacoes = document.getElementById('observacoes').value.trim();

    // Validações: não deixa enviar pedido incompleto
    if (carrinho.length === 0) {
        alert('Adicione pelo menos um item ao pedido.');
        return;
    }

    if (nomeCliente === '' || endereco === '') {
        alert('Preencha seu nome e endereço.');
        return;
    }

    // Monta o texto da mensagem
    let mensagem = '*Novo pedido - Pizzaria Forno da Vila*\n\n';

    carrinho.forEach(function (item) {
        mensagem += `${item.quantidade}x ${nomeNoPedido(item)} - ${formatarPreco(calcularSubtotal(item))}\n`;
    });

    mensagem += `\n*Total: ${formatarPreco(calcularTotal())}*\n\n`;
    mensagem += `Nome: ${nomeCliente}\n`;
    mensagem += `Endereço: ${endereco}\n`;
    mensagem += `Pagamento: ${pagamento}`;

    if (observacoes !== '') {
        mensagem += `\nObservações: ${observacoes}`;
    }

    // Abre o WhatsApp com a mensagem pronta
    const link = `https://wa.me/${TELEFONE_PIZZARIA}?text=${encodeURIComponent(mensagem)}`;
    window.open(link, '_blank');
});