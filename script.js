// Lista de itens do pedido. Começa vazia.
const carrinho = [];

// Pegando os elementos da página que vamos usar
const botoes = document.querySelectorAll('.item button');
const lista = document.getElementById('lista-carrinho');
const vazio = document.getElementById('carrinho-vazio');
const totalEl = document.getElementById('total');
const barra = document.getElementById('barra-carrinho');
const qtdEl = document.getElementById('qtd');
const totalBarra = document.getElementById('total-barra');

// Transforma 45 em "R$ 45,00"
function formatarPreco(valor) {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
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
    let total = 0;
    let quantidadeTotal = 0;

    carrinho.forEach(function (item, indice) {
        const subtotal = item.preco * item.quantidade;
        total += subtotal;
        quantidadeTotal += item.quantidade;

        const li = document.createElement('li');
        li.innerHTML = `
            <span>${item.quantidade}x ${item.nome}</span>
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

// Número da pizzaria: 55 (Brasil) + DDD + número, só dígitos
const TELEFONE_PIZZARIA = '5511999999999';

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
    let total = 0;

    carrinho.forEach(function (item) {
        const subtotal = item.preco * item.quantidade;
        total += subtotal;
        mensagem += `${item.quantidade}x ${item.nome} - ${formatarPreco(subtotal)}\n`;
    });

    mensagem += `\n*Total: ${formatarPreco(total)}*\n\n`;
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