// ===== ELEMENTOS DA PÁGINA =====
const form = document.querySelector('#form-imc');
const campos = {
    idade: document.querySelector('#idade'),
    peso: document.querySelector('#peso'),
    altura: document.querySelector('#altura')
};
const gestante = document.querySelector('#gestante');
const secaoOrientacoes = document.querySelector('#orientacoes');

// ===== TEXTOS REPETIDOS =====
const MOVIMENTO_ADULTO = 'Como referência geral, busque pelo menos 150 minutos de atividade moderada por semana e fortalecimento em pelo menos 2 dias.';
const COMIDA_DE_VERDADE = 'Priorize alimentos in natura ou minimamente processados, como frutas, verduras, legumes, arroz e feijão.';

// ===== ORIENTAÇÕES POR PERFIL =====
// "ancora" será usada para ligar com as páginas de Nutrição e Exercícios
const PERFIS = {
    abaixo: {
        ancora: 'abaixo',
        texto: 'Seu IMC está abaixo da faixa de referência. Vale conversar com um profissional para entender o motivo.',
        alimentacao: [
            'Evite dietas restritivas e tente não pular refeições.',
            COMIDA_DE_VERDADE,
            'Um nutricionista pode montar um plano adequado às suas necessidades.'
        ],
        movimento: [
            'Antes de aumentar o ritmo dos treinos, busque uma avaliação.',
            'Com liberação, o fortalecimento muscular orientado pode fazer parte da rotina.'
        ],
        cuidado: [
            'Agende uma avaliação de saúde, principalmente se perdeu peso sem querer ou se sente fraqueza.'
        ]
    },
    adequado: {
        ancora: 'adequado',
        texto: 'Seu IMC está na faixa de referência. Isso não garante, sozinho, que está tudo bem: os hábitos e os exames também contam.',
        alimentacao: [
            COMIDA_DE_VERDADE,
            'Varie os alimentos e as cores ao longo da semana.',
            'Evite que os ultraprocessados sejam a base da alimentação.'
        ],
        movimento: [
            MOVIMENTO_ADULTO,
            'Escolha atividades de que goste, para manter a regularidade.'
        ],
        cuidado: [
            'Mantenha seus cuidados e consultas de rotina.'
        ]
    },
    sobrepeso: {
        ancora: 'sobrepeso',
        texto: 'Seu IMC está acima da faixa de referência. Esse número é um ponto de partida para uma avaliação mais completa.',
        alimentacao: [
            COMIDA_DE_VERDADE,
            'Reduza aos poucos os ultraprocessados e as bebidas açucaradas.',
            'Prefira mudanças que consiga manter e evite dietas radicais.'
        ],
        movimento: [
            'Comece no seu ritmo, por exemplo com caminhadas, e aumente aos poucos.',
            MOVIMENTO_ADULTO
        ],
        cuidado: [
            'Em uma consulta, avalie outras medidas e exames, como pressão e glicose.'
        ]
    },
    obesidade: {
        ancora: 'obesidade',
        texto: 'Seu IMC está na faixa de obesidade. Esse resultado não define você, e o acompanhamento profissional ajuda a planejar o cuidado.',
        alimentacao: [
            COMIDA_DE_VERDADE,
            'Faça mudanças graduais, sem dietas radicais.',
            'Um nutricionista pode adaptar a alimentação à sua rotina e à sua saúde.'
        ],
        movimento: [
            'Antes de começar ou intensificar exercícios, converse com um profissional de saúde.',
            'Com liberação, comece aos poucos com atividades confortáveis, como caminhada, bicicleta ou exercícios na água.'
        ],
        cuidado: [
            'Procure acompanhamento de saúde. Uma equipe pode avaliar exames, histórico e opções de cuidado.'
        ]
    }
};

// Ajustes para quem tem 60 anos ou mais
const MOVIMENTO_IDOSO = [
    'Converse com um profissional sobre as atividades adequadas para você.',
    'Quando possível, inclua caminhada, fortalecimento e exercícios de equilíbrio, respeitando seus limites.'
];

// ===== FUNÇÕES DE CÁLCULO =====

// Aceita vírgula ou ponto. Retorna NaN se não for um número.
function lerNumero(valor) {
    const texto = valor.trim().replace(',', '.');
    return /^\d+(\.\d+)?$/.test(texto) ? Number(texto) : NaN;
}

function classificar(imc, idade) {
    if (idade >= 60) {
        if (imc < 22) return { nome: 'Baixo peso', perfil: 'abaixo' };
        if (imc <= 27) return { nome: 'Peso adequado', perfil: 'adequado' };
        return { nome: 'Sobrepeso', perfil: 'sobrepeso' };
    }

    if (imc < 18.5) return { nome: 'Abaixo do peso', perfil: 'abaixo' };
    if (imc < 25) return { nome: 'Peso adequado', perfil: 'adequado' };
    if (imc < 30) return { nome: 'Sobrepeso', perfil: 'sobrepeso' };
    if (imc < 35) return { nome: 'Obesidade grau 1', perfil: 'obesidade' };
    if (imc < 40) return { nome: 'Obesidade grau 2', perfil: 'obesidade' };
    return { nome: 'Obesidade grau 3', perfil: 'obesidade' };
}

// ===== VALIDAÇÃO =====
function mostrarErro(nome, mensagem) {
    document.querySelector(`#erro-${nome}`).textContent = mensagem;
    campos[nome].setAttribute('aria-invalid', mensagem !== '');
}

function validar() {
    const idade = lerNumero(campos.idade.value);
    const peso = lerNumero(campos.peso.value);
    let altura = lerNumero(campos.altura.value);

    // Se a pessoa digitar em metros (ex.: 1,70), converte para centímetros
    if (altura < 3) altura *= 100;

    const erros = {
        idade: Number.isInteger(idade) && idade >= 2 && idade <= 120 ? '' : 'Informe uma idade válida, em anos inteiros.',
        peso: peso >= 10 && peso <= 350 ? '' : 'Informe um peso entre 10 e 350 kg.',
        altura: altura >= 80 && altura <= 250 ? '' : 'Informe uma altura entre 80 e 250 cm.'
    };

    Object.entries(erros).forEach(([nome, mensagem]) => mostrarErro(nome, mensagem));

    const primeiroInvalido = Object.keys(erros).find((nome) => erros[nome]);

    if (primeiroInvalido) {
        campos[primeiroInvalido].focus();
        return null;
    }

    return { idade, peso, altura };
}

// ===== BARRA COLORIDA =====
function desenharEscala(imc, idade) {
    const minimo = 15;
    const maximo = 45;
    const azul = '#8fb8c9';
    const verde = '#6fa77c';
    const amarelo = '#e2c15c';

    // Cada item: [onde a faixa termina, cor]
    const faixas = idade >= 60
        ? [[22, azul], [27, verde], [maximo, amarelo]]
        : [[18.5, azul], [25, verde], [30, amarelo], [35, '#dca06a'], [40, '#c9825f'], [maximo, '#ad6653']];

    let inicio = minimo;

    const partes = faixas.map(([fim, cor]) => {
        const parte = document.createElement('span');
        parte.style.flex = `${fim - inicio} 1 0`;
        parte.style.backgroundColor = cor;
        inicio = fim;
        return parte;
    });

    document.querySelector('#escala-barra').replaceChildren(...partes);

    const posicao = Math.min(Math.max((imc - minimo) / (maximo - minimo), 0), 1);
    document.querySelector('#escala-marcador').style.left = `${posicao * 100}%`;
}

// ===== EXIBIÇÃO =====
function preencherLista(id, itens) {
    const elementos = itens.map((texto) => {
        const item = document.createElement('li');
        item.textContent = texto;
        return item;
    });

    document.querySelector(id).replaceChildren(...elementos);
}

function mostrarResultado({ numero, faixa, texto, comOrientacoes }) {
    document.querySelector('#resultado-vazio').hidden = true;
    document.querySelector('#resultado-conteudo').hidden = false;

    document.querySelector('#resultado-numero').textContent = numero;
    document.querySelector('#resultado-numero').hidden = !numero;
    document.querySelector('#resultado-faixa').textContent = faixa;
    document.querySelector('#resultado-texto').textContent = texto;
    document.querySelector('#escala').hidden = !comOrientacoes;
    document.querySelector('#resultado-link').hidden = !comOrientacoes;
    secaoOrientacoes.hidden = !comOrientacoes;
}

function limparResultado() {
    document.querySelector('#resultado-vazio').hidden = false;
    document.querySelector('#resultado-conteudo').hidden = true;
    secaoOrientacoes.hidden = true;
}

// ===== EVENTOS =====
form.addEventListener('submit', (evento) => {
    evento.preventDefault(); // impede a página de recarregar
    limparResultado();

    const dados = validar();
    if (!dados) return;

    const { idade, peso, altura } = dados;

    // Casos em que as faixas desta calculadora não se aplicam
    if (idade < 20 || gestante.checked) {
        mostrarResultado({
            numero: '',
            faixa: 'Precisa de avaliação específica',
            texto: idade < 20
                ? 'Para menores de 20 anos, o IMC é avaliado conforme a idade e o sexo. Converse com um pediatra ou outro profissional de saúde.'
                : 'Na gestação, o peso precisa ser avaliado de outra forma. Converse com a equipe do seu pré-natal.',
            comOrientacoes: false
        });
        return;
    }

    const alturaEmMetros = altura / 100;
    // Arredonda para 1 casa antes de classificar, para o número exibido combinar com a faixa
    const imc = Math.round((peso / alturaEmMetros ** 2) * 10) / 10;
    const { nome, perfil } = classificar(imc, idade);
    const orientacao = PERFIS[perfil];

    desenharEscala(imc, idade);

    mostrarResultado({
        numero: imc.toFixed(1).replace('.', ','),
        faixa: nome,
        texto: orientacao.texto,
        comOrientacoes: true
    });

    preencherLista('#lista-alimentacao', orientacao.alimentacao);
    preencherLista('#lista-movimento', idade >= 60 ? MOVIMENTO_IDOSO : orientacao.movimento);
    preencherLista('#lista-cuidado', orientacao.cuidado);

    document.querySelector('#link-nutricao').href = `nutricao.html#${orientacao.ancora}`;
    document.querySelector('#link-exercicios').href = `exercicios.html#${orientacao.ancora}`;
});

// Se os dados mudarem, esconde o resultado antigo
form.addEventListener('input', limparResultado);

form.addEventListener('reset', () => {
    limparResultado();
    Object.keys(campos).forEach((nome) => mostrarErro(nome, ''));
});
