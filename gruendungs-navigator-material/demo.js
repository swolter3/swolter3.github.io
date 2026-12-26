(() => {
  const app = document.querySelector('#navigator');
  const status = document.querySelector('#demo-status');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const play = app.querySelector('.play');
  const playback = document.querySelector('#demo-playback');
  let playing = false;
  let timer, pending, due, remaining, current, frame;

  // One clock for both the reading pauses and individual conversation beats.
  function wait(callback, ms) {
    clearTimeout(timer);
    pending = callback;
    due = performance.now() + ms;
    timer = setTimeout(() => {
      pending = null;
      callback();
    }, ms);
  }

  function setPlaying(active, ended = false) {
    if (playing === active) return;
    playing = active;
    play.classList.toggle('playing', active);
    app.classList.toggle('auto', active);
    play.title = play.ariaLabel = active ? 'Demo pausieren' : 'Demo abspielen';
    playback.textContent = ended ? 'Demo beendet.' : active ? 'Demo läuft.' : 'Demo pausiert.';
    if (!active && pending) {
      clearTimeout(timer);
      remaining = Math.max(0, due - performance.now());
      app.classList.add('paused');
    } else if (active && app.classList.contains('paused')) {
      app.classList.remove('paused');
      wait(pending, remaining);
    } else if (active && !pending) schedule();
  }
  play.onclick = () => setPlaying(!playing);

  // The ring in the main button fills during this pause. When it is full, the button acts by itself.
  function schedule() {
    // Leave extra time for the sourced answer, review and eligibility results.
    const seconds = [6, 8, 8, 28, 5, 9, 7, 13, 14, 6, 13];
    app.style.setProperty('--pause', seconds[current] + (current === 9 ? 2 : 0));
    app.classList.add('counting');
    wait(() => {
      const early = stage.querySelector('input[value="early"]');
      if (current === 9 && !early.checked) {
        early.click();
        wait(() => send(current), 2000);
      } else send(current);
    }, seconds[current] * 1000);
  }

  function goBack(step) {
    setPlaying(false);
    show(step);
  }
  const stage = app.querySelector('.stage');
  const heading = app.querySelector('#demo-phase');
  const reset = app.querySelector('#reset');
  const back = app.querySelector('.back');
  const primary = app.querySelector('.primary');
  const note = app.querySelector('#demo-note');
  reset.onclick = () => show(0);

  // <mark> in a draft: the words the AI turns into facts, in the same order as the facts.
  const suspension = '<strong>Haben Sie zurzeit eine Sperrzeit, zum Beispiel nach einer eigenen Kündigung?</strong>';
  const turns = [
    {
      reply: '<strong>Was haben Sie mit Ihrer Selbstständigkeit vor?</strong> Erzählen Sie gern auch, wann Sie starten möchten und ob Sie gerade Arbeitslosengeld oder Bürgergeld bekommen.',
      draft: 'Hi, ich bin Franka. Ich bekomme noch bis zum nächsten Winter <mark>ALG I</mark>. Ich will eine <mark>Eisdiele</mark> eröffnen, weil ich Menschen mag. Da werde ich mich <mark>richtig reinstürzen</mark>.',
      count: 0
    }, {
      reply: '<strong>Haben Sie schon angefangen, zum Beispiel ein Gewerbe angemeldet?</strong>',
      draft: 'Nee, <mark>noch nix angemeldet</mark>. Ach so, laut Bescheid hab ich noch <mark>200 Tage</mark>, und loslegen will ich am <mark>1. März</mark>.',
      count: 3
    }, {
      reply: `Danke für die Informationen zu Ihren restlichen Tagen und dem geplanten Startdatum. ${suspension}`,
      draft: 'Was ist eine Sperrzeit genau? Mein Vertrag ist einfach ausgelaufen, zählt das?',
      followUp: true, label: 'Frankas Rückfrage ansehen', count: 6
    }, {
      reply: 'Eine Sperrzeit tritt ein, wenn Sie arbeitslos werden, weil Sie Ihr Beschäftigungsverhältnis selbst gelöst (z. B. durch eigene Kündigung oder einen Aufhebungsvertrag) oder durch arbeitsvertragswidriges Verhalten Anlass zur Lösung gegeben haben, ohne einen wichtigen Grund dafür zu haben. Ob eine Sperrzeit bei einem einfach ausgelaufenen Vertrag eintritt, hängt davon ab, ob Sie die Arbeitslosigkeit selbst herbeigeführt haben. Eine Sperrzeit bewirkt, dass für einen bestimmten Zeitraum (je nach Grund ein bis zwölf Wochen) kein Arbeitslosengeld gezahlt wird und sich die Anspruchsdauer vermindert.',
      source: 'Quelle: Bundesagentur für Arbeit, Merkblatt 1 für Arbeitslose (Sperrzeit)',
      label: 'Zurück zur Frage', count: 6
    }, {
      reply: suspension,
      draft: 'Nein, <mark>keine Sperrzeit</mark>, mein Vertrag ist einfach ausgelaufen. Nebenbei <mark>arbeite ich nirgends</mark>, und gefördert wurde ich <mark>noch nie</mark>.',
      count: 6
    }, {
      reply: 'Vielen Dank für diese Informationen. Ich notiere mir, dass bisher keine Förderung vorlag und keine Sperrzeit besteht. <strong>Sind Sie Rehabilitand oder Rehabilitandin nach § 19 SGB III?</strong>',
      draft: '<mark>Nein</mark>.', label: 'Nein.', count: 9
    }, {
      reply: '<strong>Liegt Ihnen schon eine Stellungnahme zur Tragfähigkeit Ihrer Gründung vor?</strong>',
      draft: 'Nein, noch nicht.', label: 'Nein, noch nicht.', count: 10
    }
  ];
  const facts = [
    ['Leistung', 'ALG I'], ['Tätigkeit', 'Gewerbe'], ['Mind. 15 Std. pro Woche', 'Ja (abgeleitet)'],
    ['Schon gegründet', 'Nein'], ['Restanspruch heute', '200 Tage'], ['Geplanter Start', '01.03.2027'],
    ['Sperrzeit', 'Nein'], ['Nebenjob', 'Nein'], ['Frühere Förderung', 'Nein'],
    ['Rehabilitandin', 'Nein'], ['Stellungnahme', 'Nein'], ['Verkürzte Anwartschaftszeit', 'Weiß ich nicht']
  ];
  const notes = [
    'Sie schreiben als Franka. Heute ist der 25.12.2026. Ein Klick sendet ihre vorbereitete Antwort.',
    '„Richtig reinstürzen“ deutet die KI als mindestens 15 Wochenstunden. „Bis zum nächsten Winter“ ist zu ungenau. Die Zahl der Tage bleibt offen.',
    'Franka kennt den Begriff „Sperrzeit“ nicht. Bevor sie antwortet, stellt sie eine eigene Frage.',
    'Für die Zwischenfrage sucht die KI im Merkblatt der Bundesagentur für Arbeit.',
    'Der Navigator greift die offene Frage wieder auf. Frankas bisherige Angaben bleiben erhalten.',
    'Eine Antwort klärt drei Punkte. Neu dazu kommt die Frage zur Rehabilitation, weil am 1. März weniger als 150 Tage übrig wären.',
    'Franka braucht eine Einschätzung, ob sich ihre Eisdiele wirtschaftlich trägt. Diese Stellungnahme kann sie noch einholen.',
    'Die KI kann sich irren. Franka prüft die Angaben vorab. Die Arbeitszeit stimmt. Bei der verkürzten Anwartschaftszeit bleibt sie bei „Weiß ich nicht“.',
    'Jetzt rechnen feste Regeln, nicht die KI. Für Franka zählt der Restanspruch am Tag der Gründung, nicht der Stand heute.',
    'Franka könnte die Eisdiele schon im Januar eröffnen. Ändern Sie nur den Starttermin. Alle anderen Angaben bleiben erhalten.',
    'Der frühere Start ändert das Ergebnis. Eine Zusage ist das noch nicht. Die Agentur für Arbeit entscheidet nach Ermessen.',
    'Hier endet die Demo. Aus „Weiß ich nicht“ wird eine Frage für den Termin. Nichts wird automatisch weitergegeben.'
  ];
  const phases = [...turns.map(turn => turn.source ? 'Zwischenfrage' : 'Gespräch'), 'Angaben prüfen', 'Ergebnis', 'Start ändern', 'Neues Ergebnis', 'Fahrplan'];
  const cue = `<span class="cue" aria-hidden="true"><svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="12"/><circle cx="14" cy="14" r="12" pathLength="100"/><path d="M8.5 14h11M15 9.5l4.5 4.5-4.5 4.5"/></svg></span>`;
  const action = text => `<button class="btn advance">${text} ${cue}</button>`;
  const rows = items => `<dl>${items.map(([name, value, attributes = '']) => `<div${attributes}><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
  const plain = html => html.replace(/<[^>]+>/g, '');

  const speaker = turn => turn.followUp ? 'Frankas Rückfrage' : 'Franka';
  const sent = turn => `<blockquote><small>${speaker(turn)}</small>„${turn.draft}“</blockquote>`;

  function answer(step) {
    const {reply, source} = turns[step] || {reply: 'Ich fasse zusammen, was ich verstanden habe. <strong>Stimmt das so?</strong>'};
    return `<div class="reply${source ? ' source' : ''}" data-speak><small>${source ? 'KI-Antwort · mit Quellensuche' : 'Navigator'}</small><p>${reply}</p>
      ${source ? `<small class="citation">${source}<br>Orientierung, keine Rechtsauskunft.</small>` : ''}</div>`;
  }

  // The question about rehabilitation only comes up late, so the total grows from 10 to 11.
  function understood(step) {
    const {count} = turns[step];
    const before = turns[step - 1]?.count || 0;
    const previous = turns.slice(0, step).reverse().find(turn => turn.count < count)?.count || 0;
    const open = facts.slice(count, 11).filter(([name]) => count > 6 || name !== 'Rehabilitandin');
    const total = `${count} von ${count + open.length}`;
    const known = facts.slice(0, count).map(([name, value], i) =>
      [name, value, i < previous ? ' class="earlier"' : i >= before ? ` class="new" style="--i:${i - before}"` : '']);
    return `<div class="panel facts">
      <h3>Das haben wir verstanden <span class="count">${total}</span>${count ? `<button class="count toggle" aria-expanded="false" aria-label="${total} Angaben, alle anzeigen">${total}</button>` : ''}</h3>
      ${count ? rows(known) : '<p class="empty">Nach Ihrer ersten Antwort stehen hier die erkannten Angaben.</p>'}
      <p class="open"><strong>Noch offen:</strong> ${open.map(([name]) => name).join(', ')}.</p>
    </div>`;
  }

  function composer(step) {
    const {label, followUp} = turns[step];
    if (label && !followUp) return '';
    const choices = followUp ? `<div class="switch" role="group" aria-label="Rückfragen zum Begriff">
      <button disabled>Was heißt „Sperrzeit“?</button>
      <button class="own" aria-pressed="false">Eigene Frage stellen</button></div>` : '';
    return `<div class="composer">${choices}<label for="draft">Frankas Antwort</label>
      <textarea id="draft" rows="3" placeholder="Ihre Antwort …" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send"></textarea></div>`;
  }

  function conversation(step) {
    const last = turns[step - 1];
    return `<div class="panel talk">
      <div class="transcript" role="region" aria-label="Gespräch" tabindex="0">${last?.draft ? sent(last) : ''}${answer(step)}</div>
      ${composer(step)}</div>${understood(step)}`;
  }

  // Result, new date and new result are one screen. All texts of a place share one grid cell and only one
  // of them is visible, so nothing moves when they change.
  const swap = variants => `<div class="swap">${variants.map(([steps, html]) => `<div data-on="${steps}">${html}</div>`).join('')}</div>`;
  const deadline = 'Gründen Sie spätestens am <b>13.02.2027</b>, damit noch 150 Tage bleiben. Vorher müssen Sie den Antrag stellen.';
  const results = `<div class="panel outcome">
      <div>${swap([['8 9', '<h3>„200 Tage, das reicht doch locker?“</h3>'], ['10', '<h3>Am 1. Januar reichen die Tage</h3>']])}
      ${swap([
        ['8', '<p>Heute stimmt das. Bis zur Gründung geht aber jeder Tag vom Restanspruch ab.</p>'],
        ['9', '<p>Am 1. März reicht es nicht. Was, wenn Franka früher startet?</p>'],
        ['10', '<p>Bis dahin gehen nur 7 Tage ab.</p>']
      ])}</div>
      <div class="inputs">${swap([
        ['8', rows([['Geplanter Start', '1. März 2027']])],
        ['9', `<fieldset><legend>Wann möchten Sie gründen?</legend><div class="switch">
          <label><input type="radio" name="start" value="late" checked><span>1. März 2027</span></label>
          <label><input type="radio" name="start" value="early"><span>1. Januar 2027</span></label></div></fieldset>`],
        ['10', rows([['Geplanter Start', '1. Januar 2027']])]
      ])}
      ${rows([['Restanspruch heute', '200 Tage'], ['Bis zum Start gehen ab', '', ' class="used"']])}</div></div>
    <div class="panel facts outcome">
      ${swap([['8 9', '<h3>Voraussetzungen nicht erfüllt</h3>'], ['10', '<h3>Voraussetzungen formal erfüllt</h3>']])}
      <div><strong class="days"><mark><span></span> Tage</mark> am 1. <span></span></strong>
      <div class="balance-line" aria-hidden="true"></div>
      <p class="limit">Mindestens <b>150 Tage</b> am Gründungstag</p></div>
      ${swap([
        ['8 9', `<p>Es fehlen 16 Tage. ${deadline}</p>`],
        ['10', `<p>Ihr Restanspruch wird knapp. ${deadline} Vereinbaren Sie jetzt einen Termin.</p>`]
      ])}</div>`;

  const reveal = (panel, step) => panel.querySelectorAll('[data-on]').forEach(item =>
    item.classList.toggle('off', !item.dataset.on.split(' ').includes(String(step))));

  // The chosen date already changes the days on the left; the result on the right waits for the check.
  function chooseStart(early) {
    const used = stage.querySelector('.used');
    used.classList.toggle('new', early);
    used.lastElementChild.textContent = `−${early ? 7 : 66} Tage`;
  }

  function showResult(step, recheck) {
    if (!stage.querySelector('.outcome')) stage.innerHTML = results;
    const early = step === 10;
    const [inputs, facts] = stage.children;
    const days = facts.querySelector('.days');
    const [number, month] = days.querySelectorAll('span');
    const line = facts.querySelector('.balance-line');
    const paint = value => {
      number.textContent = Math.round(value);
      line.style.setProperty('--days', value);
    };
    reveal(inputs, step);
    chooseStart(early);
    inputs.querySelector('[value=late]').checked = true;
    month.textContent = early ? 'Januar' : 'März';
    days.classList.remove('unread');
    if (!recheck || reduced.matches) {
      reveal(facts, step);
      paint(early ? 193 : 134);
      status.textContent = (step === 9 ? inputs.querySelector('fieldset') : facts).innerText;
      return;
    }
    // The bar grows past the 150-day mark. Only then does the verdict change, and the new number gets its underline.
    days.classList.add('unread');
    let begin;
    function grow(now) {
      begin ??= now + 250;
      const time = Math.min(1, Math.max(0, (now - begin) / 1300));
      const value = 134 + 59 * time * time * (3 - 2 * time);
      paint(value);
      if (value >= 150) reveal(facts, step);
      if (time < 1) {
        frame = requestAnimationFrame(grow);
        return;
      }
      days.classList.remove('unread');
      status.textContent = facts.innerText;
    }
    frame = requestAnimationFrame(grow);
    // On low phones the stage scrolls, never the page: bring the bar into view.
    const hidden = facts.querySelector('.limit').getBoundingClientRect().bottom + 12 - stage.getBoundingClientRect().bottom;
    if (hidden > 0) stage.scrollBy({top: hidden, behavior: 'smooth'});
  }

  function content(step) {
    if (turns[step]) return conversation(step);
    if (step === 7) return `<div class="panel">${sent(turns[6])}${answer(step)}<h3 class="sub">Von Ihnen angegeben</h3>${rows(facts.slice(9))}</div>
      <div class="panel facts"><h3>Von der KI erkannt</h3>${rows(facts.slice(0, 9))}</div>`;
    return `<div class="panel"><h3 data-speak>Ihr Fahrplan für den 1. Januar 2027</h3><ol>
      <li><b>Termin bei der Agentur für Arbeit vereinbaren</b></li>
      <li><b>Stellungnahme zur Tragfähigkeit einholen</b>Für eine Eisdiele ist meist die IHK die richtige Anlaufstelle.</li>
      <li><b>Kenntnisse belegen</b>Bringen Sie zum Beispiel Zeugnisse und Ihren Lebenslauf mit.</li>
      <li><b>Antrag auf Gründungszuschuss stellen</b></li><li><b>Erst danach die Eisdiele eröffnen</b></li></ol></div>
      <div class="panel facts"><h3>Fragen Sie beim Termin</h3>
      <blockquote>„Wurde mein Arbeitslosengeld nach einer <mark>verkürzten Anwartschaftszeit</mark> bewilligt?“</blockquote>
      ${rows([['Restanspruch am 1. Januar', '193 Tage'], ['Spätester Start', '13.02.2027']])}</div>`;
  }

  // Phones show the newest facts below the chat; the counter opens the full list.
  function toggleFacts(open) {
    stage.classList.toggle('all-facts', open);
    stage.querySelector('.toggle')?.setAttribute('aria-expanded', open);
  }
  stage.onclick = e => {
    if (e.target.closest('.toggle')) toggleFacts(!stage.classList.contains('all-facts'));
  };

  function chooseOwn() {
    const own = stage.querySelector('.own');
    if (!own || own.ariaPressed === 'true') return;
    own.ariaPressed = 'true';
    const field = stage.querySelector('textarea');
    field.labels[0].textContent = 'Frankas Rückfrage';
    field.placeholder = 'Ihre Frage zu einem Begriff …';
    status.textContent = 'Franka wählt „Eigene Frage stellen“. Die Sperrzeit bleibt offen.';
  }

  // Whatever visitors type, Franka's prepared text appears letter by letter. Typing takes over from autoplay.
  function typeAlong(field, text) {
    let typed = 0;
    field.oninput = e => {
      setPlaying(false);
      chooseOwn();
      typed = Math.min(text.length, Math.max(0, typed + (e.inputType?.startsWith('delete') ? -1 : 1)));
      field.value = text.slice(0, typed);
      field.scrollTop = field.scrollHeight;
    };
  }

  // Only one pending beat: skip, back and restart cancel the whole sequence.
  function send(step) {
    app.classList.remove('paused', 'counting');
    const turn = turns[step];
    const target = step + 1;
    if (!turn?.draft || (reduced.matches && !turn.followUp)) return show(target);
    const text = plain(turn.draft);
    const next = primary.querySelector('button');
    next.textContent = 'Überspringen';
    next.onclick = () => show(target);
    if (!playing) next.focus({preventScroll:true});
    back.disabled = reset.disabled = false;
    back.onclick = () => goBack(step);
    toggleFacts(false);
    stage.classList.remove('draw');
    const log = stage.querySelector('.transcript');
    const field = stage.querySelector('textarea');
    const own = stage.querySelector('.own');
    const delay = own?.ariaPressed === 'false' ? 1250 : 0;
    const duration = 550 + text.length * 12;
    // Continue where the visitor stopped typing.
    let elapsed = duration * (field?.value.length || 0) / text.length;
    const gained = turns[target]?.count > turn.count;
    if (field) field.readOnly = true;
    function choose() {
      chooseOwn();
      wait(reduced.matches ? () => show(target) : type, delay);
    }
    function type() {
      field.value = text.slice(0, Math.ceil(text.length * elapsed / duration));
      field.scrollTop = field.scrollHeight;
      if (elapsed >= duration) return wait(post, 400);
      elapsed += 32;
      wait(type, 32);
    }
    function post() {
      stage.querySelector('.composer')?.remove();
      log.innerHTML = sent(turn);
      log.scrollTop = 0;
      log.firstElementChild.classList.add('arrive', 'unread');
      status.textContent = `${speaker(turn)}: ${text} ${recognised(target)}`;
      wait(gained ? recognise : processMessage, 600);
    }
    // Before the reply can push the message out of view: each phrase is underlined, then its fact follows.
    function recognise() {
      stage.querySelector('.facts').outerHTML = understood(target);
      toggleFacts(false);
      log.firstElementChild.classList.remove('unread');
      stage.classList.add('draw');
      wait(processMessage, 2300);
    }
    function processMessage() {
      log.insertAdjacentHTML('beforeend', '<div class="reply typing">Navigator schreibt<i></i><i></i><i></i></div>');
      log.scrollTop = log.scrollHeight;
      wait(reply, 950);
    }
    function reply() {
      log.lastElementChild.outerHTML = answer(target);
      log.lastElementChild.classList.add('arrive');
      revealReply();
      status.textContent = log.lastElementChild.innerText;
      wait(() => show(target, 'answered'), turns[target]?.source ? 800 : 1450);
    }
    if (own) {
      own.disabled = true;
      choose();
    } else if (field) type();
    else post();
  }

  // If the chat is too long for the frame, the reply moves to the top instead of cutting a line in half.
  function revealReply(behavior = 'instant') {
    const log = stage.querySelector('.transcript');
    if (!log) return;
    const question = log.lastElementChild;
    question.style.marginBottom = '';
    if (log.scrollHeight <= log.clientHeight) return;
    question.style.marginBottom = `${Math.max(0, log.clientHeight - question.offsetHeight)}px`;
    log.scrollTo({top: question.getBoundingClientRect().top - log.getBoundingClientRect().top + log.scrollTop, behavior});
  }

  function recognised(step) {
    const from = turns[step - 1]?.count;
    const to = turns[step]?.count;
    return to > from ? `Erkannt: ${facts.slice(from, to).map(pair => pair.join(': ')).join('. ')}` : '';
  }

  function show(step, mode = 'direct') {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    pending = null;
    const forward = step > current;
    const recheck = current === 9 && step === 10;
    const isResult = step > 7 && step < 11;
    current = step;
    app.classList.remove('paused', 'counting');
    app.style.setProperty('--progress', `${100 * (step + 1) / notes.length}%`);
    heading.innerHTML = `<span class="step">${step + 1} von ${notes.length}</span> <span class="mode" aria-hidden="true"></span> <span class="phase">${phases[step]}</span>`;
    const answered = mode === 'answered' && turns[step];
    stage.classList.toggle('draw', forward && !answered);
    if (answered) {
      stage.querySelector('.transcript').insertAdjacentHTML('afterend', composer(step));
      stage.querySelector('.facts').outerHTML = understood(step);
    } else {
      if (!recheck) stage.scrollTop = 0;
      if (isResult) showResult(step, recheck);
      else stage.innerHTML = content(step);
    }
    toggleFacts(false);
    stage.tabIndex = stage.scrollHeight > stage.clientHeight && !turns[step] ? 0 : -1;
    if (!turns[step]?.source) revealReply(answered && !reduced.matches ? 'smooth' : 'instant');
    note.textContent = notes[step];
    note.scrollTop = 0;
    const label = turns[step] ? turns[step].label || 'Antwort senden' :
      ['Ja, Ergebnis anzeigen', 'Starttermin ändern', 'Erneut prüfen', 'Fahrplan ansehen'][step - turns.length];
    primary.innerHTML = label ? action(label) : '';
    back.disabled = reset.disabled = step === 0;
    back.onclick = () => goBack(step - 1);
    const next = app.querySelector('.advance');
    if (next) next.onclick = () => send(step);
    const own = stage.querySelector('.own');
    if (own) own.onclick = next.onclick;
    const field = app.querySelector('textarea');
    if (field) {
      typeAlong(field, plain(turns[step].draft));
      field.onkeydown = e => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        if (!e.repeat) next.click();
      };
    }
    if (step === 9) {
      next.disabled = true;
      app.querySelector('fieldset').onchange = e => {
        const early = e.target.value === 'early';
        next.disabled = !early;
        chooseStart(early);
        status.textContent = `Bis zum 1. ${early ? 'Januar gehen 7' : 'März gehen 66'} Tage ab.`;
      };
    }
    if (mode === 'initial') return;
    if (!playing) stage.focus({preventScroll:true});
    else if (next) schedule();
    else {
      setPlaying(false, true);
      if (document.activeElement === play) reset.focus({preventScroll:true});
    }
    if (answered || isResult) return;
    const previous = turns[step - 1];
    status.textContent = [
      previous?.draft && `${speaker(previous)}: ${plain(previous.draft)}`,
      stage.querySelector('[data-speak]').innerText,
      recognised(step)
    ].filter(Boolean).join(' ');
  }
  app.hidden = false;
  show(0, 'initial');
})();
