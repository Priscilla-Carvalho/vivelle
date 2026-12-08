const menu = document.querySelector('.menu'), nav = document.querySelector('nav');
menu.onclick = () => {
  const v = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', v);
};
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false')
}));
const pics = ['cuidados', 'senior', 'kids', 'pets', 'casa'], alts = ['Cuidados a idosos, crianças, animais e apoio doméstico', 'Acompanhamento de uma idosa', 'Atividades com uma criança', 'Cuidados a um cão', 'Apoio doméstico e cuidado do lar'];
let current = 0, paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
const buttons = [...document.querySelectorAll('[data-slide]')], photo = document.querySelector('.hero-photo img'), pause = document.querySelector('#pause');
function slide(i) {
  current = i;
  photo.src = i===0?'assets/cuidados-mobile.jpg':'assets/'+pics[i]+'.jpg';
  photo.parentElement.querySelector('source').srcset = i===0?'assets/cuidados.jpg':'assets/'+pics[i]+'-desktop.jpg?v=14';
  photo.alt = alts[i];
  buttons.forEach((b, j) => b.setAttribute('aria-pressed', j===i));
}
buttons.forEach((b, i) => b.onclick = () => {
  slide(i);
  paused = true;
  pause.textContent = 'Reproduzir'
});
pause.textContent = paused?'Reproduzir':'Pausar';
pause.onclick = () => {
  paused = !paused;
  pause.textContent = paused?'Reproduzir':'Pausar'
};
setInterval(() => {
  if(!paused&&!document.hidden)slide((current+1)%5)
}, 5500);
if('IntersectionObserver' in window) {
  const obs = new IntersectionObserver(es => es.forEach(e => {
    if(e.isIntersecting) {
      e.target.classList.add('reveal');
      obs.unobserve(e.target)
    }
  }));
  document.querySelectorAll('section .service').forEach(e => obs.observe(e))
}
const requested = new URLSearchParams(location.search).get('area');
if(['Senior', 'Kids', 'Pets', 'Casa — Apoio doméstico'].includes(requested))choose(requested);
