(() => {
  // Frames are screenshots of the app (360 x 720) with fictional data. hot = the real button in the picture,
  // in percent [left, top, width, height]; f = the height to centre when the phone is lower than the picture;
  // img = same picture as another frame.
  const frames = {
    '1a': {f: .4, alt: 'Startseite: Schön, dass du wieder da bist. 8 neue Stellen, 3 passen gut. Nächster Schritt: Neue Stellen ansehen.', hint: 'Tippen Sie auf „Durchgehen“', hot: [['Durchgehen', '2a', [10.28, 54.02, 46.11, 6.67]]]},
    '2a': {f: .42, alt: 'Karte: AI Solutions Engineer bei Fjordfalter Systeme, Köln, 86 Punkte. LLM, Agents und Prototyping passen, Kubernetes fehlt.', hint: 'Drehen Sie die Karte um', hot: [['Karte umdrehen', '2b', [43.33, 69.86, 13.33, 6.67]]]},
    '2b': {f: .42, alt: 'Rückseite der Karte: Vollzeit, heute erschienen, Gehalt 60.000 bis 72.000 Euro, Industriesoftware, Köln.', hint: 'Und wieder nach vorn', hot: [['Zur Vorderseite', '2a', [43.33, 69.86, 13.33, 6.67]]]},
    '3a': {f: .56, alt: 'Stelle mit Passung 86. Hast du: LLM, Agents, Prototyping, Workshops, RAG, Python, REST APIs. Fehlt in deinem Profil: Kubernetes.', hint: 'Öffnen Sie die Rechnung', hot: [['Wie die Zahl entsteht', '3b', [6.94, 68.86, 53.33, 4.44]]]},
    '3b': {f: .52, alt: 'Aufgeklappte Rechnung mit Punkten für Rolle, Titel, sieben Skills, Arbeitsort, Level und Sprache. Kubernetes fehlt und kostet zwei Punkte.', hint: 'Was sagt die Anzeige dazu?', hot: [['Weiter zur Anzeige', '3c']]},
    '3c': {f: .7, alt: 'Anzeigentext mit gelb markiertem Wort: Kubernetes ist ein Plus, keine Voraussetzung. Darunter Passt nicht, Bewerben und Merken.', hint: 'Alex will sich bewerben', hot: [['Bewerben', '3d', [35.18, 80.52, 29.63, 6.11]]]},
    '3d': {f: .7, alt: 'Dieselbe Anzeige, Bewerben ist ausgewählt.', hint: 'Entschieden'},
    '4a': {f: .4, alt: 'Bewerbung ohne Anschreiben. Schreiboptionen: KI und Prototypen, 2 Projekte, Claude. Knopf: Entwurf anfragen.', hint: 'Welche Projekte kommen hinein?', hot: [['Schreiboptionen', '4b', [4.72, 34.86, 90.56, 9]]]},
    '4b': {f: .8, alt: 'Auswahl der Projekte: Service-Assistent und Anbindung an das Ticketsystem sind angehakt, der Onlineshop nicht.', hint: 'Zwei von drei sind gewählt', hot: [['Fertig', '4a2', [5.56, 91.11, 88.89, 6.11]]]},
    '4a2': {img: '4a', f: .7, alt: 'Bewerbung ohne Anschreiben, zwei Projekte sind gewählt. Knopf: Entwurf anfragen.', hint: 'Jetzt den Entwurf anfragen', hot: [['Entwurf anfragen', '4c', [26.67, 82.06, 46.67, 6.11]]]},
    '4c': {f: .55, alt: 'Hermes, der KI-Schreiber der App, schreibt einen Entwurf.', hint: 'Der Entwurf entsteht …', auto: '5a'},
    '5a': {f: .7, alt: 'Anschreiben, Version 1 von Hermes mit Claude. Ein Absatz lautet: Ich habe viel Erfahrung mit Schnittstellen.', hint: 'Tippen Sie auf den schwachen Satz', hot: [['Absatz ändern: Ich habe viel Erfahrung mit Schnittstellen.', '5b', [1.11, 76.25, 97.78, 6.5]]]},
    '5b': {f: .62, alt: 'Was soll sich ändern? Gewählt ist: konkreter. Hinweis: Nenn die Anbindung ans Ticketsystem.', hint: 'Der Wunsch steht. Markieren!', hot: [['Markieren', '5c', [5.56, 83.89, 88.89, 6.11]]]},
    '5c': {f: .74, alt: 'Der Satz ist mit dem Wunsch konkreter markiert. Unten der Knopf Überarbeiten.', hint: 'Jetzt darf die KI ran', hot: [['Überarbeiten', '5d', [4.44, 82.81, 50.83, 6.11]]]},
    '5d': {f: .58, alt: 'Vorschlag: Der alte Satz ist durchgestrichen. Neu: Für offene Fragen habe ich eine REST-API angebunden, die den Fall direkt ins Ticketsystem übergibt.', hint: 'Besser. Alex übernimmt', hot: [['Änderung übernehmen', '5e', [4.44, 71.13, 59.44, 6.11]]]},
    '5e': {f: .62, alt: 'Anschreiben, Version 2, mit dem neuen Satz.', hint: 'Version 2 steht, Version 1 bleibt'},
    '6a': {f: .5, alt: 'Jetzt bewerben: Der Versand an Firmen ist gesperrt. Möglich ist nur ein Test an sich selbst.', hint: 'Noch gesperrt. Alex gibt frei', hot: [['Im Profil freigeben', '6b', [9.17, 55.42, 35.28, 6.11]]]},
    '6b': {f: .52, alt: 'Einstellung Versand: Der Schalter für das Senden an Firmen ist aus.', hint: 'Legen Sie den Schalter um', hot: [['Senden an Firmen einschalten', '6c', [84.5, 56, 13, 4.4]]]},
    '6c': {f: .8, alt: 'Rückfrage: Senden an Firmen einschalten? Danach gehen Bewerbungen wirklich raus.', hint: 'Die App fragt nach', hot: [['Ja, einschalten', '6d', [5.56, 83.89, 88.89, 6.11]]]},
    '6d': {f: .5, alt: 'Jetzt bewerben: Der Knopf heißt nun Per E-Mail senden.', hint: 'Zurück bei der Bewerbung', hot: [['Per E-Mail senden', '6e', [9.17, 52.53, 53.89, 6.11]]]},
    '6e': {f: .8, alt: 'Letzte Rückfrage mit Empfänger, Absender, Betreff und Anhang.', hint: 'Ein letzter Blick, dann los', hot: [['Jetzt senden', '6f', [5.56, 83.89, 88.89, 6.11]]]},
    '6f': {f: .99, alt: 'Versandnachweis: gesendet am 17.12.2026 um 19:50 Uhr an jobs@fjordfalter.example, mit Lebenslauf und dem genauen Wortlaut.', hint: 'Zurück zum Start', hot: [['Start', '6g', [1.5, 91.4, 15.5, 7.2]]]},
    '6g': {f: .99, alt: 'Startseite: Ziel geschafft, 2 von 2 Bewerbungen in dieser Woche.', hint: 'Wochenziel geschafft'}
  };
  const src = id => `job-radar-material/abend-${frames[id].img || id}.webp`;
  const root = document.documentElement;
  const story = document.querySelector('.band');
  const stage = story.querySelector('.stage');
  const status = document.querySelector('#story-status');
  const scenes = [...story.querySelectorAll('.scene')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // One small player per phone. It works the same in its scene and in the sticky stage.
  const players = scenes.map(scene => {
    const phone = scene.querySelector('.phone');
    const view = phone.querySelector('.view');
    const pan = phone.querySelector('.pan');
    const caption = phone.querySelector('figcaption');
    const first = phone.dataset.start;
    const back = Object.assign(document.createElement('button'), {className: 'back', type: 'button', title: 'Schritt zurück', innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 5l-7 7 7 7M3 12h18"/></svg>'});
    back.setAttribute('aria-label', 'Schritt zurück');
    const hint = document.createElement('span');
    caption.replaceChildren(back, hint);
    let path = [first], timer;

    const load = id => { const img = new Image(720, 1440); img.src = src(id); return img.decode().catch(() => {}).then(() => img); };
    const next = frame => [...(frame.hot || []).map(h => h[1]), ...(frame.auto ? [frame.auto] : [])];
    const preload = () => next(frames[path.at(-1)]).forEach(id => { new Image().src = src(id); });

    // Which part of the picture the window shows: centred on f, moved just far enough that the tap target is inside.
    function frameView() {
      const {f, hot} = frames[path.at(-1)];
      const share = view.clientHeight / (view.clientWidth * 2);
      if (!share) return;
      let y = f - share / 2;
      const box = hot?.[0][2];
      if (box) y = Math.min(Math.max(y, (box[1] + box[3]) / 100 + .03 - share), box[1] / 100 - .03);
      pan.style.setProperty('--y', Math.max(0, Math.min(y, 1 - share)));
    }
    new ResizeObserver(frameView).observe(view);

    function controls(id, focus) {
      const frame = frames[id];
      frameView();
      phone.querySelectorAll('.hot').forEach(h => h.remove());
      for (const [label, to, box] of frame.hot || []) {
        const hot = document.createElement('button');
        hot.type = 'button';
        hot.onclick = () => go(to);
        if (box) {
          hot.className = box[3] > 6.2 && box[2] > 60 ? 'hot block' : 'hot';
          hot.setAttribute('aria-label', label);
          ['left', 'top', 'width', 'height'].forEach((side, i) => { hot.style[side] = box[i] + '%'; });
          pan.append(hot);
        } else {
          hot.className = 'hot down';
          hot.innerHTML = `${label} <span aria-hidden="true">↓</span>`;
          view.append(hot);
        }
      }
      hint.textContent = frame.hint;
      back.hidden = path.length < 2;
      if (focus) (phone.querySelector('.hot') || back).focus({preventScroll: true});
      clearTimeout(timer);
      if (frame.auto) timer = setTimeout(() => go(frame.auto, false), 1800);
      preload();
    }

    async function show(id, focus) {
      phone.querySelectorAll('.hot').forEach(h => h.remove());
      const img = await load(id);
      if (path.at(-1) !== id) return;
      img.alt = frames[id].alt;
      img.className = 'in';
      const old = [...pan.querySelectorAll('img')];
      pan.append(img);
      setTimeout(() => old.forEach(o => o.remove()), reduced.matches ? 0 : 300);
      controls(id, focus);
      status.textContent = frames[id].alt;
    }
    function go(id, focus = true) {
      // Turning a card back or closing a sheet returns to a known frame instead of growing the path.
      path = path.at(-2) === id ? path.slice(0, -1) : [...path, id];
      show(id, focus);
    }
    back.onclick = () => {
      clearTimeout(timer);
      path.pop();
      if (frames[path.at(-1)].auto) path.pop(); // do not land on a frame that moves on by itself
      show(path.at(-1), true);
    };
    controls(first, false);
    return {scene, phone, preload};
  });

  // Sticky stage: phones move out of their scenes, the scene crossing the line decides which one is shown.
  const query = matchMedia('(min-height: 521px) and (prefers-reduced-motion: no-preference)');
  const narrow = matchMedia('(max-width: 800px)');
  const links = [...story.querySelectorAll('.steps-nav a')];
  let observer;
  function activate(scene) {
    players.forEach((p, i) => {
      const on = p.scene === scene;
      p.scene.classList.toggle('on', on);
      p.phone.classList.toggle('on', on);
      p.phone.inert = !on;
      if (on) { links[i].setAttribute('aria-current', 'step'); p.preload(); } else links[i].removeAttribute('aria-current');
    });
  }
  function setup() {
    const live = query.matches;
    observer?.disconnect();
    root.classList.toggle('live', live);
    players.forEach(p => { (live ? stage : p.scene).append(p.phone); p.phone.inert = false; });
    if (!live) return;
    activate(scenes.find(s => s.classList.contains('on')) || scenes[0]);
    const line = narrow.matches ? 82 : 55;
    observer = new IntersectionObserver(entries => entries.forEach(e => e.isIntersecting && activate(e.target)), {rootMargin: `-${line}% 0px -${100 - line}% 0px`});
    scenes.forEach(s => observer.observe(s));
  }
  query.addEventListener('change', setup);
  narrow.addEventListener('change', setup);
  setup();

  // Score panel: same rules and numbers as in the app picture (role and frame 48, skills, missing words -2 each, at most -12).
  const score = document.querySelector('.score');
  const words = [...score.querySelectorAll('.words button')];
  function count() {
    const has = words.filter(w => w.getAttribute('aria-pressed') === 'true');
    const missing = words.length - has.length;
    const total = 48 + Math.min(50, has.reduce((sum, w) => sum + Number(w.dataset.points), 0)) - Math.min(12, missing * 2);
    words.forEach(w => { w.querySelector('b').textContent = has.includes(w) ? '+' + w.dataset.points : '−2'; });
    score.querySelector('output').textContent = total;
    score.querySelector('.bar i').style.width = total + '%';
    score.querySelector('.verdict').textContent = total >= 75 ? 'passt gut und steht weit oben' : total >= 50 ? 'steht weiter unten, bleibt aber auffindbar' : 'passt kaum';
  }
  words.forEach(w => { w.disabled = false; w.onclick = () => { w.setAttribute('aria-pressed', String(w.getAttribute('aria-pressed') !== 'true')); count(); }; });
})();
