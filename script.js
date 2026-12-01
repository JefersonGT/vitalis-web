// ===== ELEMENTOS DO CABEÇALHO =====
const cabecalho = document.querySelector('.site-header');
const botaoMenu = document.querySelector('.menu-toggle');
const menu = document.querySelector('.main-nav');

// ===== MENU DO CELULAR =====
function alterarMenu(abrir) {
    menu.classList.toggle('aberto', abrir);
    botaoMenu.setAttribute('aria-expanded', abrir);
    botaoMenu.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
}

botaoMenu.addEventListener('click', () => {
    alterarMenu(!menu.classList.contains('aberto'));
});

// Fecha o menu com a tecla Esc
document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && menu.classList.contains('aberto')) {
        alterarMenu(false);
        botaoMenu.focus();
    }
});

// Fecha o menu quando a tela passa para o tamanho de desktop
window.matchMedia('(min-width: 769px)').addEventListener('change', (evento) => {
    if (evento.matches) {
        alterarMenu(false);
    }
});

// ===== MARCA A PÁGINA ATUAL NO MENU =====
// Compara só o nome da página, com ou sem ".html".
// O endereço "/" é considerado a página "index".
const nomeDaPagina = (caminho) =>
    caminho.split('/').pop().replace(/\.html$/, '') || 'index';

const paginaAtual = nomeDaPagina(window.location.pathname);

document.querySelectorAll('.main-nav a').forEach((link) => {
    if (nomeDaPagina(link.getAttribute('href')) === paginaAtual) {
        link.setAttribute('aria-current', 'page');
    } else {
        link.removeAttribute('aria-current');
    }
});

// ===== CABEÇALHO COMPACTO NA ROLAGEM =====
function verificarRolagem() {
    cabecalho.classList.toggle('rolou', window.scrollY > 40);
}

window.addEventListener('scroll', verificarRolagem, { passive: true });
verificarRolagem();

// ===== ANO AUTOMÁTICO NO RODAPÉ =====
const anoAtual = document.querySelector('#ano-atual');

if (anoAtual) {
    anoAtual.textContent = new Date().getFullYear();
}

// ===== BATIMENTO SE DESENHA AO CHEGAR NO RODAPÉ =====
const pulso = document.querySelector('.footer-pulso');

if (pulso && 'IntersectionObserver' in window) {
    pulso.classList.add('animar');

    const observador = new IntersectionObserver((entradas) => {
        if (entradas[0].isIntersecting) {
            pulso.classList.add('visivel');
            observador.disconnect(); // anima só uma vez
        }
    }, { threshold: 0.6 });

    observador.observe(pulso);
}
