const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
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

const scenes = ['sunset', 'autumn', 'landscape'];
let scene = 0;
document.querySelectorAll('.slides button').forEach((button, index) => {
  button.onclick = () => {
    scene = (scene + (index ? 1 : -1) + scenes.length) % scenes.length;
    document.querySelector('.art img').src = `assets/${scenes[scene]}.webp`;
    document.querySelector('.slides span').textContent = `0${scene + 1}`;
    document.querySelector('.track i').style.transform = `translateX(${scene * 100}%)`;
  };
});

const choices = document.querySelectorAll('.choices button');
const preview = document.querySelector('.preview img');
const dialog = document.querySelector('dialog');
for (const choice of choices) {
  choice.onclick = () => {
    for (const other of choices) other.setAttribute('aria-pressed', String(choice === other));
    preview.src = `assets/${choice.dataset.screen}.webp`;
    preview.alt = choice.querySelector('b').textContent;
  };
}
document.querySelector('.preview').onclick = () => {
  const image = dialog.querySelector('img');
  image.src = preview.src;
  image.alt = preview.alt;
  dialog.showModal();
};
dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
