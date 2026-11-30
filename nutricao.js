// ===== PERFIS =====
const PERFIS = {
    geral: {
        titulo: 'Comece pela comida de verdade',
        dicas: [
            'Faça dos alimentos in natura ou minimamente processados a base das refeições.',
            'Varie os alimentos, respeitando sua cultura, sua região e seu orçamento.',
            'Faça mudanças que caibam na sua rotina.'
        ]
    },
    abaixo: {
        titulo: 'Regularidade e avaliação',
        dicas: [
            'Evite dietas restritivas e tente não pular refeições.',
            'Priorize refeições variadas, com alimentos in natura ou minimamente processados.',
            'Busque avaliação, principalmente se perdeu peso sem querer. Um nutricionista pode adaptar a alimentação.'
        ]
    },
    adequado: {
        titulo: 'Variedade no dia a dia',
        dicas: [
            'Mantenha a comida de verdade como base.',
            'Varie frutas, legumes e verduras, aproveitando os da estação.',
            'Coma com regularidade e atenção.'
        ]
    },
    sobrepeso: {
        titulo: 'Mudanças possíveis, sem radicalismo',
        dicas: [
            'Dê mais espaço a preparações com alimentos in natura ou minimamente processados.',
            'Evite ultraprocessados, começando por trocas que consiga manter. Água no lugar do refrigerante é um exemplo.',
            'Evite dietas radicais. Uma avaliação de saúde ajuda a planejar o cuidado.'
        ]
    },
    obesidade: {
        titulo: 'Cuidado com acompanhamento',
        dicas: [
            'Procure acompanhamento na UBS ou com profissionais de saúde, como um nutricionista.',
            'Priorize a comida de verdade e faça mudanças graduais.',
            'Evite dietas radicais. Seu cuidado deve considerar sua saúde, sua história e sua rotina.'
        ]
    }
};

const botoesPerfil = document.querySelectorAll('[data-perfil]');

// Cria um elemento com texto
function criar(tag, texto) {
    const elemento = document.createElement(tag);
    elemento.textContent = texto;
    return elemento;
}

function escolherPerfil(nome) {
    const perfil = PERFIS[nome];

    botoesPerfil.forEach((botao) => {
        botao.setAttribute('aria-pressed', botao.dataset.perfil === nome);
    });

    document.querySelector('#perfil-titulo').textContent = perfil.titulo;
    document.querySelector('#perfil-lista').replaceChildren(...perfil.dicas.map((dica) => criar('li', dica)));
    // Leva o mesmo perfil para a página de Exercícios
    document.querySelector('#perfil-exercicios').href = nome === 'geral' ? 'exercicios.html' : `exercicios.html#${nome}`;
}

botoesPerfil.forEach((botao) => {
    botao.addEventListener('click', () => escolherPerfil(botao.dataset.perfil));
});

// Abre o perfil recebido pelo endereço, ex.: nutricao.html#sobrepeso
function lerEndereco() {
    const nome = window.location.hash.slice(1);

    if (Object.hasOwn(PERFIS, nome)) {
        escolherPerfil(nome);
        document.querySelector('#perfis').scrollIntoView();
    }
}

window.addEventListener('hashchange', lerEndereco);
lerEndereco();

// ===== MONTE SEU PRATO =====
const formPrato = document.querySelector('#form-prato');
const gruposPrato = formPrato.querySelectorAll('fieldset');

function atualizarPrato() {
    const linhas = [];

    gruposPrato.forEach((grupo) => {
        const escolhidos = [...grupo.querySelectorAll('input:checked')].map((item) => item.value);

        if (escolhidos.length > 0) {
            linhas.push(criar('dt', grupo.dataset.grupo), criar('dd', escolhidos.join(', ')));
        }
    });

    document.querySelector('#prato-lista').replaceChildren(...linhas);
    document.querySelector('#prato-mensagem').textContent = linhas.length
        ? 'Boas escolhas para começar. Ajuste do seu jeito.'
        : 'Escolha um alimento para começar.';
}

formPrato.addEventListener('change', atualizarPrato);

// O reset limpa os campos depois do evento, por isso o setTimeout
formPrato.addEventListener('reset', () => setTimeout(atualizarPrato));

document.querySelector('#sugerir-prato').addEventListener('click', () => {
    gruposPrato.forEach((grupo) => {
        const itens = grupo.querySelectorAll('input');
        const sorteado = Math.floor(Math.random() * itens.length);

        itens.forEach((item, indice) => {
            item.checked = indice === sorteado;
        });
    });

    atualizarPrato();
});

// ===== DESAFIO DOS ALIMENTOS =====
const NOMES = {
    natura: 'in natura ou minimamente processado',
    ingredientes: 'ingrediente culinário',
    processados: 'processado',
    ultra: 'ultraprocessado'
};

const PERGUNTAS = [
    { alimento: 'Feijão seco', resposta: 'natura' },
    { alimento: 'Refrigerante', resposta: 'ultra' },
    { alimento: 'Óleo de soja', resposta: 'ingredientes' },
    { alimento: 'Legumes em conserva (com sal)', resposta: 'processados' },
    { alimento: 'Iogurte natural, sem açúcar e sem aditivos', resposta: 'natura' },
    { alimento: 'Biscoito recheado', resposta: 'ultra' },
    { alimento: 'Frutas em calda', resposta: 'processados' },
    { alimento: 'Sal de cozinha', resposta: 'ingredientes' }
];

let atual = 0;
let acertos = 0;

const botoesResposta = document.querySelectorAll('[data-resposta]');
const botaoProximo = document.querySelector('#quiz-proximo');
const retorno = document.querySelector('#quiz-retorno');
const areaOpcoes = document.querySelector('#quiz-opcoes');

function mostrarPergunta() {
    document.querySelector('#quiz-progresso').textContent = `Pergunta ${atual + 1} de ${PERGUNTAS.length}`;
    document.querySelector('#quiz-alimento').textContent = PERGUNTAS[atual].alimento;
    retorno.textContent = '';
    botaoProximo.hidden = true;
    areaOpcoes.hidden = false;

    botoesResposta.forEach((botao) => {
        botao.disabled = false;
        botao.classList.remove('certa', 'errada');
    });
}

botoesResposta.forEach((botao) => {
    botao.addEventListener('click', () => {
        const correta = PERGUNTAS[atual].resposta;
        const acertou = botao.dataset.resposta === correta;
        if (acertou) acertos++;

        botoesResposta.forEach((opcao) => {
            opcao.disabled = true;
            if (opcao.dataset.resposta === correta) opcao.classList.add('certa');
        });

        if (!acertou) botao.classList.add('errada');

        retorno.textContent = `${acertou ? 'Isso mesmo!' : 'Quase!'} A resposta é: ${NOMES[correta]}.`;
        botaoProximo.textContent = atual === PERGUNTAS.length - 1 ? 'Ver resultado →' : 'Próximo →';
        botaoProximo.hidden = false;
        botaoProximo.focus();
    });
});

botaoProximo.addEventListener('click', () => {
    // Depois do resultado, o botão recomeça o desafio
    if (atual === PERGUNTAS.length) {
        atual = 0;
        acertos = 0;
        mostrarPergunta();
    } else if (atual === PERGUNTAS.length - 1) {
        atual++;
        document.querySelector('#quiz-progresso').textContent = 'Desafio concluído';
        document.querySelector('#quiz-alimento').textContent = `Você acertou ${acertos} de ${PERGUNTAS.length}`;
        retorno.textContent = 'O importante é aprender. Que tal tentar de novo?';
        areaOpcoes.hidden = true;
        botaoProximo.textContent = 'Jogar novamente';
    } else {
        atual++;
        mostrarPergunta();
    }

    document.querySelector('#quiz-alimento').focus();
});

mostrarPergunta();
