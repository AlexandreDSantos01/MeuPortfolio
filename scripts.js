document.documentElement.classList.add('com-js');
const $ = (id) => document.getElementById(id);
const parado = matchMedia('(prefers-reduced-motion: reduce)');

// Menu do celular
const menu = $('menu'), nav = $('nav');
function abrirMenu(aberto) {
  nav.classList.toggle('aberto', aberto);
  menu.setAttribute('aria-expanded', aberto);
  menu.textContent = aberto ? 'Fechar' : 'Menu';
}
menu.addEventListener('click', () => abrirMenu(!nav.classList.contains('aberto')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) abrirMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('aberto')) { abrirMenu(false); menu.focus(); }
});
$('ano').textContent = new Date().getFullYear();

// Carrossel de projetos
const trilho = $('trilho'), marcas = $('marcas'), cartoes = [...trilho.children];
marcas.innerHTML = cartoes.map(() => '<i></i>').join('');
const passo = () => cartoes[1].offsetLeft - cartoes[0].offsetLeft;
function atualizarCarrossel() {
  const fim = trilho.scrollLeft + trilho.clientWidth;
  cartoes.forEach((c, i) => {
    const meio = c.offsetLeft - cartoes[0].offsetLeft + c.offsetWidth / 2;
    marcas.children[i].classList.toggle('visto', meio > trilho.scrollLeft && meio < fim);
  });
  $('voltar').disabled = trilho.scrollLeft < 8;
  $('avancar').disabled = fim > trilho.scrollWidth - 8;
}
const mover = (d) => trilho.scrollBy({ left: d * passo(), behavior: parado.matches ? 'auto' : 'smooth' });
$('voltar').addEventListener('click', () => mover(-1));
$('avancar').addEventListener('click', () => mover(1));
trilho.addEventListener('scroll', atualizarCarrossel, { passive: true });

// Relevo: linhas de montanha feitas de pontos, iluminadas pelo planeta
const cena = $('cena'), tela = $('relevo'), planeta = $('planeta');
function desenharRelevo() {
  const L = cena.clientWidth, A = cena.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
  tela.width = L * dpr; tela.height = A * dpr;
  const c = tela.getContext('2d');
  c.scale(dpr, dpr);
  let s = 7;
  const acaso = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const px = planeta.offsetLeft + planeta.offsetWidth / 2, r = planeta.offsetWidth / 2;
  const base = planeta.offsetTop + r * 1.5;
  for (let i = 0; i < 70; i++) {
    c.fillStyle = `rgba(200,240,250,${acaso() * 0.5})`;
    c.fillRect(acaso() * L, acaso() * base, 1.2, 1.2);
  }
  const altura = (x, k) => {
    const d = (x - px) / (r * 1.7);
    return Math.exp(-d * d) * r * 0.75 * (1 - k * 0.6)
      + (Math.sin(x * 0.021 + k * 9) + Math.sin(x * 0.053 + k * 17) * 0.5 + Math.sin(x * 0.13 + k * 5) * 0.3) * 5;
  };
  const linhas = 26, fundo = r * 1.5;
  for (let j = 0; j < linhas; j++) {
    const k = j / linhas, y0 = base + k * fundo;
    c.beginPath(); c.moveTo(0, A);
    for (let x = 0; x <= L + 6; x += 6) c.lineTo(x, y0 - altura(x, k));
    c.lineTo(L, A); c.fillStyle = '#000'; c.fill();
    for (let x = 0; x < L; x += 3) {
      const luz = Math.exp(-(((x - px) / (r * 3.2)) ** 2)) * (1 - k) ** 1.4 + 0.05 * (1 - k);
      c.fillStyle = `rgba(80,215,235,${luz * (0.3 + acaso() * 0.7)})`;
      c.fillRect(x + acaso() * 3, y0 - altura(x, k) + acaso() * 3, 1.5, 1.5);
    }
  }
}

// Mascote: posição (em fração da tela) e fala de cada seção
const mascote = $('mascote'), olhos = $('olhos'), rosto = $('rosto'), fala = $('fala');
const roteiro = {
  inicio: [0.84, 0.32, 'Oi! Role a página que eu te acompanho.'],
  servicos: [0.93, 0.2], tecnologias: [0.08, 0.3], projetos: [0.9, 0.16], sobre: [0.93, 0.17],
  contato: [0.84, 0.32, 'Chegou até aqui? Manda um oi!'],
};
const noCelular = { inicio: [0.8, 0.735], contato: [0.8, 0.735] };
let atual = 'inicio', alvo = [0, 0], pos = null, mira = [0, 0], olhar = [0, 0], digitando;
function dizer(texto) {
  clearInterval(digitando);
  if (parado.matches) { fala.textContent = texto; return; }
  let n = 0;
  digitando = setInterval(() => { fala.textContent = texto.slice(0, ++n); if (n >= texto.length) clearInterval(digitando); }, 38);
}
function mirar() {
  const lado = mascote.offsetWidth, [x, y] = (innerWidth <= 700 && noCelular[atual]) || roteiro[atual];
  alvo = [x * cena.clientWidth - lado / 2, y * cena.clientHeight - lado / 2];
  if (!pos || parado.matches) { pos = [...alvo]; quadro(0, true); }
}
const secoes = [...document.querySelectorAll('main > section')];
function verSecao() {
  const nova = (secoes.findLast((s) => s.getBoundingClientRect().top < innerHeight * 0.5) || secoes[0]).id;
  if (nova === atual) return;
  atual = nova;
  cena.classList.toggle('longe', !roteiro[nova][2]);
  mascote.classList.toggle('mudo', !roteiro[nova][2]);
  if (roteiro[nova][2]) dizer(roteiro[nova][2]);
  nav.querySelectorAll('a').forEach((a) => a.classList.toggle('ativo', a.hash === '#' + nova));
  mirar();
}
function quadro(t, unico) {
  for (const i of [0, 1]) { pos[i] += (alvo[i] - pos[i]) * 0.05; olhar[i] += (mira[i] - olhar[i]) * 0.12; }
  const boia = unico ? 0 : Math.sin(t / 900) * 9, pisca = !unico && t % 4200 < 130 ? 0.1 : 1;
  mascote.style.transform = `translate(${pos[0]}px, ${pos[1] + boia}px)`;
  rosto.setAttribute('transform', `translate(${olhar[0] * 7} ${olhar[1] * 6})`);
  olhos.setAttribute('transform', `translate(${olhar[0] * 6} ${olhar[1] * 4 + 68 * (1 - pisca)}) scale(1 ${pisca})`);
  if (!unico && !parado.matches) requestAnimationFrame(quadro);
}
addEventListener('pointermove', (e) => {
  if (!pos) return;
  const dx = e.clientX - pos[0] - 64, dy = e.clientY - pos[1] - 64, d = Math.hypot(dx, dy) || 1, f = Math.min(d / 200, 1);
  mira = [(dx / d) * f, (dy / d) * f];
}, { passive: true });
addEventListener('scroll', verSecao, { passive: true });
parado.addEventListener('change', () => { mirar(); if (!parado.matches) requestAnimationFrame(quadro); });

let larguraAntes = 0;
function ajustar() {
  atualizarCarrossel(); mirar();
  // No celular a barra do navegador muda a altura: só redesenha se a largura mudar
  if (innerWidth !== larguraAntes || innerWidth > 700) { larguraAntes = innerWidth; desenharRelevo(); }
}
addEventListener('resize', ajustar);
ajustar(); verSecao(); dizer(roteiro[atual][2] || '');
if (!parado.matches) requestAnimationFrame(quadro);

// Mapa de tecnologias: blocos flutuando, linhas que acompanham e raios
const mapa = document.querySelector('.mapa'), telaRaios = $('raios'), pincel = telaRaios.getContext('2d');
const MARGEM = 70; // sobra do canvas em volta do mapa (igual ao inset no CSS)
const blocos = [...mapa.querySelectorAll('li')].map((el, i) => ({ el, i, centro: el.classList.contains('centro') }));
let raios = [], proximoRaio = 0, mapaVisivel = false, mapaRodando = false, comLinhas = true;
const sorteio = (a, b) => a + Math.random() * (b - a);

function medirMapa() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  telaRaios.width = telaRaios.clientWidth * dpr; telaRaios.height = telaRaios.clientHeight * dpr;
  pincel.setTransform(dpr, 0, 0, dpr, 0, 0);
  comLinhas = getComputedStyle(blocos[0].el).position === 'absolute'; // no celular vira grade, sem linhas
  for (const b of blocos) {
    b.l = b.el.offsetWidth; b.a = b.el.offsetHeight;
    b.bx = b.el.offsetLeft + (comLinhas ? 0 : b.l / 2) + MARGEM;
    b.by = b.el.offsetTop + (comLinhas ? 0 : b.a / 2) + MARGEM;
  }
  desenharMapa(0);
}
// Ponto na borda do bloco, na direção de um ângulo
function borda(b, ang) {
  const c = Math.cos(ang), s = Math.sin(ang), k = Math.min(b.l / 2 / Math.abs(c || 1e-6), b.a / 2 / Math.abs(s || 1e-6));
  return [b.x + c * k, b.y + s * k];
}
// Caminho quebrado entre dois pontos, como um raio
function zigue(p, q, desvio) {
  let pts = [p, q];
  for (let d = desvio; d > 1.5; d /= 2) {
    pts = pts.flatMap((a, i) => {
      const b = pts[i + 1];
      if (!b) return [a];
      const c = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, o = sorteio(-d, d);
      return [a, [(a[0] + b[0]) / 2 - ((b[1] - a[1]) / c) * o, (a[1] + b[1]) / 2 + ((b[0] - a[0]) / c) * o]];
    });
  }
  return pts;
}
function tracar(pts, forca, grosso) {
  pincel.beginPath();
  pts.forEach(([x, y], i) => (i ? pincel.lineTo(x, y) : pincel.moveTo(x, y)));
  for (const [cor, w] of [['20,184,216,.18', 9], ['92,225,230,.5', 3.5], ['235,253,255,1', 1.3]]) {
    pincel.globalAlpha = forca; pincel.strokeStyle = `rgba(${cor})`; pincel.lineWidth = w * grosso; pincel.stroke();
  }
  pincel.globalAlpha = 1;
}
function soltarRaio(t) {
  const b = blocos[Math.floor(Math.random() * blocos.length)];
  const descarga = comLinhas && !b.centro && Math.random() < 0.35;
  raios.push({ b, descarga, ang: sorteio(0, Math.PI * 2), alcance: sorteio(28, b.centro ? 75 : 52), ate: t + sorteio(320, 600), troca: 0 });
  b.carga = t + 600;
  if (descarga) blocos.find((c) => c.centro).carga = t + 600;
}
function desenharMapa(t) {
  const movimento = t > 0;
  pincel.clearRect(0, 0, telaRaios.width, telaRaios.height);
  pincel.lineCap = pincel.lineJoin = 'round';
  for (const b of blocos) {
    const amp = b.centro ? 5 : comLinhas ? 11 : 4, f = b.i * 1.9;
    const dx = movimento ? Math.sin(t / 1500 + f) * amp * 0.8 : 0, dy = movimento ? Math.sin(t / 1150 + f * 1.4) * amp : 0;
    b.x = b.bx + dx; b.y = b.by + dy;
    b.el.style.transform = movimento ? `translate(${dx}px, ${dy}px) rotate(${b.centro ? 0 : Math.sin(t / 1900 + f) * 1.6}deg)` : '';
    b.el.classList.toggle('carga', movimento && b.carga > t);
  }
  const c = blocos.find((b) => b.centro);
  if (comLinhas) {
    pincel.strokeStyle = '#14839b'; pincel.lineWidth = 2;
    for (const b of blocos) {
      if (b === c) continue;
      const dx = b.x - c.x, dy = b.y - c.y, o = (b.i % 2 ? 0.16 : -0.16) + (movimento ? Math.sin(t / 1700 + b.i) * 0.05 : 0);
      pincel.beginPath(); pincel.moveTo(c.x, c.y);
      pincel.bezierCurveTo(c.x + dx * 0.35 - dy * o, c.y + dy * 0.35 + dx * o, c.x + dx * 0.65 + dy * o, c.y + dy * 0.65 - dx * o, b.x, b.y);
      pincel.stroke();
    }
  }
  if (!movimento) return;
  if (t > proximoRaio) { soltarRaio(t); proximoRaio = t + sorteio(140, 420); }
  raios = raios.filter((r) => r.ate > t);
  for (const r of raios) {
    if (t > r.troca) { // muda o desenho algumas vezes por segundo, para tremer sem piscar demais
      r.troca = t + 70;
      if (r.descarga) {
        const ang = Math.atan2(r.b.y - c.y, r.b.x - c.x);
        r.pts = [zigue(borda(c, ang), borda(r.b, ang + Math.PI), 26)];
      } else {
        const p = borda(r.b, r.ang), q = [p[0] + Math.cos(r.ang) * r.alcance, p[1] + Math.sin(r.ang) * r.alcance];
        const tronco = zigue(p, q, 13), m = tronco[tronco.length >> 1], a2 = r.ang + 0.7;
        r.pts = [tronco, zigue(m, [m[0] + Math.cos(a2) * r.alcance * 0.45, m[1] + Math.sin(a2) * r.alcance * 0.45], 7)];
      }
    }
    const forca = Math.min(1, (r.ate - t) / 200);
    r.pts.forEach((p, i) => tracar(p, forca, i ? 0.6 : 1));
  }
}
function rodarMapa(t) {
  if (!mapaVisivel || parado.matches) { mapaRodando = false; raios = []; desenharMapa(0); return; }
  desenharMapa(t);
  requestAnimationFrame(rodarMapa);
}
function ligarMapa() {
  if (mapaRodando || !mapaVisivel || parado.matches) return;
  mapaRodando = true; requestAnimationFrame(rodarMapa);
}
// Só anima quando a seção está na tela, para não gastar bateria à toa
new IntersectionObserver(([e]) => { mapaVisivel = e.isIntersecting; ligarMapa(); }).observe(mapa);
new ResizeObserver(medirMapa).observe(mapa);
parado.addEventListener('change', ligarMapa);

// Galeria de telas do StoneManager
const telas = [
  ['projetos', 'Projetos: cada obra em sua etapa, com prazos e pendências.'],
  ['funil', 'Funil de vendas: quem pediu preço, negociou, fechou ou desistiu.'],
  ['estoque', 'Estoque: chapas e sobras, com busca pelo tamanho da peça.'],
  ['producao', 'Produção: corte, acabamento e montagem, peça por peça.'],
];
const galeria = $('galeria');
let telaAtual = 0;
function mostrarTela(n) {
  telaAtual = (n + telas.length) % telas.length;
  const [arquivo, texto] = telas[telaAtual];
  $('telaGrande').src = `img/stone-${arquivo}.jpg`;
  $('telaGrande').alt = texto;
  $('legenda').textContent = texto;
}
$('verTelas').addEventListener('click', () => { mostrarTela(0); galeria.showModal(); });
$('telaAntes').addEventListener('click', () => mostrarTela(telaAtual - 1));
$('telaDepois').addEventListener('click', () => mostrarTela(telaAtual + 1));
$('fecharTelas').addEventListener('click', () => galeria.close());
galeria.addEventListener('click', (e) => { if (e.target === galeria) galeria.close(); });
galeria.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') mostrarTela(telaAtual - 1);
  if (e.key === 'ArrowRight') mostrarTela(telaAtual + 1);
});
