// GitHub counts requests for each installer, including updates and repeat downloads.
const repo = document.currentScript.dataset.repo;
const refresh = document.querySelector('#stat-refresh');
const status = document.querySelector('#stat-status');
const gauge = document.querySelector('[data-gauge]');
const format = new Intl.NumberFormat('ru-RU');
const percent = new Intl.NumberFormat('ru-RU', { style: 'percent', maximumFractionDigits: 1 });
const date = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'short', timeStyle: 'short' });

async function fetchCounts() {
  const versions = new Map();
  const signal = AbortSignal.timeout(12000);
  for (let page = 1; ; page++) {
    const response = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=100&page=${page}`, {
      signal, cache: 'no-store', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
    });
    if (!response.ok) throw Error(`GitHub ${response.status}`);
    for (const release of await response.json()) {
      const version = /^v(\d+\.\d+\.\d+)$/.exec(release.tag_name)?.[1];
      if (!version || release.draft || release.prerelease) continue;
      const url = `https://github.com/${repo}/releases/download/v${version}/PULO-Setup-${version}-x64.exe`;
      const asset = release.assets.find(item => item.browser_download_url === url && item.state === 'uploaded');
      if (!asset) continue;
      const downloads = asset.download_count;
      const publishedAt = Date.parse(release.published_at);
      if (!Number.isSafeInteger(downloads) || downloads < 0 || !Number.isFinite(publishedAt)) throw Error('Invalid release data');
      versions.set(version, { version, downloads, publishedAt });
    }
    if (!response.headers.get('link')?.includes('rel="next"')) break;
  }
  if (!versions.size) throw Error('No published installers');
  return [...versions.values()].sort((a, b) => b.publishedAt - a.publishedAt);
}

function paint(releases) {
  const total = releases.reduce((sum, item) => sum + item.downloads, 0);
  if (gauge) {
    const step = Number(gauge.dataset.gauge);
    const goal = Math.max(1, Math.ceil(total / step)) * step;
    document.querySelector('[data-total]').textContent = format.format(total);
    document.querySelector('[data-goal]').textContent = format.format(goal);
    gauge.style.width = `${total / goal * 100}%`;
    document.querySelector('.counter').title = 'Все загрузки установщика по данным GitHub Releases';
    return;
  }
  document.querySelector('#stat-total').textContent = format.format(total);
  document.querySelector('#stat-versions').textContent = format.format(releases.length);
  document.querySelector('#stat-updated').textContent = date.format(new Date());
  const template = document.querySelector('#stat-bar');
  const rows = releases.map(({version, downloads}) => {
    const row = template.content.firstElementChild.cloneNode(true);
    const share = total ? downloads / total : 0;
    row.querySelector('span').textContent = `v${version}`;
    row.querySelector('strong').textContent = format.format(downloads);
    row.querySelector('small').textContent = percent.format(share);
    row.querySelector('i').style.width = `${share * 100}%`;
    return row;
  });
  document.querySelector('#stat-bars').replaceChildren(...rows);
  status.textContent = 'Данные получены из GitHub Releases.';
}

async function updateCounts() {
  if (refresh) {
    refresh.disabled = true;
    status.textContent = 'Запрашиваем статистику GitHub…';
  }
  try {
    paint(await fetchCounts());
  } catch {
    if (status) status.textContent = 'GitHub не ответил. Показаны сохранённые данные.';
  } finally {
    if (refresh) refresh.disabled = false;
  }
}
if (refresh) {
  refresh.hidden = false;
  refresh.addEventListener('click', updateCounts);
}
updateCounts();
