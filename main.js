/* The public repository that holds the releases. */
const REPO = 'uu-mimos/MIMOS-Tools';
const RELEASES = `https://github.com/${REPO}/releases`;

/* ---------- downloads ----------
   Every button links to the releases page. When GitHub answers, a button gets the direct link to
   the newest file whose name matches its system. New files are found by their names, so nothing
   has to be changed here after a release:
     Windows  a name with "windows"        macOS  a name with "mac"
     Ubuntu   a name with "ubuntu" or "linux"     examples  a name with "projects"            */
const FILES = {
  windows: /windows.*\.zip$/i,
  macos: /mac.*\.zip$/i,
  ubuntu: /(ubuntu|linux).*\.zip$/i,
  projects: /projects.*\.zip$/i
};

function setUpDownloads() {
  document.querySelectorAll('[data-releases-link]').forEach(a => { a.href = RELEASES; });
  const cards = [...document.querySelectorAll('[data-file]')];
  if (!cards.length) return;

  const agent = navigator.userAgent;
  const mine = /Windows/i.test(agent) ? 'windows' : /Mac OS X|Macintosh/i.test(agent) && !/iPhone|iPad/i.test(agent) ? 'macos'
    : /Linux/i.test(agent) && !/Android/i.test(agent) ? 'ubuntu' : '';
  cards.filter(c => c.dataset.file === mine).forEach(c => c.classList.add('yours'));
  cards.forEach(c => { c.querySelector('a.btn').href = RELEASES; });

  fetch(`https://api.github.com/repos/${REPO}/releases?per_page=20`)
    .then(answer => answer.ok ? answer.json() : Promise.reject(answer.status))
    .then(releases => {
      const assets = releases.filter(r => !r.draft).flatMap(r => r.assets)
        .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
      cards.forEach(card => {
        const asset = assets.find(a => FILES[card.dataset.file].test(a.name));
        const file = card.querySelector('.file');
        if (asset) {
          card.querySelector('a.btn').href = asset.browser_download_url;
          file.textContent = `${asset.name}, ${Math.round(asset.size / 1e6)} MB`;
        } else {
          file.textContent = 'Not in the current release yet. The button opens the list of releases.';
        }
      });
    })
    .catch(() => { /* the buttons still open the releases page */ });
}

/* ---------- click a screenshot to enlarge it ---------- */
function setUpZoom() {
  const images = document.querySelectorAll('.shot img');
  if (!images.length || !window.HTMLDialogElement) return;

  const box = document.createElement('dialog');
  box.className = 'zoom';
  box.innerHTML = '<button class="close" type="button" aria-label="Close">×</button><img alt=""><p></p>';
  document.body.append(box);
  const [large, text] = [box.querySelector('img'), box.querySelector('p')];
  box.addEventListener('click', event => { if (event.target !== large) box.close(); });

  images.forEach(image => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `Enlarge: ${image.alt}`);
    image.replaceWith(button);
    button.append(image);
    button.addEventListener('click', () => {
      large.src = image.currentSrc || image.src;
      large.alt = image.alt;
      text.textContent = button.closest('.shot').querySelector('figcaption')?.textContent ?? '';
      box.showModal();
    });
  });
}

setUpDownloads();
setUpZoom();
