// ===== PERFIS =====
// "sugeridos" usa os mesmos valores do data-id dos cartões
const PERFIS = {
    geral: {
        titulo: 'Comece pelo que é possível',
        texto: 'Escolha uma atividade de que goste, comece com pouco e aumente gradualmente.',
        sugeridos: []
    },
    abaixo: {
        titulo: 'Avaliação primeiro, força com orientação',
        texto: 'Antes de aumentar o ritmo dos treinos, busque uma avaliação. Com liberação, o fortalecimento orientado pode fazer parte da rotina.',
        sugeridos: ['sentar', 'parede', 'biceps']
    },
    adequado: {
        titulo: 'Variedade e regularidade',
        texto: 'Combine atividades aeróbicas e de força. Escolher o que você gosta ajuda a manter a rotina.',
        sugeridos: ['caminhada', 'danca', 'sentar', 'parede']
    },
    sobrepeso: {
        titulo: 'Progresso no seu ritmo',
        texto: 'Comece com atividades confortáveis, como caminhadas, e aumente aos poucos. Inclua também a força.',
        sugeridos: ['caminhada', 'bicicleta', 'sentar', 'parede']
    },
    obesidade: {
        titulo: 'Conforto, segurança e acompanhamento',
        texto: 'Antes de começar ou intensificar, converse com um profissional de saúde. Com liberação, comece aos poucos com atividades confortáveis.',
        sugeridos: ['caminhada', 'bicicleta', 'agua', 'parede']
    }
};

const botoesPerfil = document.querySelectorAll('[data-perfil]');
const botoesFiltro = document.querySelectorAll('[data-filtro]');
const cartoes = document.querySelectorAll('.ex-card');

function escolherPerfil(nome) {
    const perfil = PERFIS[nome];

    botoesPerfil.forEach((botao) => {
        botao.setAttribute('aria-pressed', botao.dataset.perfil === nome);
    });

    document.querySelector('#perfil-titulo').textContent = perfil.titulo;
    document.querySelector('#perfil-texto').textContent = perfil.texto;
    document.querySelector('#perfil-nutricao').href = nome === 'geral' ? 'nutricao.html' : `nutricao.html#${nome}`;

    cartoes.forEach((cartao) => {
        const sugerido = perfil.sugeridos.includes(cartao.dataset.id);
        cartao.classList.toggle('destaque', sugerido);
        cartao.querySelector('.ex-sugerido').hidden = !sugerido;
    });
}

botoesPerfil.forEach((botao) => {
    botao.addEventListener('click', () => escolherPerfil(botao.dataset.perfil));
});

// Abre o perfil enviado pela calculadora, ex.: exercicios.html#sobrepeso
function lerEndereco() {
    const nome = window.location.hash.slice(1);

    if (Object.hasOwn(PERFIS, nome)) {
        escolherPerfil(nome);
        document.querySelector('#perfis').scrollIntoView();
    }
}

window.addEventListener('hashchange', lerEndereco);
lerEndereco();

// ===== FILTROS =====
botoesFiltro.forEach((botao) => {
    botao.addEventListener('click', () => {
        const filtro = botao.dataset.filtro;
        let total = 0;

        botoesFiltro.forEach((outro) => outro.setAttribute('aria-pressed', outro === botao));

        cartoes.forEach((cartao) => {
            const mostrar = filtro === 'todos' || cartao.dataset.tipo === filtro;
            cartao.hidden = !mostrar;
            if (mostrar) total++;
        });

        document.querySelector('#filtro-total').textContent = `${total} exercícios`;
    });
});

// ===== PLANEJADOR SEMANAL =====
const CHAVE = 'vitalis-semana';
const formSemana = document.querySelector('#form-semana');
const dias = document.querySelectorAll('.dia');

// Garante um número inteiro entre 0 e 600
function lerMinutos(valor) {
    const numero = Math.round(Number(valor));
    return Number.isFinite(numero) ? Math.min(Math.max(numero, 0), 600) : 0;
}

function atualizarResumo() {
    let total = 0;
    let diasForca = 0;

    dias.forEach((dia) => {
        const moderada = lerMinutos(dia.querySelector('.min-moderada').value);
        const intensa = lerMinutos(dia.querySelector('.min-intensa').value);

        total += moderada + intensa * 2; // 1 minuto intenso conta como 2
        if (dia.querySelector('.fez-forca').checked) diasForca++;
    });

    document.querySelector('#total-minutos').textContent = total;
    document.querySelector('#total-forca').textContent = diasForca;
    document.querySelector('#anel').style.setProperty('--progresso', `${Math.min(total / 150, 1) * 100}%`);

    let mensagem = 'Todo movimento conta. Comece como for possível.';

    if (total >= 150 && diasForca >= 2) {
        mensagem = 'Sua semana alcança as duas referências. Lembre-se também de descansar.';
    } else if (total >= 150) {
        mensagem = 'Você chegou aos 150 minutos. A força é o outro cuidado da semana.';
    } else if (total > 0 || diasForca > 0) {
        mensagem = 'Sua semana já tem movimento. Avance no seu ritmo.';
    }

    const elemento = document.querySelector('#mensagem-semana');
    if (elemento.textContent !== mensagem) elemento.textContent = mensagem;
}

function salvarSemana() {
    const dados = {};

    dias.forEach((dia) => {
        dados[dia.dataset.dia] = {
            moderada: dia.querySelector('.min-moderada').value,
            intensa: dia.querySelector('.min-intensa').value,
            forca: dia.querySelector('.fez-forca').checked
        };
    });

    // O armazenamento pode estar bloqueado, por isso o try/catch
    try {
        localStorage.setItem(CHAVE, JSON.stringify(dados));
    } catch (erro) {
        document.querySelector('#aviso-salvar').hidden = false;
    }
}

function carregarSemana() {
    try {
        const dados = JSON.parse(localStorage.getItem(CHAVE));
        if (!dados) return;

        dias.forEach((dia) => {
            const salvo = dados[dia.dataset.dia];
            if (!salvo) return;

            dia.querySelector('.min-moderada').value = salvo.moderada;
            dia.querySelector('.min-intensa').value = salvo.intensa;
            dia.querySelector('.fez-forca').checked = salvo.forca;
        });
    } catch (erro) {
        document.querySelector('#aviso-salvar').hidden = false;
    }
}

formSemana.addEventListener('input', () => {
    atualizarResumo();
    salvarSemana();
});

// Ao sair do campo, corrige valores fora do limite
formSemana.addEventListener('change', (evento) => {
    if (evento.target.type === 'number' && evento.target.value !== '') {
        evento.target.value = lerMinutos(evento.target.value);
    }
    atualizarResumo();
    salvarSemana();
});

formSemana.addEventListener('submit', (evento) => evento.preventDefault());

document.querySelector('#limpar-semana').addEventListener('click', () => {
    if (window.confirm('Deseja apagar os registros da semana?')) {
        formSemana.reset();
        atualizarResumo();
        salvarSemana();
    }
});

carregarSemana();
atualizarResumo();