(() => {
  const app = document.querySelector('#navigator');
  const wide = matchMedia('(min-width:851px)');
  const status = document.querySelector('#demo-status');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let timer;
  const stage = app.querySelector('.stage');
  const heading = app.querySelector('h3');
  const reset = app.querySelector('#reset');
  const back = app.querySelector('.back');
  const primary = app.querySelector('.primary');
  const note = app.querySelector('#demo-note');
  reset.onclick = () => show(0);

  const suspension = 'Haben Sie zurzeit eine Sperrzeit, zum Beispiel nach einer eigenen Kündigung?';
  const turns = [
    {
      reply: 'Was haben Sie mit Ihrer Selbstständigkeit vor? Erzählen Sie gern auch, wann Sie starten möchten und ob Sie gerade Arbeitslosengeld oder Bürgergeld bekommen.',
      draft: 'Hi, ich bin Franka. Ich bekomme noch bis zum nächsten Winter ALG I. Ich will eine Eisdiele eröffnen, weil ich Menschen mag. Da werde ich mich richtig reinstürzen.',
      count: 0
    }, {
      reply: 'Haben Sie schon angefangen, zum Beispiel ein Gewerbe angemeldet?',
      draft: 'Nee, noch nix angemeldet. Ach so, laut Bescheid hab ich noch 200 Tage, und loslegen will ich am 1. März.',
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
      draft: 'Nein, keine Sperrzeit, mein Vertrag ist einfach ausgelaufen. Nebenbei arbeite ich nirgends, und gefördert wurde ich noch nie.',
      count: 6
    }, {
      reply: 'Vielen Dank für diese Informationen. Ich notiere mir, dass bisher keine Förderung vorlag und keine Sperrzeit besteht. Sind Sie Rehabilitand oder Rehabilitandin nach § 19 SGB III?',
      draft: 'Nein.', label: 'Nein.', count: 9
    }, {
      reply: 'Liegt Ihnen schon eine Stellungnahme zur Tragfähigkeit Ihrer Gründung vor?',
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
    'Eine Antwort klärt drei Punkte. Die Frage zur Rehabilitation kommt nur, weil am 1. März weniger als 150 Tage übrig wären.',
    'Franka braucht eine Einschätzung, ob sich ihre Eisdiele wirtschaftlich trägt. Diese Stellungnahme kann sie noch einholen.',
    'Die KI kann sich irren. Franka prüft die Angaben vorab. Die Arbeitszeit stimmt. Bei der verkürzten Anwartschaftszeit bleibt sie bei „Weiß ich nicht“.',
    'Jetzt rechnen feste Regeln, nicht die KI. Für Franka zählt der Restanspruch am Tag der Gründung, nicht der Stand heute.',
    'Franka könnte die Eisdiele schon im Januar eröffnen. Ändern Sie nur den Starttermin. Alle anderen Angaben bleiben erhalten.',
    'Der frühere Start ändert das Ergebnis. Eine Zusage ist das noch nicht. Die Agentur für Arbeit entscheidet nach Ermessen.',
    'Hier endet die Demo. Aus „Weiß ich nicht“ wird eine Frage für den Termin. Nichts wird automatisch weitergegeben.'
  ];
  const phases = [...turns.map(turn => turn.source ? 'Zwischenfrage' : 'Gespräch'), 'Angaben prüfen', 'Ergebnis', 'Start ändern', 'Neues Ergebnis', 'Fahrplan'];
  const action = text => `<button class="btn advance">${text} <span aria-hidden="true">→</span></button>`;
  const rows = items => `<dl>${items.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>`;

  const speaker = turn => turn.followUp ? 'Ihre Rückfrage' : 'Franka';
  const sent = turn => `<div class="sent"><b>${speaker(turn)}</b>${turn.draft}</div>`;

  const recap = 'Ich fasse zusammen, was ich verstanden habe:';
  function answer(step) {
    const {reply, source} = turns[step] || {reply: recap};
    return `<div class="question${source ? ' source' : ''}"><b>${source ? 'KI-Antwort · mit Quellensuche' : 'Navigator'}</b>${reply}
      ${source ? `<small class="citation">${source}<br>Orientierung, keine Rechtsauskunft.</small>` : ''}</div>`;
  }

  function mirror(step) {
    const {count} = turns[step];
    const previous = turns.slice(0, step).reverse().find(turn => turn.count < count)?.count || 0;
    const open = facts.slice(count, 11);
    const latest = facts.slice(previous, count).map(([name, value]) =>
      `<span class="fact">${name} <strong>${value}</strong></span>`).join('');
    return `<details class="mirror" ${wide.matches ? 'open' : ''}>
      <summary><span>Das haben wir verstanden (${count})</span>${latest}</summary>
      ${count ? '' : '<p>Nach Ihrer ersten Antwort stehen hier die erkannten Angaben.</p>'}
      ${previous ? `<details><summary>Bisherige Angaben (${previous})</summary>${rows(facts.slice(0, previous))}</details>` : ''}
      <div class="pending"><b>Noch offen (${open.length})</b>${open.map(([name]) => `<span>${name}</span>`).join('')}</div>
    </details>`;
  }

  function composer(step) {
    const {label, followUp} = turns[step];
    if (label && !followUp) return '';
    const choices = followUp ? `<div class="choices" role="group" aria-label="Rückfragen zum Begriff">
      <button disabled>Was heißt „Sperrzeit“?</button>
      <button class="own" aria-pressed="false">Eigene Frage stellen</button></div>` : '';
    return `<div class="composer">${choices}<label for="draft">Frankas Antwort</label>
      <textarea id="draft" readonly rows="3" placeholder="Ihre Antwort …"></textarea></div>`;
  }

  function conversation(step) {
    const last = turns[step - 1];
    return `<div class="dialogue">
      <div class="transcript" role="region" aria-label="Gespräch" tabindex="0">${last?.draft ? sent(last) : ''}${answer(step)}</div>
      ${composer(step)}${mirror(step)}</div>`;
  }

  function result(early) {
    const days = early ? 193 : 134;
    return `<div class="outcome"><div><b>Start am ${early ? '01.01.' : '01.03.'}2027</b>
      <h4>Voraussetzungen ${early ? 'formal' : 'nicht'} erfüllt</h4>
      <strong>${days} Tage</strong> Restanspruch
      <div class="threshold" aria-hidden="true" style="--days:${days}"></div>Mindestens 150 Tage sind nötig.</div>
      <div><b>${early ? 'Ihr Restanspruch wird knapp' : 'Es fehlen 16 Tage'}</b>
      <p>Gründen Sie spätestens am <strong>13.02.2027</strong>, damit noch 150 Tage bleiben. Vorher müssen Sie den Antrag stellen.${early ? ' Vereinbaren Sie jetzt einen Termin.' : ''}</p>
      </div></div>`;
  }

  function content(step) {
    if (turns[step]) return conversation(step);
    if (step === 7) return `${sent(turns[6])}${answer(step)}<div class="review"><b>Von der KI erkannt</b>${rows(facts.slice(0, 9))}<b>Von Ihnen angegeben</b>${rows(facts.slice(9))}</div><h4>Stimmt das so?</h4>`;
    if (step === 8 || step === 10) return result(step === 10);
    if (step === 9) return `<fieldset><legend>Wann möchten Sie gründen?</legend>
      <label><input type="radio" name="start" checked> 1. März 2027</label>
      <label><input type="radio" name="start" value="early"> 1. Januar 2027</label></fieldset>`;
    return `<h4>Ihr Fahrplan für den 1. Januar 2027</h4><ol>
      <li><b>Termin bei der Agentur für Arbeit vereinbaren</b>Fragen Sie: „Wurde mein Arbeitslosengeld nach einer verkürzten Anwartschaftszeit bewilligt?“</li>
      <li><b>Stellungnahme zur Tragfähigkeit einholen</b>Für eine Eisdiele ist meist die IHK die richtige Anlaufstelle.</li>
      <li><b>Kenntnisse belegen</b>Bringen Sie zum Beispiel Zeugnisse und Ihren Lebenslauf mit.</li>
      <li><b>Antrag auf Gründungszuschuss stellen</b></li><li><b>Erst danach die Eisdiele eröffnen</b></li></ol>`;
  }

  // Only one pending beat: skip, back and restart cancel the whole sequence.
  function send(step) {
    const turn = turns[step];
    const text = turn?.draft;
    const target = step + 1;
    if (!text || (reduced.matches && !turn.followUp)) return show(target);
    const next = primary.querySelector('button');
    next.textContent = 'Überspringen';
    next.onclick = () => show(target);
    next.focus({preventScroll:true});
    back.disabled = reset.disabled = false;
    back.onclick = () => show(step);
    stage.querySelector('.mirror').open = wide.matches;
    const log = stage.querySelector('.transcript');
    const field = stage.querySelector('textarea');
    const own = stage.querySelector('.own');
    const delay = own ? 1250 : 0;
    const start = performance.now() + delay;
    const duration = 550 + text.length * 12;
    function choose() {
      own.setAttribute('aria-pressed', 'true');
      field.labels[0].textContent = 'Frankas Rückfrage';
      field.placeholder = 'Ihre Frage zu einem Begriff …';
      status.textContent = 'Franka wählt „Eigene Frage stellen“. Die Sperrzeit bleibt offen.';
      timer = setTimeout(reduced.matches ? () => show(target) : type, delay);
    }
    function type() {
      const progress = (performance.now() - start) / duration;
      field.value = text.slice(0, Math.ceil(text.length * progress));
      field.scrollTop = field.scrollHeight;
      timer = progress < 1 ? setTimeout(type, 32) : setTimeout(post, 400);
    }
    function post() {
      stage.querySelector('.composer')?.remove();
      log.innerHTML = sent(turn);
      log.scrollTop = 0;
      log.firstElementChild.classList.add('arrive');
      status.textContent = `${speaker(turn)}: ${text}`;
      timer = setTimeout(processMessage, 600);
    }
    function processMessage() {
      log.insertAdjacentHTML('beforeend', '<div class="question typing">Navigator schreibt<i></i><i></i><i></i></div>');
      log.scrollTop = log.scrollHeight;
      timer = setTimeout(reply, 950);
    }
    function reply() {
      log.lastElementChild.outerHTML = answer(target);
      log.lastElementChild.classList.add('arrive');
      revealReply();
      status.textContent = log.lastElementChild.innerText;
      timer = setTimeout(recognise, turns[target]?.source ? 800 : 1450);
    }
    function recognise() {
      if (!(turns[target]?.count > turns[step].count)) return show(target, 'answered');
      stage.querySelector('.mirror').outerHTML = mirror(target);
      stage.querySelector('.mirror').classList.add('fresh');
      status.textContent = recognised(target);
      timer = setTimeout(() => show(target, 'answered'), 1100);
    }
    if (own) {
      own.disabled = true;
      choose();
    } else if (field) type();
    else post();
  }

  function revealReply() {
    const log = stage.querySelector('.transcript');
    if (!log) return;
    const question = log.lastElementChild;
    log.scrollTop = Math.min(log.scrollHeight - log.clientHeight, question.getBoundingClientRect().top - log.getBoundingClientRect().top + log.scrollTop);
  }

  function recognised(step) {
    const from = turns[step - 1]?.count;
    const to = turns[step]?.count;
    return to > from ? `Erkannt: ${facts.slice(from, to).map(pair => pair.join(': ')).join('. ')}` : '';
  }

  function show(step, mode = 'direct') {
    clearTimeout(timer);
    app.style.setProperty('--progress', `${100 * (step + 1) / notes.length}%`);
    heading.innerHTML = `<span class="step">${step + 1} von ${notes.length}</span> ${phases[step]}`;
    const answered = mode === 'answered';
    if (answered && turns[step]) {
      stage.querySelector('.transcript').insertAdjacentHTML('afterend', composer(step));
      if (!turns[step].source) revealReply();
    } else {
      stage.innerHTML = content(step);
      stage.scrollTop = 0;
      if (!turns[step]?.source) revealReply();
    }
    note.textContent = notes[step];
    note.scrollTop = 0;
    const label = turns[step] ? turns[step].label || 'Antwort senden' :
      ['Ja, Ergebnis anzeigen', 'Starttermin ändern', 'Erneut prüfen', 'Fahrplan ansehen'][step - turns.length];
    primary.innerHTML = label ? action(label) : '';
    back.disabled = reset.disabled = step === 0;
    back.onclick = () => show(step - 1);
    const next = app.querySelector('.advance');
    if (next) next.onclick = () => send(step);
    const own = stage.querySelector('.own');
    if (own) own.onclick = next.onclick;
    const field = app.querySelector('textarea');
    if (field) field.onkeydown = e => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      if (!e.repeat) next.click();
    };
    if (step === 9) {
      next.disabled = true;
      app.querySelector('fieldset').onchange = e => next.disabled = e.target.value !== 'early';
    }
    if (mode === 'initial') return;
    stage.focus({preventScroll:true});
    const previous = turns[step - 1];
    if (answered && turns[step]) return;
    const question = stage.querySelector('.question, .outcome h4, legend, h4');
    status.textContent = [
      !answered && previous?.draft && `${speaker(previous)}: ${previous.draft}`,
      !answered && question.innerText,
      step === 7 && 'Stimmt das so?',
      recognised(step)
    ].filter(Boolean).join(' ');
  }
  app.hidden = false;
  show(0, 'initial');
})();
