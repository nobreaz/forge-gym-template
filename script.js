document.getElementById('ano').textContent = new Date().getFullYear();

/* Menu mobile */
const menuToggle = document.getElementById('menu-toggle');
const mainNav = document.getElementById('main-nav');

menuToggle.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('is-open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});

mainNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    mainNav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
  });
});

/* Scroll reveal */
const revealEls = document.querySelectorAll('.reveal');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  revealEls.forEach((el) => el.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
}

/* Header ao rolar */
const header = document.getElementById('site-header');
window.addEventListener('scroll', () => {
  header.style.boxShadow = window.scrollY > 10 ? '0 8px 24px -16px rgba(0,0,0,.6)' : 'none';
});

/* Tabs de duração dos planos */
const planTabs = document.querySelectorAll('.plan-tab');
const planCards = document.querySelectorAll('.plan-card');
const planTabIndicator = document.querySelector('.plan-tab-indicator');
const prefersReducedMotionPlans = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let duracaoAtual = 'mensal';

const rotulos = { mensal: '/mês', trimestral: '/mês (trimestral)', semestral: '/mês (semestral)', anual: '/mês (anual)' };

function moverIndicador(tab) {
  if (!planTabIndicator) return;
  planTabIndicator.style.width = `${tab.offsetWidth}px`;
  planTabIndicator.style.transform = `translateX(${tab.offsetLeft - 6}px)`;
}

function atualizarPlanos(duracao) {
  duracaoAtual = duracao;

  planCards.forEach((card) => {
    const preco = card.dataset[`preco${duracao.charAt(0).toUpperCase()}${duracao.slice(1)}`];
    const precoEl = card.querySelector('.plan-price');
    const aplicar = () => {
      precoEl.querySelector('.valor').textContent = `R$ ${preco}`;
      precoEl.querySelector('.periodo').textContent = rotulos[duracao];
      precoEl.classList.remove('is-changing');
    };

    if (prefersReducedMotionPlans) {
      aplicar();
      return;
    }
    precoEl.classList.add('is-changing');
    setTimeout(aplicar, 160);
  });
}

planTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    planTabs.forEach((t) => t.classList.remove('is-active'));
    tab.classList.add('is-active');
    moverIndicador(tab);
    atualizarPlanos(tab.dataset.duracao);
  });
});

const planTabAtiva = document.querySelector('.plan-tab.is-active');
if (planTabAtiva) {
  moverIndicador(planTabAtiva);
  window.addEventListener('resize', () => moverIndicador(document.querySelector('.plan-tab.is-active')));
}

/* Modal de checkout (mock) */
const modalOverlay = document.getElementById('modal-overlay');
const modalClose = document.getElementById('modal-close');
const modalPlanoNome = document.getElementById('modal-plano-nome');
const modalDuracao = document.getElementById('modal-duracao');
const modalPreco = document.getElementById('modal-preco');
const stepForm = document.getElementById('step-form');
const stepSuccess = document.getElementById('step-success');
const successPlano = document.getElementById('success-plano');
const checkoutForm = document.getElementById('checkout-form');
const modalDone = document.getElementById('modal-done');

const duracaoLabel = { mensal: 'Mensal', trimestral: 'Trimestral', semestral: 'Semestral', anual: 'Anual' };

document.querySelectorAll('.btn-assinar').forEach((btn) => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.plan-card');
    const nome = card.dataset.nome;
    const preco = card.querySelector('.valor').textContent;

    modalPlanoNome.textContent = nome;
    modalDuracao.textContent = duracaoLabel[duracaoAtual];
    modalPreco.textContent = preco;
    successPlano.textContent = nome;

    stepForm.hidden = false;
    stepSuccess.hidden = true;
    checkoutForm.reset();
    modalOverlay.classList.add('is-open');
  });
});

function fecharModal() {
  modalOverlay.classList.remove('is-open');
}
modalClose.addEventListener('click', fecharModal);
modalDone.addEventListener('click', fecharModal);
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) fecharModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') fecharModal();
});

/* Forma de pagamento */
const cardFields = document.getElementById('card-fields');
document.querySelectorAll('input[name="pagamento"]').forEach((radio) => {
  radio.addEventListener('change', () => {
    document.querySelectorAll('.pay-method').forEach((label) => label.classList.remove('is-active'));
    radio.closest('.pay-method').classList.add('is-active');
    cardFields.style.display = radio.value === 'cartao' ? 'block' : 'none';
  });
});

/* Submit do checkout (simulado) */
checkoutForm.addEventListener('submit', (e) => {
  e.preventDefault();
  stepForm.hidden = true;
  stepSuccess.hidden = false;
  registrarTransacaoNoPainel();
});

/* Registra a assinatura no armazenamento local do navegador, simulando
   a integração com um painel de gestão (fora do escopo dessa peça de portfólio). */
function registrarTransacaoNoPainel() {
  try {
    const nomeInput = checkoutForm.querySelector('input[type="text"]');
    const metodoInput = checkoutForm.querySelector('input[name="pagamento"]:checked');
    const chave = 'vigor_transacoes';
    const lista = JSON.parse(localStorage.getItem(chave) || '[]');
    lista.unshift({
      id: Math.random().toString(36).slice(2, 10),
      nome: nomeInput?.value || 'Cliente do site',
      plano: modalPlanoNome.textContent,
      duracao: modalDuracao.textContent,
      valor: Number(modalPreco.textContent.replace(/[^\d]/g, '')) || 0,
      metodo: metodoInput?.value === 'pix' ? 'Pix' : 'Cartão de crédito',
      status: 'aprovado',
      criadoEm: new Date().toISOString(),
    });
    localStorage.setItem(chave, JSON.stringify(lista));
  } catch (err) {
    /* localStorage indisponível (ex.: aberto via file:// isolado) — segue sem registrar */
  }
}

/* Formulário de contato (demo) */
const contactForm = document.getElementById('contact-form');
contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const nome = contactForm.nome.value;
  window.open(`https://wa.me/0000000000000?text=${encodeURIComponent(`Oi! Meu nome é ${nome}, vim pelo site e quero mais informações.`)}`, '_blank');
});
