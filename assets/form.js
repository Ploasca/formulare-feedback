/*
 * Formular web cu taburi (ex. Sesizare / Evaluare), construit din window.FORM_CONFIG.
 * Răspunsurile se trimit la un script Google Apps Script (vezi apps-script/Code.gs),
 * care le scrie într-un tabel Google Sheets.
 */
(function () {
  'use strict';

  var C = window.FORM_CONFIG;
  var root = document.getElementById('app');
  if (!C || !root) return;

  var SCALE = { 1: 'foarte slab', 2: 'slab', 3: 'acceptabil', 4: 'bine', 5: 'foarte bine' };

  var ICONS = {
    sesizare:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    evaluare:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
    star:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>',
    check:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/></svg>',
    info:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 11v6"/><path d="M12 7.5v.5"/></svg>'
  };

  // ---------- utilitare ----------

  function el(tag, attrs) {
    var n = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = v;
        else if (k === 'html') n.innerHTML = v; // doar conținut fix din acest fișier
        else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
        else n.setAttribute(k, v === true ? '' : v);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(n, arguments[i]);
    return n;
  }

  function append(n, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) c.forEach(function (x) { append(n, x); });
    else n.append(c);
  }

  function storage(op, key, val) {
    try {
      if (op === 'get') return window.localStorage.getItem(key);
      window.localStorage.setItem(key, val);
    } catch (e) { /* mod privat: ignorăm */ }
    return null;
  }

  function rememberKey(tab) { return 'feedback-' + C.app + '-' + tab.id; }

  function formatDate(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    return d.toLocaleDateString('ro-RO', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  // ---------- câmpuri ----------

  function buildField(tab, f) {
    var id = tab.id + '-' + f.name;
    var reqMark = f.required ? el('span', { class: 'req', 'aria-hidden': 'true', text: ' *' }) : null;
    var help = f.help ? el('p', { class: 'help', id: id + '-help', text: f.help }) : null;
    var err = el('p', { class: 'error', id: id + '-err', hidden: true });
    var describedBy = [help && help.id, err.id].filter(Boolean).join(' ');
    var wrap;

    if (f.type === 'text' || f.type === 'textarea') {
      var input = f.type === 'text'
        ? el('input', { type: 'text', id: id, name: f.name, maxlength: f.maxlength || 200, placeholder: f.placeholder, autocomplete: 'off' })
        : el('textarea', { id: id, name: f.name, rows: f.rows || 4, maxlength: f.maxlength || 3000, placeholder: f.placeholder });
      input.setAttribute('aria-describedby', describedBy);
      if (f.required) input.setAttribute('aria-required', 'true');
      wrap = el('div', { class: 'field' }, el('label', { class: 'q', for: id }, f.label, reqMark), help, input, err);

    } else if (f.type === 'choice') {
      var opts = el('div', { class: 'choices' });
      f.options.forEach(function (o, i) {
        var oid = id + '-' + i;
        opts.append(el('label', { class: 'choice', for: oid },
          el('input', { type: 'radio', id: oid, name: f.name, value: o }),
          el('span', { text: o })));
      });
      wrap = el('fieldset', { class: 'field', 'aria-describedby': describedBy },
        el('legend', { class: 'q' }, f.label, reqMark), help, opts, err);

    } else if (f.type === 'rating') {
      var naLabel = f.naLabel || 'Nu am folosit';
      var stars = el('div', { class: 'stars' });
      for (var v = 1; v <= 5; v++) {
        var sid = id + '-' + v;
        stars.append(
          el('input', { type: 'radio', id: sid, name: f.name, value: String(v), class: 'star-input' }),
          el('label', { for: sid, class: 'star', 'data-v': v, title: v + ' – ' + SCALE[v], html: ICONS.star },
            el('span', { class: 'sr', text: v + ' din 5, ' + SCALE[v] })));
      }
      var naId = id + '-na';
      var na = el('label', { class: 'na', for: naId },
        el('input', { type: 'radio', id: naId, name: f.name, value: 'N/A' }),
        el('span', { text: naLabel }));
      var caption = el('p', { class: 'rating-caption', 'aria-hidden': 'true' });
      wrap = el('fieldset', { class: 'field rating', 'aria-describedby': describedBy },
        el('legend', { class: 'q' }, f.label, reqMark), help,
        el('div', { class: 'rating-row' },
          el('div', { class: 'stars-block' }, stars,
            el('div', { class: 'scale-ends', 'aria-hidden': 'true' },
              el('span', { text: '1 = foarte slab' }), el('span', { text: '5 = foarte bine' }))),
          na),
        caption, err);
      wrap.dataset.na = naLabel;
      wrap.addEventListener('change', function () { paintRating(wrap); });

    } else {
      throw new Error('Tip de câmp necunoscut: ' + f.type);
    }

    wrap.dataset.name = f.name;
    wrap.dataset.label = f.label;
    wrap.dataset.type = f.type;
    if (f.required) wrap.dataset.required = '1';
    if (f.showIf) {
      wrap.dataset.showIf = f.showIf.field;
      wrap.dataset.showValues = JSON.stringify(f.showIf.values);
    }
    return wrap;
  }

  function paintRating(wrap) {
    var checked = wrap.querySelector('input:checked');
    var v = checked ? checked.value : '';
    var n = v === 'N/A' ? 0 : Number(v) || 0;
    wrap.querySelectorAll('.star').forEach(function (s) {
      s.classList.toggle('on', Number(s.dataset.v) <= n);
    });
    var cap = wrap.querySelector('.rating-caption');
    if (!v) {
      cap.textContent = '';
      cap.classList.remove('set');
    } else {
      cap.textContent = v === 'N/A' ? 'Ați ales: ' + wrap.dataset.na : 'Ați ales: ' + n + ' din 5 – ' + SCALE[n];
      cap.classList.add('set');
    }
  }

  function getValue(form, name) {
    var ctrl = form.elements[name];
    if (!ctrl) return '';
    return String(ctrl.value || '').trim();
  }

  function updateVisibility(form) {
    form.querySelectorAll('[data-show-if]').forEach(function (w) {
      var show = JSON.parse(w.dataset.showValues).indexOf(getValue(form, w.dataset.showIf)) !== -1;
      w.hidden = !show;
      w.querySelectorAll('input, textarea').forEach(function (i) { i.disabled = !show; });
    });
  }

  function showError(w, msg) {
    w.classList.add('invalid');
    var e = w.querySelector('.error');
    e.textContent = msg;
    e.hidden = false;
  }

  function clearError(target) {
    var w = target.closest && target.closest('.field');
    if (!w || !w.classList.contains('invalid')) return;
    w.classList.remove('invalid');
    w.querySelector('.error').hidden = true;
  }

  function validate(form) {
    var first = null;
    form.querySelectorAll('.field').forEach(function (w) {
      if (w.hidden || !w.dataset.required) return;
      if (getValue(form, w.dataset.name)) return;
      var msg = w.dataset.type === 'rating' ? 'Alegeți o notă (stele) sau „' + w.dataset.na + '”.'
        : w.dataset.type === 'choice' ? 'Alegeți una dintre variante.'
        : 'Completați acest câmp.';
      showError(w, msg);
      first = first || w;
    });
    return first;
  }

  function collect(form) {
    var out = [];
    form.querySelectorAll('.field').forEach(function (w) {
      if (w.hidden) return;
      var v = getValue(form, w.dataset.name);
      if (w.dataset.type === 'rating' && v) v = v === 'N/A' ? w.dataset.na : Number(v);
      out.push({ key: w.dataset.name, label: w.dataset.label, value: v });
    });
    return out;
  }

  // ---------- formular ----------

  function buildForm(tab) {
    var form = el('form', { class: 'form', novalidate: true });
    form._openedAt = Date.now();

    tab.sections.forEach(function (sec) {
      var card = el('section', { class: 'card' },
        el('h2', { class: 'card-title', text: sec.title }),
        sec.description ? el('p', { class: 'card-desc', text: sec.description }) : null);
      sec.fields.forEach(function (f) { card.append(buildField(tab, f)); });
      form.append(card);
    });

    // capcană anti-spam: câmp ascuns, completat doar de roboți
    form.append(el('div', { class: 'hp', 'aria-hidden': 'true' },
      el('label', null, 'Lăsați gol ', el('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off' }))));

    var submitLabel = tab.submitLabel || 'Trimite';
    var status = el('div', { class: 'status', role: 'status', 'aria-live': 'polite' });
    var btn = el('button', { type: 'submit', class: 'btn-primary', text: submitLabel });
    form.append(el('div', { class: 'actions' },
      status,
      el('p', { class: 'req-note' }, el('span', { class: 'req', text: '*' }), ' = obligatoriu'),
      btn));

    form.addEventListener('change', function (e) { clearError(e.target); updateVisibility(form); });
    form.addEventListener('input', function (e) { clearError(e.target); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      onSubmit(tab, form, btn, status, submitLabel);
    });
    updateVisibility(form);
    return form;
  }

  function onSubmit(tab, form, btn, status, submitLabel) {
    status.textContent = '';
    status.className = 'status';

    var bad = validate(form);
    if (bad) {
      status.textContent = 'Mai sunt întrebări de completat. Sunt marcate cu roșu.';
      status.classList.add('err');
      bad.scrollIntoView({ behavior: 'smooth', block: 'center' });
      var focusable = bad.querySelector('input:not([disabled]), textarea');
      if (focusable) focusable.focus({ preventScroll: true });
      return;
    }

    var payload = {
      app: C.app,
      tab: tab.id,
      sheet: tab.sheetName || tab.label,
      website: form.elements.website.value,
      elapsed: Date.now() - form._openedAt,
      answers: collect(form)
    };

    btn.disabled = true;
    btn.textContent = 'Se trimite…';

    var send = C.endpoint
      ? fetch(C.endpoint, { method: 'POST', body: JSON.stringify(payload) })
          .then(function (r) { return r.json(); })
          .then(function (d) { if (!d || !d.ok) throw new Error((d && d.error) || 'eroare'); })
      : new Promise(function (resolve) {
          console.info('[mod de probă] Răspuns care s-ar fi trimis:', payload);
          setTimeout(resolve, 400);
        });

    send.then(function () {
      if (tab.remember) storage('set', rememberKey(tab), new Date().toISOString());
      showSuccess(tab, form);
    }).catch(function () {
      status.textContent = 'Nu s-a putut trimite. Verificați conexiunea la internet și apăsați din nou „' +
        submitLabel + '”. Ce ați completat nu s-a pierdut.';
      status.classList.add('err');
    }).then(function () {
      btn.disabled = false;
      btn.textContent = submitLabel;
    });
  }

  function showSuccess(tab, form) {
    form.hidden = true;
    var done = el('section', { class: 'card success', tabindex: '-1' },
      el('div', { class: 'success-icon', html: ICONS.check }),
      el('h2', { text: 'Mulțumim!' }),
      el('p', { text: tab.successMessage || 'Răspunsul a fost trimis.' }),
      el('button', {
        type: 'button', class: 'btn-secondary', text: 'Trimite alt răspuns',
        onclick: function () {
          form.reset();
          form._openedAt = Date.now();
          form.querySelectorAll('.field.rating').forEach(paintRating);
          updateVisibility(form);
          done.remove();
          form.hidden = false;
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }));
    form.after(done);
    done.focus({ preventScroll: true });
    done.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // ---------- pagină ----------

  function render() {
    document.title = C.pageTitle || C.app;
    var frag = document.createDocumentFragment();

    if (!C.endpoint) {
      frag.append(el('div', { class: 'testbar', role: 'note' },
        'Mod de probă: răspunsurile NU se salvează încă (lipsește adresa scriptului Google din config.js).'));
    }

    frag.append(el('header', { class: 'hero' },
      el('div', { class: 'hero-inner' },
        el('div', { class: 'hero-text' },
          C.kicker ? el('p', { class: 'hero-kicker', text: C.kicker }) : null,
          el('h1', { text: C.title }),
          C.subtitle ? el('p', { class: 'hero-sub', text: C.subtitle }) : null),
        C.heroImage ? el('img', { class: 'hero-img', src: C.heroImage, alt: C.heroAlt || '', width: 420, height: 260 }) : null)));

    var main = el('main', { class: 'wrap' });
    var tablist = el('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Alegeți ce doriți să trimiteți' });
    var tabs = [];
    var panels = [];

    C.tabs.forEach(function (tab, i) {
      var btn = el('button', {
        type: 'button', class: 'tab', role: 'tab', id: 'tab-' + tab.id,
        'aria-controls': 'panel-' + tab.id, 'aria-selected': 'false', tabindex: '-1',
        html: ICONS[tab.icon] || ''
      }, el('span', { class: 'tab-text' },
        el('strong', { text: tab.label }),
        tab.hint ? el('small', { text: tab.hint }) : null));
      btn.addEventListener('click', function () { select(i, false); });
      tabs.push(btn);
      tablist.append(btn);

      var last = tab.remember ? storage('get', rememberKey(tab)) : null;
      var intro = el('section', { class: 'card intro' },
        el('h2', { class: 'card-title', text: tab.title }),
        el('p', { class: 'card-desc', text: tab.intro }),
        (tab.notices || []).map(function (t) {
          return el('p', { class: 'notice' }, el('span', { html: ICONS.info }), el('span', { text: t }));
        }),
        last ? el('p', { class: 'notice warn' }, el('span', { html: ICONS.info }),
          el('span', { text: 'Ați mai trimis o evaluare de pe acest dispozitiv (' + formatDate(last) +
            '). Puteți trimite din nou dacă v-ați schimbat părerea.' })) : null);

      var panel = el('section', {
        class: 'panel', role: 'tabpanel', id: 'panel-' + tab.id,
        'aria-labelledby': 'tab-' + tab.id, hidden: true
      }, intro, buildForm(tab));
      panels.push(panel);
    });

    tablist.addEventListener('keydown', function (e) {
      var cur = tabs.indexOf(document.activeElement);
      if (cur === -1) return;
      var next = e.key === 'ArrowRight' ? cur + 1 : e.key === 'ArrowLeft' ? cur - 1
        : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
      if (next == null) return;
      e.preventDefault();
      select((next + tabs.length) % tabs.length, true);
    });

    function select(i, focus) {
      tabs.forEach(function (t, j) {
        t.setAttribute('aria-selected', String(i === j));
        t.tabIndex = i === j ? 0 : -1;
        panels[j].hidden = i !== j;
      });
      if (focus) tabs[i].focus();
      if (history.replaceState) history.replaceState(null, '', '#' + C.tabs[i].id);
    }

    main.append(tablist);
    panels.forEach(function (p) { main.append(p); });
    frag.append(main);

    frag.append(el('footer', { class: 'footer' },
      C.privacy ? el('p', { text: C.privacy }) : null,
      C.footer ? el('p', { class: 'footer-app', text: C.footer }) : null));

    root.replaceChildren(frag);

    var start = C.tabs.findIndex(function (t) { return '#' + t.id === location.hash; });
    select(start === -1 ? 0 : start, false);
  }

  render();
})();
