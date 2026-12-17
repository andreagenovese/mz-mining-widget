// Mining widget per Macchina Zero (non ufficiale). Licenza MIT.
// Osserva soltanto: intercetta le risposte di /reading e /visit e il worker
// proof.js che la pagina usa già. Non invia richieste proprie.
(() => {
  if (window.__mzWidget) return;
  window.__mzWidget = true;

  const NEED = 600;            // secondi di lettura attiva per una ricompensa
  const IDLE_MS = 90000;       // oltre questo la pagina smette di contare
  const KEY = 'mzw:state';
  const utcDay = () => new Date().toISOString().slice(0, 10);

  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };

  const st = Object.assign(
    { active: 0, day: utcDay(), minedToday: 0, last: null, bits: null, solveSec: null, collapsed: false },
    load()
  );
  const ui = { phase: null, round: 0, rounds: 0 };
  let activity = Date.now();
  let lastLength = 0;
  let root, ringFg, icon, titleEl, subEl, popEl, flashTimer;

  // Sincronizza lo stato tra più schede aperte.
  window.addEventListener('storage', e => {
    if (e.key === KEY) { Object.assign(st, load()); render(); }
  });

  // ---- Hook su fetch: /reading (sfida) e /visit (consegna) ----
  const origFetch = window.fetch;
  window.fetch = async function (input) {
    const res = await origFetch.apply(this, arguments);
    try {
      const path = new URL(String(input?.url ?? input), location.href).pathname;
      if (path === '/reading' && res.status === 200) {
        res.clone().json().then(c => {
          st.bits = c.Bits;
          ui.rounds = Number(c.Rounds) || 0;
          st.active = NEED;
          save(); render();
        }).catch(() => {});
      } else if (path === '/visit') {
        ui.phase = null;
        if (res.ok) {
          const earned = Number(res.headers.get('X-Streetcred-Earned') || 0);
          st.active = 0;
          st.last = Date.now();
          st.minedToday += earned;
          save();
          flash(earned > 0 ? '+' + earned : '+0', 'ok');
        } else {
          flash('Rifiutata', 'err');
        }
        render();
      }
    } catch {}
    return res;
  };

  // ---- Hook sul worker del proof-of-work ----
  const OrigWorker = window.Worker;
  window.Worker = class extends OrigWorker {
    constructor(url, opts) {
      super(url, opts);
      if (!String(url).includes('proof.js')) return;
      const t0 = performance.now();
      ui.phase = 'mining'; ui.round = 0; render();
      this.addEventListener('message', ({ data }) => {
        if (data.round) { ui.round = data.round; render(); }
        if (data.proof) {
          st.solveSec = (performance.now() - t0) / 1000;
          save();
          ui.phase = 'sending'; render();
        }
      });
      this.addEventListener('error', () => { ui.phase = null; render(); });
    }
  };

  // ---- Attività (stessi criteri della pagina) ----
  for (const ev of ['pointerdown', 'focusin', 'scroll', 'visibilitychange', 'input']) {
    document.addEventListener(ev, () => { activity = Date.now(); }, { passive: true, capture: true });
  }

  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const ago = t => {
    const m = Math.round((Date.now() - t) / 60000);
    return m < 1 ? 'adesso' : m < 60 ? `${m} min fa` : `${Math.floor(m / 60)} h ${m % 60} min fa`;
  };

  function readPage() {
    const visit = document.querySelector('#visit');
    const balEl = document.querySelector('[data-balance]');
    const bal = balEl ? parseInt(balEl.textContent, 10) : NaN;
    const limit = visit ? Number(visit.dataset.limit) - Number(visit.dataset.held || 0) : NaN;
    return { visit, bal, limit };
  }

  function tick() {
    if (st.day !== utcDay()) { st.day = utcDay(); st.minedToday = 0; save(); }
    const len = document.activeElement?.textLength || 0;
    if (len && len !== lastLength) activity = Date.now();
    lastLength = len;

    const { visit, bal, limit } = readPage();
    if (visit && !document.hidden && Date.now() - activity <= IDLE_MS &&
        !ui.phase && !(bal >= limit) && st.active < NEED) {
      Object.assign(st, { active: load().active ?? st.active }); // evita doppio conteggio tra schede
      st.active = Math.min(NEED, st.active + 1);
      save();
    }
    render();
  }

  function flash(text, kind) {
    if (!root) return;
    popEl.textContent = text;
    root.classList.remove('mzw-flash-ok', 'mzw-flash-err');
    void root.offsetWidth; // riavvia l'animazione
    root.classList.add(kind === 'ok' ? 'mzw-flash-ok' : 'mzw-flash-err');
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => root.classList.remove('mzw-flash-ok', 'mzw-flash-err'), 2600);
  }

  const R = 16, CIRC = 2 * Math.PI * R;
  const ICONS = { guest: '○', idle: '❚❚', reading: '◔', ready: '⧗', mining: '⛏', cap: '■' };

  function render() {
    if (!root) return;
    const { visit, bal, limit } = readPage();
    let state, title, sub, frac = 0;

    if (!visit) {
      state = 'guest'; title = 'Nessun mining'; sub = 'Non sei loggato';
    } else {
      sub = `Saldo ${isNaN(bal) ? '?' : bal} · minati oggi +${st.minedToday}`;
      if (ui.phase === 'mining') {
        state = 'mining'; frac = ui.rounds ? ui.round / ui.rounds : 0;
        title = `Mining… round ${ui.round}/${ui.rounds || '?'}`;
      } else if (ui.phase === 'sending') {
        state = 'mining'; frac = 1; title = 'Invio della prova…';
      } else if (bal >= limit) {
        state = 'cap'; frac = 1; title = 'Saldo al limite'; sub = `Saldo ${bal}/${limit}: mining in pausa`;
      } else if (Date.now() - activity > IDLE_MS) {
        state = 'idle'; frac = st.active / NEED; title = 'In pausa: scorri o clicca';
      } else if (st.active >= NEED) {
        state = 'ready'; frac = 1; title = 'In attesa del server…';
      } else {
        state = 'reading'; frac = st.active / NEED; title = `Lettura ${fmt(st.active)} / 10:00`;
      }
    }

    root.dataset.state = state;
    root.classList.toggle('mzw-collapsed', !!st.collapsed);
    ringFg.setAttribute('stroke-dashoffset', String(CIRC * (1 - Math.max(0, Math.min(1, frac)))));
    icon.textContent = ICONS[state];
    titleEl.textContent = title;
    subEl.textContent = sub;
    root.title = [
      'Mining widget non ufficiale (clic per ridurre/espandere)',
      st.bits != null ? `Difficoltà: bits=${st.bits}` : null,
      st.solveSec != null ? `Ultimo puzzle risolto in ${st.solveSec.toFixed(1)} s` : null,
      st.last ? `Ultima ricompensa: ${ago(st.last)}` : null,
      'Il tempo di lettura è una stima locale: decide il server.'
    ].filter(Boolean).join('\n');
  }

  function build() {
    const svgNS = 'http://www.w3.org/2000/svg';
    root = document.createElement('div');
    root.id = 'mzw';

    const ring = document.createElement('div');
    ring.className = 'mzw-ring';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 40 40');
    const bg = document.createElementNS(svgNS, 'circle');
    ringFg = document.createElementNS(svgNS, 'circle');
    for (const c of [bg, ringFg]) {
      c.setAttribute('cx', '20'); c.setAttribute('cy', '20'); c.setAttribute('r', String(R));
      c.setAttribute('fill', 'none'); c.setAttribute('stroke-width', '3.5');
    }
    bg.setAttribute('class', 'mzw-ring-bg');
    ringFg.setAttribute('class', 'mzw-ring-fg');
    ringFg.setAttribute('stroke-dasharray', String(CIRC));
    ringFg.setAttribute('stroke-linecap', 'round');
    ringFg.setAttribute('transform', 'rotate(-90 20 20)');
    svg.append(bg, ringFg);
    icon = document.createElement('span');
    icon.className = 'mzw-icon';
    ring.append(svg, icon);

    const body = document.createElement('div');
    body.className = 'mzw-body';
    titleEl = document.createElement('div'); titleEl.className = 'mzw-title';
    subEl = document.createElement('div'); subEl.className = 'mzw-sub';
    body.append(titleEl, subEl);

    popEl = document.createElement('div');
    popEl.className = 'mzw-pop';

    root.append(ring, body, popEl);
    root.addEventListener('click', () => { st.collapsed = !st.collapsed; save(); render(); });
    document.body.append(root);
    render();
    setInterval(tick, 1000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
