window.lucide?.createIcons();
const data = { revenue: [22000, 18000, 24000, 31000, 27000, 36000, 41000, 39000, 47000, 44000], traffic: { organic: 42, direct: 28, social: 18, referral: 12 }, activity: { sessions: [45,62,55,78,68,35,52], signups: [64,40,72,52,86,48,68] } };

const $ = (s, root = document) => root.querySelector(s);
document.querySelectorAll('[data-heatmap]').forEach((map) => {
  map.innerHTML = Array.from({ length: 35 }, (_, i) => `<i class="heat-${(i * 7) % 5 + 1}"></i>`).join('');
});
const modal = $('#modal');
document.querySelector('[data-modal-open]')?.addEventListener('click', () => { modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); });
document.querySelector('[data-modal-close]')?.addEventListener('click', () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); });
modal?.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });

$('#theme-toggle')?.addEventListener('click', () => document.body.classList.toggle('dark-mode'));
document.querySelector('[data-open-sidebar]')?.addEventListener('click', () => $('#sidebar').classList.remove('-translate-x-full'));
document.querySelector('[data-close-sidebar]')?.addEventListener('click', () => $('#sidebar').classList.add('-translate-x-full'));

if (window.Lenis) { const lenis = new Lenis({ duration: 1.1, smoothWheel: true }); const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
if (window.gsap) {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chartMotion = prefersReducedMotion ? { duration: 0 } : { duration: 1.15, ease: 'power3.out' };
  const revealed = new WeakSet();
  const reveal = (element) => {
    if (revealed.has(element)) return;
    revealed.add(element);
    gsap.from(element, { y: prefersReducedMotion ? 0 : 14, opacity: 0, duration: prefersReducedMotion ? 0 : .55, ease: 'power3.out' });
  };
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { reveal(entry.target); observer.unobserve(entry.target); } }), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
  } else document.querySelectorAll('.reveal').forEach(reveal);

  document.querySelectorAll('.main-line').forEach((line) => {
    const length = line.getTotalLength();
    gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
    gsap.to(line, { strokeDashoffset: 0, ...chartMotion, delay: .55 });
  });
  gsap.from('.area-fill', { opacity: 0, duration: prefersReducedMotion ? 0 : .65, delay: .8, ease: 'power2.out' });
  gsap.from('.target-line', { opacity: 0, duration: prefersReducedMotion ? 0 : .5, delay: 1, ease: 'power2.out' });
  gsap.from('.chart-point', { scale: 0, transformOrigin: 'center', duration: prefersReducedMotion ? 0 : .45, delay: 1.35, ease: 'back.out(2)' });
  gsap.from('.bar-pair i', { scaleY: 0, transformOrigin: 'bottom', duration: prefersReducedMotion ? 0 : .7, stagger: prefersReducedMotion ? 0 : .045, delay: .65, ease: 'back.out(1.5)' });
  gsap.from('.spark i', { scaleY: 0, transformOrigin: 'bottom', duration: prefersReducedMotion ? 0 : .45, stagger: prefersReducedMotion ? 0 : .035, delay: .5, ease: 'power2.out' });
  gsap.from('.donut', { rotation: -130, scale: .72, opacity: 0, duration: prefersReducedMotion ? 0 : 1, delay: .65, ease: 'back.out(1.4)' });
  document.querySelectorAll('[data-progress]').forEach((bar) => {
    const target = Number(bar.dataset.progress || 0);
    gsap.to(bar, { width: `${target}%`, duration: prefersReducedMotion ? 0 : 1.2, delay: .55, ease: 'power3.out' });
  });

  document.querySelectorAll('.panel').forEach((panel) => {
    panel.addEventListener('mouseenter', () => { if (!prefersReducedMotion) gsap.to(panel, { y: -3, duration: .25, ease: 'power2.out' }); });
    panel.addEventListener('mouseleave', () => { if (!prefersReducedMotion) gsap.to(panel, { y: 0, duration: .35, ease: 'power2.out' }); });
  });
}

document.querySelectorAll('.nav-item').forEach((item) => item.addEventListener('click', () => { document.querySelectorAll('.nav-item').forEach((n) => n.classList.remove('active')); item.classList.add('active'); }));
document.addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); document.querySelector('.sm\\:flex')?.classList.add('ring-2','ring-violet'); } if (e.key === 'Escape') modal?.classList.remove('open'); });
document.querySelector('[data-export]')?.addEventListener('click', () => {
  const csv = 'Metric,Value\nRevenue,42389\nActive users,18294\nConversion rate,6.84%';
  const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'orbit-dashboard-export.csv'; link.click(); URL.revokeObjectURL(url);
});
document.querySelector('[data-share]')?.addEventListener('click', async (e) => { const button = e.currentTarget.querySelector('[data-share-label]'); try { await navigator.clipboard.writeText(window.location.href); button.textContent = 'Copied'; setTimeout(() => { button.textContent = 'Share view'; }, 1600); } catch { button.textContent = 'Copy unavailable'; } });

// Each instance manages its own selection and roving keyboard focus.
document.querySelectorAll('[data-tabs]').forEach((component) => {
  const tabs = [...component.querySelectorAll('[role="tab"]')];
  const select = (selected) => {
    tabs.forEach((tab) => {
      const active = tab === selected;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    });
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (event) => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      select(tabs[next]);
      tabs[next].focus();
    });
  });
});

// Configure each gate component independently with data-steps and data-current.
document.querySelectorAll('[data-stepper]').forEach((component) => {
  const countControl = component.querySelector('[data-step-count]');
  const currentControl = component.querySelector('[data-current-step]');
  let count = Math.max(3, Math.min(8, Number(component.dataset.steps) || 5));
  let current = Math.max(1, Math.min(count, Number(component.dataset.current) || 3));
  const render = () => {
    countControl.value = String(count);
    currentControl.innerHTML = Array.from({ length: count }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('');
    currentControl.value = String(current);
    component.querySelector('[data-step-track]').innerHTML = Array.from({ length: count }, (_, i) => {
      const step = i + 1;
      return `<li class="gate-step ${step < current ? 'complete' : step === current ? 'current' : ''}"${step === current ? ' aria-current="step"' : ''}><span class="gate-number">${step}</span><span class="gate-label">Step ${step}</span><span class="sr-only">${step < current ? 'Complete' : step === current ? 'In progress' : 'Upcoming'}</span></li>`;
    }).join('');
    component.querySelector('[data-step-summary]').textContent = `Step ${current} of ${count}`;
    component.querySelector('[data-step-status]').textContent = `${current - 1} of ${count} stages complete`;
    component.querySelector('[data-step-back]').disabled = current === 1;
    component.querySelector('[data-step-next]').disabled = current === count;
    component.dataset.steps = count;
    component.dataset.current = current;
  };
  countControl.addEventListener('change', () => { count = Number(countControl.value); current = Math.min(current, count); render(); });
  currentControl.addEventListener('change', () => { current = Number(currentControl.value); render(); });
  component.querySelector('[data-step-back]').addEventListener('click', () => { current = Math.max(1, current - 1); render(); });
  component.querySelector('[data-step-next]').addEventListener('click', () => { current = Math.min(count, current + 1); render(); });
  render();
});

// File metadata demo: tags stay local to each widget instance.
document.querySelectorAll('[data-file-tags]').forEach((widget) => {
  const files = [
    { name: 'Brand guidelines.pdf', type: 'PDF', size: '2.4 MB', tags: ['Design', 'Approved'] },
    { name: 'Invoice December.xlsx', type: 'XLSX', size: '184 KB', tags: ['Invoice', 'Finance'] },
    { name: 'Homepage mockup.png', type: 'PNG', size: '3.1 MB', tags: ['Design', 'Draft'] }
  ];
  const list = widget.querySelector('[data-file-list]');
  const filter = widget.querySelector('[data-file-filter]');
  const message = widget.querySelector('[data-file-message]');
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const render = () => {
    const selected = filter.value;
    const tags = [...new Set(files.flatMap(file => file.tags))].sort();
    filter.replaceChildren(new Option('All files', ''), ...tags.map(tag => new Option(tag, tag)));
    filter.value = tags.includes(selected) ? selected : '';
    list.replaceChildren();
    const visible = files.filter(file => !filter.value || file.tags.includes(filter.value));
    visible.forEach(file => {
      const row = make('div', 'file-row');
      const heading = make('div', 'file-heading');
      heading.append(make('span', 'file-type', file.type), make('strong', 'file-name', file.name), make('span', 'file-size', file.size));
      const chips = make('div', 'file-tags');
      file.tags.forEach((tag, index) => {
        const chip = make('span', `file-tag file-tag-${index % 3}`);
        const remove = make('button', 'file-tag-remove', '×');
        remove.type = 'button';
        remove.setAttribute('aria-label', `Remove ${tag} tag from ${file.name}`);
        remove.addEventListener('click', () => { file.tags = file.tags.filter(value => value !== tag); render(); message.textContent = `Removed ${tag} from ${file.name}.`; filter.focus(); });
        chip.append(make('span', '', tag), remove); chips.append(chip);
      });
      const form = make('form', 'file-tag-form');
      const input = make('input', 'input');
      input.placeholder = 'New tag'; input.maxLength = 24; input.required = true;
      input.setAttribute('aria-label', `New tag for ${file.name}`);
      const add = make('button', 'file-tag-add', '+ Add tag'); add.type = 'submit';
      form.append(input, add);
      form.addEventListener('submit', event => {
        event.preventDefault();
        const tag = input.value.trim();
        if (!tag) { input.focus(); return; }
        if (file.tags.some(value => value.toLowerCase() === tag.toLowerCase())) { message.textContent = `${file.name} already has that tag.`; return; }
        file.tags.push(tag); render(); message.textContent = `Added ${tag} to ${file.name}.`;
        list.querySelectorAll('input')[visible.indexOf(file)]?.focus();
      });
      row.append(heading, chips, form); list.append(row);
    });
    message.textContent = visible.length ? `${visible.length} ${visible.length === 1 ? 'file' : 'files'} shown` : 'No files match this tag.';
  };
  filter.addEventListener('change', render);
  render();
});

// Category tag cloud: a single selection filters a local article catalogue.
document.querySelectorAll('[data-category-cloud]').forEach((widget) => {
  const categories = ['Apple', 'Audio', 'Design', 'Featured', 'Gadgets', 'Google', 'Internet', 'Cameras', 'Linux', 'Microsoft', 'Mobile', 'Monitors', 'Reviews', 'Retro', 'Robotics', 'Software', 'Solar', 'Sony', 'TV', 'DIY', 'USB', 'Video', 'Games', 'Windows', 'Photography and creative inspiration', 'Productivity tools for small teams'];
  const articles = categories.map((category, index) => ({
    title: `${category}: ideas, news & inspiration`,
    categories: [category, categories[(index + 3) % categories.length]]
  }));
  const buttons = widget.querySelector('[data-category-buttons]');
  const results = widget.querySelector('[data-category-results]');
  let selected = '';
  const render = () => {
    buttons.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === selected)));
    const matching = articles.filter(article => !selected || article.categories.includes(selected));
    results.replaceChildren(...matching.slice(0, 3).map(article => {
      const row = document.createElement('li');
      const title = document.createElement('strong'); title.textContent = article.title;
      const meta = document.createElement('span'); meta.textContent = article.categories.join(' / ');
      row.append(title, meta); return row;
    }));
    widget.querySelector('[data-category-heading]').textContent = selected || 'All articles';
    widget.querySelector('[data-category-status]').textContent = `${matching.length} articles${matching.length > 3 ? ' · showing the first 3' : ''}`;
    widget.querySelector('[data-category-reset]').disabled = !selected;
  };
  categories.forEach((category, index) => {
    const button = document.createElement('button'); button.type = 'button';
    button.className = `category-pill category-tone-${index % 3}`;
    button.dataset.category = category;
    button.title = category;
    button.setAttribute('aria-label', category);
    const icon = document.createElement('i');
    icon.dataset.lucide = ({ Audio: 'headphones', Design: 'palette', Featured: 'star', Cameras: 'camera', Mobile: 'smartphone', Software: 'code', Games: 'gamepad-2', Video: 'video', Monitors: 'monitor' })[category] || 'tag';
    icon.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span'); label.className = 'category-label'; label.textContent = category;
    button.append(icon, label);
    button.addEventListener('click', () => { selected = selected === category ? '' : category; render(); });
    buttons.append(button);
  });
  window.lucide?.createIcons();
  widget.querySelector('[data-category-reset]').addEventListener('click', () => { selected = ''; render(); });
  render();
});
