// This page also works from a GitHub Pages project subdirectory.
const header = document.querySelector('.topbar');
const menu = document.querySelector('.menu-btn');
const nav = document.querySelector('#navigation');
const links = Array.from(nav.querySelectorAll('a'));
const sections = links.map(link => document.querySelector(link.hash));
document.querySelector('#year').textContent = new Date().getFullYear();

function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menu.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
}

menu.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  toggleMenu(open);
  if (open) nav.querySelector('[aria-current]').focus({preventScroll: true});
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target) && nav.classList.contains('open')) toggleMenu(false);
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target) && nav.classList.contains('open')) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width: 800px)').addEventListener('change', () => toggleMenu(false));

let pending = false;
function setActiveSection() {
  pending = false;
  const marker = header.offsetHeight + Math.min(180, window.innerHeight * .25);
  let selected = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= marker) selected = index;
  });
  if (Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2) {
    selected = sections.length - 1;
  }
  header.classList.toggle('solid', scrollY > 10);
  links.forEach((link, i) => {
    if (i === selected) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
function requestUpdate() {
  if (!pending) requestAnimationFrame(setActiveSection);
  pending = true;
}
window.addEventListener('scroll', requestUpdate, {passive: true});
window.addEventListener('resize', requestUpdate);
window.addEventListener('load', setActiveSection);
setActiveSection();

const projects = Array.from(document.querySelectorAll('.project'));
const filters = document.querySelector('.filters');
filters.hidden = false;
filters.addEventListener('click', event => {
  const chosen = event.target.closest('button');
  if (!chosen) return;
  const category = chosen.dataset.filter;
  filters.querySelectorAll('button').forEach(button => {
    button.setAttribute('aria-pressed', String(button === chosen));
  });
  let visible = 0;
  projects.forEach(project => {
    project.hidden = category !== 'all' && !project.dataset.category.split(' ').includes(category);
    if (!project.hidden) visible++;
  });
  document.querySelector('#results').textContent = visible + (visible === 1 ? ' project' : ' projects');
  requestUpdate();
});

const modal = document.querySelector('#case-study');
const source = modal.querySelector('.case-source');
projects.forEach(project => {
  const open = project.querySelector('.read');
  open.hidden = false;
  open.addEventListener('click', () => {
    modal.querySelector('#case-title').textContent = project.querySelector('h3').textContent;
    const cover = project.querySelector('img').cloneNode();
    cover.loading = 'eager';
    modal.querySelector('.case-cover').replaceChildren(cover);
    modal.querySelector('.case-body').replaceChildren(project.querySelector('template').content.cloneNode(true));
    source.replaceChildren();
    const repo = project.querySelector('.repo');
    if (repo) {
      const link = repo.cloneNode(true);
      link.removeAttribute('aria-label');
      link.className = 'btn secondary';
      link.append('View on GitHub');
      source.append(link);
    }
    modal.showModal();
    modal.scrollTop = 0;
  });
});
modal.querySelector('.close').addEventListener('click', () => modal.close());
modal.addEventListener('click', event => {
  if (event.target !== modal) return;
  const rect = modal.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
});

const copy = document.querySelector('#copy-email');
const address = document.querySelector('.mail-address a');
const notice = document.querySelector('.copy-note');
let clearNotice;
copy.hidden = false;
copy.addEventListener('click', async () => {
  clearTimeout(clearNotice);
  try {
    await navigator.clipboard.writeText(address.textContent);
    copy.querySelector('use').setAttribute('href', '#check');
    notice.textContent = 'Email copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(address);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    notice.textContent = 'Email selected. Copy to clipboard.';
  }
  clearNotice = setTimeout(() => {
    copy.querySelector('use').setAttribute('href', '#copy');
    notice.textContent = '';
  }, 2800);
});

// The art stretches to fit each viewport. Keep the chart markers circular.
const trend = document.querySelector('.trend');
if ('ResizeObserver' in window) {
  new ResizeObserver(([entry]) => {
    const {width, height} = entry.contentRect;
    if (!width || !height) return;
    const radius = Math.max(0.55, width / 2061);
    trend.style.setProperty('--point-x', radius * 2061 / width);
    trend.style.setProperty('--point-y', radius * 763 / height);
  }).observe(trend);
}
