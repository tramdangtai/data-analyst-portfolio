/* Portfolio - Tram Dang Tai
   Static, JSON-driven, bilingual (vi / en).
   Vietnamese files: data/<name>.json
   English files:    data/<name>.en.json  (falls back to Vietnamese if absent)
*/

const I18N = {
  vi: {
    about: 'Về mình',
    projects: 'Dự án',
    certs: 'Chứng chỉ',
    posts: 'Bài viết',
    contact: 'Liên hệ',
    period: 'Thời gian: Từ',
    to: 'đến',
    technical: 'Kỹ thuật',
    soft: 'Kỹ năng mềm',
    company: 'Công ty / Khách hàng',
    viewProject: 'Xem repo / chi tiết dự án',
    noLink: 'Nội bộ công ty, không có bản công khai',
    viewCert: 'Xem chứng chỉ',
    postsNote: '',
    locale: 'vi-VN'
  },
  en: {
    about: 'About',
    projects: 'Projects',
    certs: 'Certificates',
    posts: 'Writing',
    contact: 'Contact',
    period: 'Period: From',
    to: 'to',
    technical: 'Technical',
    soft: 'Soft skills',
    company: 'Company / Customer',
    viewProject: 'View project repo / detail',
    noLink: 'Internal company work, no public artifact',
    viewCert: 'View certificate',
    postsNote: 'These posts are written in Vietnamese.',
    locale: 'en-GB'
  }
};

const LANG_KEY = 'portfolio-lang';

function getLang() {
  let saved = null;
  try { saved = localStorage.getItem(LANG_KEY); } catch (e) { /* private mode */ }
  if (saved === 'vi' || saved === 'en') return saved;
  const nav = (navigator.language || 'en').toLowerCase();
  return nav.startsWith('vi') ? 'vi' : 'en';
}

function setLang(lang) {
  try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* private mode */ }
  render(lang);
}

/* Which data files actually have an English version on disk.
   certs and posts are deliberately not translated: certificate titles are
   course names, and posts are the original Vietnamese LinkedIn text. */
const TRANSLATED = new Set(['profile', 'projects']);

async function loadJSON(name, lang) {
  const bust = '?v=' + Date.now();
  const useEn = lang === 'en' && TRANSLATED.has(name);
  const res = await fetch(`data/${name}${useEn ? '.en' : ''}.json${bust}`);
  return res.json();
}

async function render(lang) {
  const t = I18N[lang];
  document.documentElement.lang = lang;

  document.querySelectorAll('.lang-switch button').forEach(b => {
    b.classList.toggle('active', b.dataset.lang === lang);
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  });

  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t[el.dataset.i18n];
  });

  const profile = await loadJSON('profile', lang);
  document.getElementById('name').innerText = profile.name;
  document.getElementById('headline').innerText = profile.headline;
  document.getElementById('summary').innerHTML = profile.summary;

  const projects = await loadJSON('projects', lang);
  window.PROJECTS = projects;
  renderProjects(projects, t);

  const certs = await loadJSON('certs', lang);
  renderCerts(certs, t);

  const posts = await loadJSON('posts', lang);
  document.getElementById('posts-note').textContent = t.postsNote;
  renderPosts(posts, t);

  renderContact(profile.contacts);
}

function renderProjects(projects, t) {
  const container = document.getElementById('project-list');
  container.innerHTML = projects.map(p => `
<div class="project-card">
<h3>${p.title}</h3>
<h4>${t.period} ${p.start} ${t.to} ${p.end}</h4>
<hr>
<p>${p.description}</p>
<hr>
<p><strong>${t.technical}:</strong> ${(p.skills?.technical || []).join(', ')}</p>
<p><strong>${t.soft}:</strong> ${(p.skills?.soft || []).join(', ')}</p>
<p><strong>${t.company}:</strong> ${p.company_customer}</p>
${p.link ? `<p><a href="${p.link}" target="_blank" rel="noopener">${t.viewProject}</a></p>` : `<p class="no-link">${t.noLink}</p>`}
</div>
`).join('');
}

function renderCerts(certs, t) {
  const container = document.getElementById('cert-list');

  container.innerHTML = certs.map(c => {
    const skillsHTML = Array.isArray(c.skills) && c.skills.length
      ? `<div class="cert-skills">${c.skills.map(s => `<span class="cert-skill">${escapeHtml(s)}</span>`).join('')}</div>`
      : '';

    return `
      <div class="cert-card">
        <h3 class="cert-title">${escapeHtml(c.title)}</h3>
        <div class="cert-provider">${escapeHtml(c.provider)}</div>

        <div class="cert-meta">
          ${c.date ? `<span>${new Date(c.date).toLocaleDateString(t.locale)}</span>` : ''}
        </div>

        ${skillsHTML}

        ${c.url ? `<a class="cert-link" href="${c.url}" target="_blank" rel="noopener">${t.viewCert}</a>` : ''}
      </div>
    `;
  }).join('');
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderPosts(posts, t) {
  const container = document.getElementById('post-list');

  container.innerHTML = posts.map(p => `
    <div class="post-card">
      <h3 class="post-title">
        <a href="${p.url}" target="_blank" rel="noopener">${escapeHtml(p.title)}</a>
      </h3>

      <div class="post-meta">
        ${p.date ? `<span>${new Date(p.date).toLocaleDateString(t.locale)}</span>` : ''}
        ${p.platform ? `<span class="post-platform">${escapeHtml(p.platform)}</span>` : ''}
      </div>
    </div>
  `).join('');
}

function renderContact(contacts) {
  const wrap = document.getElementById('contact-icons');

  wrap.innerHTML = `
    <a href="mailto:${contacts.email}" class="contact-item" title="Email">
      <img src="https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/gmail.svg" alt="Email"/>
    </a>

    <a href="${contacts.linkedin}" target="_blank" rel="noopener" class="contact-item" title="LinkedIn">
      <img src="https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/linkedin.svg" alt="LinkedIn"/>
    </a>

    <a href="${contacts.facebook}" target="_blank" rel="noopener" class="contact-item" title="Facebook">
      <img src="https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/facebook.svg" alt="Facebook"/>
    </a>

    <a href="${contacts.github}" target="_blank" rel="noopener" class="contact-item" title="GitHub">
      <img src="https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/github.svg" alt="GitHub"/>
    </a>
  `;
}

document.querySelectorAll('.lang-switch button').forEach(b => {
  b.addEventListener('click', () => setLang(b.dataset.lang));
});

render(getLang());
