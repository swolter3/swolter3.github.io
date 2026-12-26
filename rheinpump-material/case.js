(() => {
  // Business case from the MSIT course deck. Every input is an assumption, nothing here is measured.
  const SOLVED = 3150;          // cases per month: 10,000 x 60 % x 70 % x 75 %
  const RATE = 60;              // EUR per senior technician hour
  const COST_YEAR = 131200;     // EUR per year, one-off costs spread over three years
  const COST_FIRST = 211200;    // EUR in the first year, all one-off costs included
  const BASE = 8;               // minutes saved per case in the course calculation

  function model(minutes) {
    const hours = SOLVED * minutes / 60;
    const value = Math.round(hours * RATE * 12);
    return {hours, value, roi: (value - COST_YEAR) / COST_YEAR, roiFirst: (value - COST_FIRST) / COST_FIRST};
  }

  const calc = document.querySelector('.calc');
  const slider = calc.querySelector('input');
  const reset = calc.querySelector('.reset');
  const status = calc.querySelector('[role=status]');
  const put = (name, text) => { calc.querySelector(`[data-out=${name}]`).textContent = text; };
  const number = (n, digits = 0) => n.toLocaleString('de-DE', {maximumFractionDigits: digits}).replace('-', '−');
  const percent = share => number(Math.round(share * 100) || 0) + ' %';
  const most = model(Number(slider.max)).value;
  let timer;

  function show(announce) {
    const minutes = Number(slider.value);
    const {hours, value, roi, roiFirst} = model(minutes);
    const verdict = value >= COST_FIRST ? 'Trägt sich schon im ersten Jahr.'
      : value >= COST_YEAR ? 'Trägt sich erst, wenn man über drei Jahre rechnet.'
      : 'Trägt sich nicht, die Kosten sind höher als der Wert.';
    put('minutes', number(minutes, 1));
    put('value', number(value) + ' €');
    put('hours', number(Math.round(hours)) + ' Std.');
    put('first', percent(roiFirst));
    put('roi', percent(roi));
    put('verdict', verdict);
    calc.querySelector('.verdict').classList.toggle('yes', value >= COST_FIRST);
    const bar = calc.querySelector('.value');
    bar.style.setProperty('--f', value / most);
    bar.style.setProperty('--stop', value ? Math.min(100, COST_FIRST / value * 100) + '%' : '100%');
    slider.setAttribute('aria-valuetext', number(minutes, 1) + ' Minuten');
    reset.hidden = minutes === BASE;
    clearTimeout(timer);
    // Speak the result once the slider rests, not on every step.
    if (announce) timer = setTimeout(() => {
      status.textContent = `${verdict} ${number(Math.round(hours))} Stunden im Monat, ${number(value)} Euro im Jahr. ROI im ersten Jahr ${percent(roiFirst)}, bei Einmalkosten über drei Jahre ${percent(roi)}.`;
    }, 700);
  }

  slider.disabled = false;
  slider.oninput = () => show(true);
  reset.onclick = () => { slider.value = BASE; slider.focus({preventScroll: true}); show(true); };
  show(false);
})();
