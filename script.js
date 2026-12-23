/* ==========================================================
   César Medina Tineo — Portada
   Publicaciones en dos pestañas: Investigación y Opinión.
   Cada lista muestra las entradas de data/posts.json cuyo
   `type` coincide con su atributo data-type.
   ========================================================== */

const POSTS_URL = './data/posts.json';

const isExternal = url => /^https?:\/\//i.test(url || '');
const isPdf = url => /\.pdf(?:$|[?#])/i.test(url || '');

const MONTHS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
];

// Fechas "YYYY-MM-DD": se leen del texto para no depender de zonas horarias.
// Opinión muestra el día ("23 de diciembre de 2026"); Investigación, mes y año ("Noviembre 2026").
const dateLabel = ({ date, type }) => {
  const [, y, m, d] = String(date || '').match(/^(\d{4})-(\d{2})-(\d{2})/) || [];
  const month = MONTHS[m - 1];
  if (!month) return '';
  return type === 'opinion'
    ? `${Number(d)} de ${month} de ${y}`
    : `${month[0].toUpperCase()}${month.slice(1)} ${y}`;
};

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/* -----------------------
   Render de publicaciones
   ----------------------- */
const renderWork = post => {
  const li = document.createElement('li');
  li.className = 'work';

  const newTab = isExternal(post.url) || isPdf(post.url);
  const attrs = newTab ? ' target="_blank" rel="noopener noreferrer"' : '';
  const kicker = [dateLabel(post), isPdf(post.url) ? 'PDF' : ''].filter(Boolean).join(' - ');

  li.innerHTML = `
    <p class="work-kicker">${escapeHtml(kicker)}</p>
    <h2 class="work-title"><a href="${encodeURI(post.url || '#')}"${attrs}>${escapeHtml(post.title)}</a></h2>
    ${post.description ? `<p class="work-desc">${escapeHtml(post.description)}</p>` : ''}
  `;
  return li;
};

const renderLists = posts => {
  const byDateDesc = (a, b) => String(b.date).localeCompare(String(a.date));

  document.querySelectorAll('.work-list').forEach(list => {
    const items = posts.filter(p => p.type === list.dataset.type).sort(byDateDesc);
    list.replaceChildren(...items.map(renderWork));
    list.parentElement.querySelector('.empty').hidden = items.length > 0;
  });
};

/* -----------------------
   Pestañas
   La dirección recuerda la pestaña abierta (#investigacion, #opinion),
   así el botón Atrás y los enlaces de los artículos vuelven a ella.
   ----------------------- */
const initTabs = () => {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const hashOf = tab => tab.id.replace('tab-', '#');

  const select = tab => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  };

  const open = tab => {
    select(tab);
    history.replaceState(null, '', hashOf(tab));
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => open(tab));
    tab.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const step = e.key === 'ArrowRight' ? 1 : tabs.length - 1;
      const next = tabs[(i + step) % tabs.length];
      open(next);
      next.focus();
    });
  });

  const requested = tabs.find(tab => hashOf(tab) === location.hash);
  if (requested) select(requested);
  return Boolean(requested);
};

/* -----------------------
   Init
   ----------------------- */
const init = async () => {
  document.getElementById('year').textContent = new Date().getFullYear();
  const tabRequested = initTabs();

  let posts = [];
  try {
    const res = await fetch(POSTS_URL, { cache: 'no-store' });
    posts = await res.json();
  } catch (e) {
    console.error('Error cargando publicaciones:', e);
  }
  renderLists(posts);

  if (tabRequested) {
    document.getElementById('publicaciones').scrollIntoView({ behavior: 'instant' });
  }
};

document.addEventListener('DOMContentLoaded', init);
