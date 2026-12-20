// ===== Configurações =====

// Número da pizzaria: 55 (Brasil) + DDD + número, só dígitos
const TELEFONE_PIZZARIA = '5511999999999';

// Horário de funcionamento, um item por dia, de domingo a sábado (nesta ordem).
// - Dia aberto: "abre" e "fecha" no formato 'HH:MM'. Se "fecha" for menor ou
//   igual a "abre", o horário passa da meia-noite (ex.: abre '18:00', fecha
//   '00:30' = fecha 0h30 do dia seguinte).
// - Dia fechado: fechado: true.
const HORARIO_FUNCIONAMENTO = [
    { dia: 'domingo', abre: '18:00', fecha: '23:00' },
    { dia: 'segunda', fechado: true },
    { dia: 'terça', abre: '18:00', fecha: '23:00' },
    { dia: 'quarta', abre: '18:00', fecha: '23:00' },
    { dia: 'quinta', abre: '18:00', fecha: '23:00' },
    { dia: 'sexta', abre: '18:00', fecha: '23:00' },
    { dia: 'sábado', abre: '18:00', fecha: '23:00' }
];

// Fuso usado para saber se está aberto (não depende do fuso do aparelho do
// cliente) e o nome dele mostrado no rodapé
const FUSO_HORARIO = 'America/Sao_Paulo';
const NOME_DO_FUSO = 'horário de Brasília';

// true = projeto de demonstração: o status aparece normalmente, mas o envio
// pelo WhatsApp não é bloqueado fora do horário (com um aviso discreto).
// false = fora do horário o botão de enviar fica desativado.
const MODO_DEMONSTRACAO = true;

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

// Cartões meio a meio pelo id, com os sabores e tamanhos que cada um aceita,
// ex.: cartoesMeioAMeio['meio-cat-pizzas-salgadas'] = { sabores: [...], tamanhos: ['P', 'M', 'G'] }
const cartoesMeioAMeio = {};

// true se o id é de um item do cardápio atual (hasOwnProperty evita que ids
// como "constructor", vindos de dados salvos corrompidos, pareçam itens)
function existeItem(idItem) {
    return typeof idItem === 'string' && Object.prototype.hasOwnProperty.call(itensPorId, idItem);
}

// Linha do carrinho de um item comum, calculada a partir do cardápio atual
// (nome e preço sempre atualizados). Devolve null se o item não existe mais
// ou não tem esse tamanho.
function montarItemComum(idItem, tamanho) {
    if (!existeItem(idItem)) {
        return null;
    }

    const item = itensPorId[idItem];
    const tamanhos = tamanhosDoItem(item).map(function (opcao) {
        return opcao.nome;
    });
    const valido = tamanhos.length > 0 ? tamanhos.indexOf(tamanho) !== -1 : tamanho === null;

    if (!valido) {
        return null;
    }

    return {
        chave: criarChave(idItem, tamanho),
        tipo: 'item',
        ids: [idItem],
        nome: item.nome,
        tamanho: tamanho,
        preco: precoDoItem(item, tamanho)
    };
}

// Linha do carrinho de uma pizza meio a meio, calculada a partir do cardápio
// atual. Os dois sabores precisam ser diferentes, estar no mesmo cartão meio a
// meio e ter o tamanho; senão devolve null.
function montarItemMeioAMeio(idSabor1, idSabor2, tamanho) {
    const cartao = Object.keys(cartoesMeioAMeio).map(function (id) {
        return cartoesMeioAMeio[id];
    }).find(function (opcoes) {
        return opcoes.sabores.indexOf(idSabor1) !== -1 && opcoes.sabores.indexOf(idSabor2) !== -1;
    });

    if (idSabor1 === idSabor2 || !cartao || cartao.tamanhos.indexOf(tamanho) === -1) {
        return null;
    }

    const sabores = ordenarSabores(idSabor1, idSabor2);

    return {
        chave: criarChaveMeioAMeio(sabores, tamanho),
        tipo: 'meio',
        ids: sabores,
        nome: `Meio ${itensPorId[sabores[0]].nome} / Meio ${itensPorId[sabores[1]].nome}`,
        tamanho: tamanho,
        preco: precoMeioAMeio(sabores[0], sabores[1], tamanho)
    };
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
    cartoesMeioAMeio[idCartao] = {
        sabores: sabores,
        tamanhos: tamanhos.map(function (tamanho) {
            return tamanho.nome;
        })
    };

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
const botaoLimpar = document.getElementById('limpar-pedido');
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

// Põe no carrinho uma linha feita por montarItemComum() ou
// montarItemMeioAMeio(). Se já existe uma com a mesma chave, só soma a
// quantidade (1, se não for informada). Devolve o item do carrinho.
function adicionarAoCarrinho(linha, quantidade) {
    const somar = quantidade || 1;
    let itemDoCarrinho = carrinho.find(function (existente) {
        return existente.chave === linha.chave;
    });

    if (itemDoCarrinho) {
        itemDoCarrinho.quantidade += somar;
    } else {
        itemDoCarrinho = Object.assign({ quantidade: somar }, linha);
        carrinho.push(itemDoCarrinho);
    }

    return itemDoCarrinho;
}

// "Adicionar" de um item comum: a mesma pizza em tamanhos diferentes vira
// linhas separadas no carrinho
function adicionarItem(cartao) {
    return adicionarAoCarrinho(montarItemComum(cartao.dataset.item, tamanhoMarcado(cartao)));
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

    return adicionarAoCarrinho(montarItemMeioAMeio(listas[0].value, listas[1].value, tamanhoMarcado(cartao)));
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
        botaoLimpar.hidden = true;
        barra.style.display = 'none';
    } else {
        vazio.style.display = 'none';
        resumoEl.hidden = false;
        botaoLimpar.hidden = false;
        barra.style.display = 'block';
    }

    salvarPedido();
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

// Mostra bairro e endereço só na entrega, e atualiza taxa, total e o texto
// da opção de cartão
function atualizarEntrega() {
    camposEntrega.hidden = tipoDoPedido() !== 'entrega';
    atualizarPagamento();
    atualizarCarrinho();
}

// ===== Forma de pagamento =====

const campoPagamento = document.getElementById('pagamento');
const campoTroco = document.getElementById('campo-troco');
const inputTroco = document.getElementById('troco');

// "Cartão na entrega" ou "Cartão na retirada", conforme o tipo do pedido, e o
// campo "Troco para quanto?" só quando o pagamento é em dinheiro
function atualizarPagamento() {
    const opcaoCartao = campoPagamento.querySelector('option[value="cartao"]');
    opcaoCartao.textContent = tipoDoPedido() === 'retirada' ? 'Cartão na retirada' : 'Cartão na entrega';

    campoTroco.hidden = campoPagamento.value !== 'dinheiro';
}

// Lê o valor do troco como número. Aceita "100", "100,50", "R$ 100" e
// "1.000,00". Devolve null se o campo estiver vazio e NaN se não for um valor.
function lerTroco() {
    let texto = inputTroco.value.replace(/R\$/i, '').replace(/\s/g, '');

    if (texto === '') {
        return null;
    }

    if (texto.includes(',')) {
        texto = texto.replace(/\./g, '').replace(',', '.');
    } else if (/^\d{1,3}(\.\d{3})+$/.test(texto)) {
        texto = texto.replace(/\./g, '');
    }

    return /^\d+(\.\d{1,2})?$/.test(texto) ? Number(texto) : NaN;
}

campoPagamento.addEventListener('change', atualizarPagamento);

montarBairros();

document.querySelectorAll('input[name="tipo-pedido"]').forEach(function (opcao) {
    opcao.addEventListener('change', atualizarEntrega);
});
campoBairro.addEventListener('change', atualizarCarrinho);

// ===== Pedido salvo =====

// O carrinho e os dados do cliente ficam guardados no localStorage, para não
// se perderem ao fechar ou recarregar a página. O "-v1" é a versão do formato:
// se um dia o formato mudar, troque para "-v2" e os dados antigos serão
// simplesmente ignorados, sem quebrar nada.
const CHAVE_ARMAZENAMENTO = 'cardapio-pizzaria-v1';
const QUANTIDADE_MAXIMA_SALVA = 99;

const campoNome = document.getElementById('nome-cliente');
const campoEndereco = document.getElementById('endereco');
const campoObservacoes = document.getElementById('observacoes');

// Só salva depois de restaurar o que já estava guardado (senão o carrinho
// ainda vazio apagaria o pedido salvo)
let podeSalvar = false;

// Formato salvo: só a identificação e a quantidade de cada item. Nome e preço
// são recalculados do cardápio ao carregar.
// { carrinho: [{ tipo: 'item', ids: ['item-calabresa'], tamanho: 'G', quantidade: 2 },
//              { tipo: 'meio', ids: ['item-calabresa', 'item-portuguesa'], tamanho: 'G', quantidade: 1 }],
//   cliente: { nome, tipo, bairro, endereco, pagamento, observacoes } }
function salvarPedido() {
    if (!podeSalvar) {
        return;
    }

    const dados = {
        carrinho: carrinho.map(function (item) {
            return { tipo: item.tipo, ids: item.ids, tamanho: item.tamanho, quantidade: item.quantidade };
        }),
        cliente: {
            nome: campoNome.value,
            tipo: tipoDoPedido(),
            bairro: campoBairro.value,
            endereco: campoEndereco.value,
            pagamento: campoPagamento.value,
            observacoes: campoObservacoes.value
        }
    };

    // Sem localStorage (ex.: navegação anônima em alguns navegadores) ou sem
    // espaço: o site segue funcionando, só não salva
    try {
        localStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(dados));
    } catch (erro) {
        // nada a fazer
    }
}

// Lê o que está salvo. Devolve null se não houver nada, se o localStorage
// não estiver disponível ou se os dados estiverem corrompidos.
function lerPedidoSalvo() {
    try {
        const dados = JSON.parse(localStorage.getItem(CHAVE_ARMAZENAMENTO));
        return dados && typeof dados === 'object' ? dados : null;
    } catch (erro) {
        return null;
    }
}

// Põe um valor salvo num campo de texto, só se for texto mesmo
function restaurarTexto(campo, valor) {
    if (typeof valor === 'string') {
        campo.value = valor;
    }
}

// Escolhe uma opção de uma lista, só se ela existir (ex.: um bairro que saiu
// de BAIRROS_ENTREGA é ignorado)
function restaurarOpcao(lista, valor) {
    const existe = Array.from(lista.options).some(function (opcao) {
        return opcao.value === valor;
    });

    if (typeof valor === 'string' && existe) {
        lista.value = valor;
    }
}

// Refaz o carrinho e o formulário a partir do que estava salvo. Cada item é
// recalculado do cardápio atual; o que não existe mais (ou veio estragado) é
// descartado em silêncio.
function restaurarPedido() {
    const dados = lerPedidoSalvo();

    if (dados && Array.isArray(dados.carrinho)) {
        dados.carrinho.forEach(function (salvo) {
            if (!salvo || !Array.isArray(salvo.ids)) {
                return;
            }

            const quantidade = salvo.quantidade;
            if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > QUANTIDADE_MAXIMA_SALVA) {
                return;
            }

            const tamanho = typeof salvo.tamanho === 'string' ? salvo.tamanho : null;
            let linha = null;

            if (salvo.tipo === 'item' && salvo.ids.length === 1) {
                linha = montarItemComum(salvo.ids[0], tamanho);
            } else if (salvo.tipo === 'meio' && salvo.ids.length === 2) {
                linha = montarItemMeioAMeio(salvo.ids[0], salvo.ids[1], tamanho);
            }

            if (linha) {
                adicionarAoCarrinho(linha, quantidade);
            }
        });
    }

    const cliente = dados && dados.cliente;

    if (cliente && typeof cliente === 'object') {
        restaurarTexto(campoNome, cliente.nome);
        restaurarTexto(campoEndereco, cliente.endereco);
        restaurarTexto(campoObservacoes, cliente.observacoes);
        restaurarOpcao(campoBairro, cliente.bairro);
        restaurarOpcao(campoPagamento, cliente.pagamento);

        const tipo = document.querySelector(`input[name="tipo-pedido"][value="${cliente.tipo === 'retirada' ? 'retirada' : 'entrega'}"]`);
        if (cliente.tipo === 'entrega' || cliente.tipo === 'retirada') {
            tipo.checked = true;
        }
    }

    podeSalvar = true;
}

// Esvazia o carrinho (e o troco, que vale só para um pedido). Os dados do
// cliente continuam salvos.
function esvaziarCarrinho() {
    carrinho.length = 0;
    inputTroco.value = '';
    atualizarCarrinho();
}

botaoLimpar.addEventListener('click', function () {
    if (confirm('Limpar o pedido? Todos os itens do carrinho serão removidos. Seu nome, endereço e demais dados continuam preenchidos.')) {
        esvaziarCarrinho();
        mostrarAviso('Pedido limpo');
        // O botão some; o foco vai para o título do carrinho
        document.getElementById('titulo-carrinho').focus();
    }
});

// Salva a cada alteração no formulário do cliente
document.getElementById('dados-cliente').addEventListener('input', salvarPedido);
document.getElementById('dados-cliente').addEventListener('change', salvarPedido);

restaurarPedido();

// ===== Página coerente ao carregar =====

// Alguns navegadores lembram tamanhos, sabores, entrega/retirada, bairro e
// pagamento ao recarregar a página ou voltar a ela. Esta função faz preços,
// opções desativadas, campos de entrega e pagamento e totais refletirem o que
// está marcado.
function sincronizarTela() {
    document.querySelectorAll('.item.com-tamanhos').forEach(atualizarPrecoDoCartao);
    document.querySelectorAll('.item.meio-a-meio').forEach(atualizarMeioAMeio);
    atualizarEntrega();
}

sincronizarTela();

// "pageshow" acontece depois que o navegador restaura os campos, tanto ao
// carregar quanto ao voltar para a página pelo histórico
window.addEventListener('pageshow', sincronizarTela);

// ===== Barra "Ver pedido" =====

// Quando a seção "Seu pedido" está na tela, a barra não é necessária e
// atrapalharia (no celular, cobriria o formulário enquanto o cliente digita).
// A classe some-barra esconde a barra; ela volta quando o carrinho sai da tela.
if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entradas) {
        barra.classList.toggle('some-barra', entradas[0].isIntersecting);
    }).observe(document.getElementById('carrinho'));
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
    const nomeCliente = campoNome.value.trim();
    const endereco = campoEndereco.value.trim();
    const tipo = tipoDoPedido();
    const bairro = bairroEscolhido();
    const pagamento = campoPagamento.selectedOptions[0].textContent;
    const troco = campoPagamento.value === 'dinheiro' ? lerTroco() : null;
    const observacoes = campoObservacoes.value.trim();

    // Fora do horário (e fora do modo demonstração) não envia
    if (envioBloqueado()) {
        alert(textoEnvioBloqueado());
        return;
    }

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

    // Troco (opcional): se preenchido, precisa ser um valor maior que o total
    if (troco !== null && isNaN(troco)) {
        alert('O valor do troco não foi entendido. Escreva só o valor, por exemplo: 100 ou 100,50.');
        inputTroco.focus();
        return;
    }

    if (troco !== null && troco <= calcularTotal()) {
        alert(`O troco precisa ser para um valor maior que o total do pedido (${formatarPreco(calcularTotal())}). Se não precisar de troco, deixe o campo vazio.`);
        inputTroco.focus();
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

    if (troco !== null) {
        mensagem += `\nTroco para: ${formatarPreco(troco)}`;
    }

    if (observacoes !== '') {
        mensagem += `\nObservações: ${observacoes}`;
    }

    // Abre o WhatsApp com a mensagem pronta
    const link = `https://wa.me/${TELEFONE_PIZZARIA}?text=${encodeURIComponent(mensagem)}`;
    const janela = window.open(link, '_blank');

    // Pedido enviado: esvazia o carrinho, mas mantém os dados do cliente para
    // o próximo pedido
    esvaziarCarrinho();
    mostrarAviso('Pedido enviado pelo WhatsApp ✓');

    // Se o navegador bloqueou a nova aba, abre o WhatsApp nesta mesma
    if (!janela) {
        location.href = link;
    }
});

// ===== Horário de funcionamento =====

const MINUTOS_NO_DIA = 24 * 60;
const MINUTOS_NA_SEMANA = 7 * MINUTOS_NO_DIA;

// Simulação de horário, só para testes: ?simular=2026-12-22T19:30 na URL faz
// a página agir como se fosse essa hora (no FUSO_HORARIO), e o relógio segue
// andando a partir dela
const simulacao = lerSimulacao();
const inicioDaPagina = Date.now();

function lerSimulacao() {
    const valor = new URLSearchParams(location.search).get('simular');
    const partes = valor && valor.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);

    if (!partes) {
        if (valor) {
            console.warn('simular: use o formato AAAA-MM-DDTHH:MM, ex.: ?simular=2026-12-22T19:30');
        }
        return null;
    }

    return Date.UTC(partes[1], partes[2] - 1, partes[3], partes[4], partes[5]);
}

// Dia da semana (0 = domingo) e minutos desde a meia-noite, agora, no
// FUSO_HORARIO. A data é montada "como se fosse UTC" só para ler os campos.
function agoraNoFuso() {
    let data;

    if (simulacao !== null) {
        data = new Date(simulacao + (Date.now() - inicioDaPagina));
    } else {
        const partes = {};
        new Intl.DateTimeFormat('en-US', {
            timeZone: FUSO_HORARIO,
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
        }).formatToParts(new Date()).forEach(function (parte) {
            partes[parte.type] = Number(parte.value);
        });
        data = new Date(Date.UTC(partes.year, partes.month - 1, partes.day, partes.hour, partes.minute));
    }

    return { diaDaSemana: data.getUTCDay(), minutos: data.getUTCHours() * 60 + data.getUTCMinutes() };
}

// '18:00' -> 1080 (minutos desde a meia-noite)
function paraMinutos(hora) {
    const [h, m] = hora.split(':').map(Number);
    return h * 60 + m;
}

// '18:00' -> '18h'; '00:30' -> '00h30'
function formatarHora(hora) {
    const [h, m] = hora.split(':');
    return m === '00' ? `${h}h` : `${h}h${m}`;
}

// Períodos de funcionamento em "minutos desde domingo 0h". Um período que
// passa da meia-noite termina no dia seguinte.
function periodosDaSemana() {
    const periodos = [];

    HORARIO_FUNCIONAMENTO.forEach(function (dia, indice) {
        if (dia.fechado) {
            return;
        }

        const inicio = indice * MINUTOS_NO_DIA + paraMinutos(dia.abre);
        let fim = indice * MINUTOS_NO_DIA + paraMinutos(dia.fecha);

        if (fim <= inicio) {
            fim += MINUTOS_NO_DIA;
        }

        periodos.push({ inicio: inicio, fim: fim, dia: indice });
    });

    return periodos;
}

// Situação agora: { aberto, fecha } se aberto, ou { aberto: false, abre, diaQueAbre, hoje }
function situacaoAgora() {
    const agora = agoraNoFuso();
    const minutoDaSemana = agora.diaDaSemana * MINUTOS_NO_DIA + agora.minutos;
    const periodos = periodosDaSemana();

    // O sábado que passa da meia-noite termina no domingo: testa também
    // "uma semana depois"
    const aberto = periodos.find(function (periodo) {
        return [minutoDaSemana, minutoDaSemana + MINUTOS_NA_SEMANA].some(function (minuto) {
            return minuto >= periodo.inicio && minuto < periodo.fim;
        });
    });

    if (aberto) {
        return { aberto: true, fecha: HORARIO_FUNCIONAMENTO[aberto.dia].fecha };
    }

    // Próxima abertura: o primeiro início depois de agora (nesta semana ou na próxima)
    let proximo = null;
    periodos.forEach(function (periodo) {
        [periodo.inicio, periodo.inicio + MINUTOS_NA_SEMANA].forEach(function (inicio) {
            if (inicio > minutoDaSemana && (proximo === null || inicio < proximo.inicio)) {
                proximo = { inicio: inicio, dia: periodo.dia };
            }
        });
    });

    if (!proximo) {
        return { aberto: false, abre: null };
    }

    return {
        aberto: false,
        abre: HORARIO_FUNCIONAMENTO[proximo.dia].abre,
        diaQueAbre: HORARIO_FUNCIONAMENTO[proximo.dia].dia,
        hoje: proximo.inicio - minutoDaSemana < MINUTOS_NO_DIA && proximo.dia === agora.diaDaSemana
    };
}

// "Aberto agora · fecha às 23h" ou "Fechado · abre terça às 18h"
function textoDaSituacao(situacao) {
    if (situacao.aberto) {
        return `Aberto agora · fecha às ${formatarHora(situacao.fecha)}`;
    }

    if (!situacao.abre) {
        return 'Fechado';
    }

    const quando = situacao.hoje ? 'hoje' : situacao.diaQueAbre;
    return `Fechado · abre ${quando} às ${formatarHora(situacao.abre)}`;
}

// Envio bloqueado = fora do horário e fora do modo demonstração
function envioBloqueado() {
    return !MODO_DEMONSTRACAO && !situacaoAgora().aberto;
}

function textoEnvioBloqueado() {
    const situacao = situacaoAgora();
    const quando = situacao.abre
        ? ` Você já pode montar o pedido e enviar quando abrirmos: ${situacao.hoje ? 'hoje' : situacao.diaQueAbre} às ${formatarHora(situacao.abre)}.`
        : '';

    return `Estamos fechados agora, por isso o envio está desativado.${quando}`;
}

// Texto do rodapé, montado a partir de HORARIO_FUNCIONAMENTO. Junta dias
// seguidos com o mesmo horário (de segunda a domingo) e mostra primeiro os
// dias abertos: "Terça a domingo, das 18h às 23h · Segunda: fechado (horário de Brasília)"
function textoDoRodape() {
    const ordem = [1, 2, 3, 4, 5, 6, 0];
    const grupos = [];

    ordem.forEach(function (indice) {
        const dia = HORARIO_FUNCIONAMENTO[indice];
        const chave = dia.fechado ? 'fechado' : `${dia.abre}-${dia.fecha}`;
        const ultimo = grupos[grupos.length - 1];

        if (ultimo && ultimo.chave === chave) {
            ultimo.dias.push(dia.dia);
        } else {
            grupos.push({ chave: chave, dias: [dia.dia], horario: dia });
        }
    });

    // Dias abertos primeiro, fechados no fim
    const ordenados = grupos.filter(function (grupo) {
        return !grupo.horario.fechado;
    }).concat(grupos.filter(function (grupo) {
        return grupo.horario.fechado;
    }));

    const partes = ordenados.map(function (grupo) {
        const dias = grupo.dias.length === 1 ? grupo.dias[0]
            : grupo.dias.length === 2 ? `${grupo.dias[0]} e ${grupo.dias[1]}`
            : `${grupo.dias[0]} a ${grupo.dias[grupo.dias.length - 1]}`;
        const texto = grupo.horario.fechado
            ? `${dias}: fechado`
            : `${dias}, das ${formatarHora(grupo.horario.abre)} às ${formatarHora(grupo.horario.fecha)}`;

        return texto.charAt(0).toUpperCase() + texto.slice(1);
    });

    return `${partes.join(' · ')} (${NOME_DO_FUSO})`;
}

const seloStatus = document.getElementById('status-funcionamento');
const avisoEnvio = document.getElementById('aviso-envio');

// Atualiza selo, botão de enviar e aviso junto ao botão
function atualizarFuncionamento() {
    const situacao = situacaoAgora();

    seloStatus.textContent = textoDaSituacao(situacao) + (simulacao !== null ? ' (simulado)' : '');
    seloStatus.classList.toggle('aberto', situacao.aberto);
    seloStatus.classList.toggle('fechado', !situacao.aberto);

    const bloqueado = envioBloqueado();
    botaoEnviar.disabled = bloqueado;

    if (bloqueado) {
        avisoEnvio.textContent = textoEnvioBloqueado();
        avisoEnvio.className = 'bloqueado';
        avisoEnvio.hidden = false;
    } else if (MODO_DEMONSTRACAO && !situacao.aberto) {
        avisoEnvio.textContent = 'Projeto de demonstração: pedidos liberados fora do horário.';
        avisoEnvio.className = 'demonstracao';
        avisoEnvio.hidden = false;
    } else {
        avisoEnvio.hidden = true;
    }
}

document.getElementById('horario-rodape').textContent = textoDoRodape();
atualizarFuncionamento();

// Confere de novo a cada 30 segundos e quando o cliente volta para a aba,
// sem precisar recarregar a página
setInterval(atualizarFuncionamento, 30 * 1000);
window.addEventListener('pageshow', atualizarFuncionamento);
document.addEventListener('visibilitychange', function () {
    if (!document.hidden) {
        atualizarFuncionamento();
    }
});