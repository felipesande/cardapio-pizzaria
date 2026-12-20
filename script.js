// ===== Configurações =====

// Número da pizzaria: 55 (Brasil) + DDD + número, só dígitos
const TELEFONE_PIZZARIA = '5511999999999';

// Cardápio: cada categoria vira uma seção, e cada item vira um cartão.
// Para mudar o cardápio, basta editar esta lista. O preço é um número em reais.
const cardapio = [
    {
        categoria: 'Pizzas salgadas',
        itens: [
            { nome: 'Margherita', descricao: 'Molho de tomate, mussarela, tomate e manjericão fresco', preco: 45 },
            { nome: 'Calabresa', descricao: 'Molho de tomate, mussarela, calabresa e cebola', preco: 48 },
            { nome: 'Portuguesa', descricao: 'Mussarela, presunto, ovo, cebola, ervilha e azeitona', preco: 52 },
            { nome: 'Frango com Catupiry', descricao: 'Molho de tomate, mussarela, frango e catupiry', preco: 56 }
        ]
    },
    {
        categoria: 'Pizzas doces',
        itens: [
            { nome: 'Chocolate com morango', descricao: 'Chocolate ao leite e morangos frescos', preco: 50 }
        ]
    },
    {
        categoria: 'Bebidas',
        itens: [
            { nome: 'Refrigerante 2L', descricao: 'Coca-Cola, Guaraná ou Fanta', preco: 14 },
            { nome: 'Suco Jarra', descricao: 'Manga, Morango ou Laranja', preco: 18 }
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

// Monta as seções do cardápio a partir da lista e coloca antes do carrinho
function montarCardapio() {
    let html = '';

    cardapio.forEach(function (secao) {
        html += `<section><h2>${escaparHtml(secao.categoria)}</h2>`;

        secao.itens.forEach(function (item) {
            html += `
                <article class="item">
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