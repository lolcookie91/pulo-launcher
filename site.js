const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');
if (menu && nav) {
  menu.hidden = false;
  function toggleMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
  nav.onclick = () => toggleMenu(false);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      toggleMenu(false);
      menu.focus();
    }
  });
  function closeOutside(event) {
    if (nav.classList.contains('open') && !nav.contains(event.target) && !menu.contains(event.target)) toggleMenu(false);
  }
  document.addEventListener('click', closeOutside);
  document.addEventListener('focusin', closeOutside);
}

const slides = document.querySelector('.slides');
if (slides) {
  const scenes = ['sunset', 'night', 'snow', 'garage', 'crew', 'noir', 'winter', 'autumn', 'landscape'];
  const art = document.querySelector('.art');
  const progress = slides.querySelector('.track i');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let scene = 0;
  let request = 0;
  slides.querySelector('.scene-count').textContent = String(scenes.length).padStart(2, '0');
  progress.style.width = `${100 / scenes.length}%`;
  slides.hidden = false;
  async function move(direction) {
    const current = ++request;
    scene = (scene + direction + scenes.length) % scenes.length;
    const next = new Image();
    next.src = `assets/${scenes[scene]}.webp`;
    next.alt = '';
    next.dataset.scene = scenes[scene];
    try { await next.decode(); } catch { return; }
    if (current !== request) return;
    const previous = art.lastElementChild;
    art.append(next);
    slides.querySelector('span').textContent = String(scene + 1).padStart(2, '0');
    progress.style.transform = `translateX(${scene * 100}%)`;
    if (motion.matches) {
      await next.animate([{opacity: 0, transform: 'scale(1.035)'}, {opacity: 1, transform: 'scale(1)'}],
        {duration: 580, easing: 'ease-out'}).finished;
    }
    previous.remove();
  }
  slides.querySelectorAll('button').forEach((button, index) => {
    button.onclick = () => move(index ? 1 : -1);
  });
  let start;
  const hero = document.querySelector('.hero');
  hero.addEventListener('touchstart', event => { start = event.touches.length === 1 ? event.touches[0] : null; }, { passive: true });
  hero.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const delta = start.clientX - end.clientX;
    if (Math.abs(delta) > 55 && Math.abs(delta) > 2 * Math.abs(start.clientY - end.clientY)) move(Math.sign(delta));
    start = null;
  }, { passive: true });
}

const tabs = document.querySelector('.tabs');
if (tabs) {
  const buttons = [...tabs.querySelectorAll('[role="tab"]')];
  function activate(selected) {
    for (const button of buttons) {
      const active = button === selected;
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
      document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
    }
  }
  tabs.hidden = false;
  activate(buttons[0]);
  buttons.forEach((button, index) => {
    button.onclick = () => activate(button);
    button.onkeydown = event => {
      const last = buttons.length - 1;
      let next;
      switch (event.key) {
        case 'ArrowLeft': next = index === 0 ? last : index - 1; break;
        case 'ArrowRight': next = index === last ? 0 : index + 1; break;
        case 'Home': next = 0; break;
        case 'End': next = last; break;
        default: return;
      }
      event.preventDefault();
      activate(buttons[next]);
      buttons[next].focus();
    };
  });
  const dialog = document.querySelector('dialog');
  if (dialog && dialog.showModal) {
    for (const preview of document.querySelectorAll('.preview')) {
      preview.setAttribute('aria-haspopup', 'dialog');
      preview.onclick = event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const image = dialog.querySelector('img');
        image.src = preview.href;
        image.alt = preview.querySelector('img').alt;
        dialog.showModal();
      };
    }
    dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
  }
}

function openLinkedAnswer() {
  const answer = document.getElementById(location.hash.slice(1));
  if (answer instanceof HTMLDetailsElement) answer.open = true;
}
openLinkedAnswer();
window.addEventListener('hashchange', openLinkedAnswer);
