// ===== Configurações =====

// Número da pizzaria: 55 (Brasil) + DDD + número, só dígitos
const TELEFONE_PIZZARIA = '5511999999999';

// Cardápio: cada categoria vira uma seção, e cada item vira um cartão.
// Para mudar o cardápio, basta editar esta lista. O preço é um número em reais.
// "imagem" é opcional: caminho de uma foto WebP de 600x400 na pasta imagens.
const cardapio = [
    {
        categoria: 'Pizzas salgadas',
        itens: [
            { nome: 'Margherita', descricao: 'Molho de tomate, mussarela, tomate e manjericão fresco', preco: 45, imagem: 'imagens/margherita.webp' },
            { nome: 'Calabresa', descricao: 'Molho de tomate, mussarela, calabresa e cebola', preco: 48, imagem: 'imagens/calabresa.webp' },
            { nome: 'Portuguesa', descricao: 'Mussarela, presunto, ovo, cebola, ervilha e azeitona', preco: 52, imagem: 'imagens/portuguesa.webp' },
            { nome: 'Frango com Catupiry', descricao: 'Molho de tomate, mussarela, frango e catupiry', preco: 56, imagem: 'imagens/frango-com-catupiry.webp' }
        ]
    },
    {
        categoria: 'Pizzas doces',
        itens: [
            { nome: 'Chocolate com morango', descricao: 'Chocolate ao leite e morangos frescos', preco: 50, imagem: 'imagens/chocolate-com-morango.webp' }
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
const carrinho = [];

// Transforma 45 em "R$ 45,00"
function formatarPreco(valor) {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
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

// Transforma "Pizzas doces" em "cat-pizzas-doces", para usar como id da seção
// e no link do menu (#cat-pizzas-doces). Tira acentos e troca o resto por hífen.
// O prefixo "cat-" evita coincidir com ids que já existem na página
// (ex.: uma categoria "Carrinho" não pode virar "#carrinho").
function criarId(texto, usados) {
    let id = texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    id = `cat-${id}`;

    // Garante um id válido e diferente dos outros, mesmo com nomes repetidos
    if (id === 'cat-' || usados.includes(id)) {
        id = `cat-${usados.length + 1}`;
    }

    usados.push(id);
    return id;
}

// Monta as seções do cardápio e o menu de categorias a partir da lista
function montarCardapio() {
    let html = '';
    let links = '';
    const idsUsados = [];

    cardapio.forEach(function (secao) {
        const id = criarId(secao.categoria, idsUsados);

        links += `<a href="#${id}">${escaparHtml(secao.categoria)}</a>`;
        html += `<section id="${id}" class="categoria"><h2>${escaparHtml(secao.categoria)}</h2>`;

        secao.itens.forEach(function (item) {
            // Foto opcional. width/height reservam o espaço antes de a foto
            // carregar (a página não "pula"); loading="lazy" só baixa a foto
            // quando ela estiver perto de aparecer na tela.
            let foto = '';

            if (item.imagem) {
                foto = `<img src="${escaparHtml(item.imagem)}" alt="${escaparHtml(item.nome)}" width="600" height="400" loading="lazy" decoding="async">`;
            }

            html += `
                <article class="item">
                    ${foto}
                    <div>
                        <h3>${escaparHtml(item.nome)}</h3>
                        <p>${escaparHtml(item.descricao)}</p>
                    </div>
                    <span class="preco">${formatarPreco(item.preco)}</span>
                    <button data-nome="${escaparHtml(item.nome)}" data-preco="${item.preco}">Adicionar</button>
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
const botoes = document.querySelectorAll('.item button');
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

// O que acontece ao clicar em cada botão "Adicionar"
botoes.forEach(function (botao) {
    botao.addEventListener('click', function () {
        const nome = botao.dataset.nome;
        const preco = Number(botao.dataset.preco);

        // Se o item já está no carrinho, só aumenta a quantidade
        const existente = carrinho.find(function (item) {
            return item.nome === nome;
        });

        if (existente) {
            existente.quantidade++;
        } else {
            carrinho.push({ nome: nome, preco: preco, quantidade: 1 });
        }

        atualizarCarrinho();
        mostrarAviso(`${nome} no pedido ✓`);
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
            <span>${item.quantidade}x ${escaparHtml(item.nome)}</span>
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
        mensagem += `${item.quantidade}x ${item.nome} - ${formatarPreco(calcularSubtotal(item))}\n`;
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