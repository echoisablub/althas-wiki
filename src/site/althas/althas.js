// Search and folding boxes
(() => {
  const d = document.getElementById('find'), i = document.getElementById('term'), h = document.getElementById('hits'); let docs = null, at = 0;
  const flat = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const plain = (s) => { const t = document.createElement('textarea'); t.innerHTML = s.replace(/<[^>]*>/g, ' '); return t.value.replace(/\[!\w+\][-+]?/g, '').replace(/\s+/g, ' ').trim(); };
  const open = async () => { if (d.open) return; d.showModal(); i.select(); if (!docs) { try { docs = (await (await fetch('/searchIndex.json')).json()).filter((x) => x.url !== '/').map((x) => ({ t: plain(x.title), u: x.url, c: plain(x.content) })); } catch (e) { h.innerHTML = '<p>The search could not be loaded. Try again in a moment.</p>'; return; } draw(); } };
  const mark = (n) => { const L = h.querySelectorAll('a'); if (!L.length) return; at = (n + L.length) % L.length; L.forEach((a, k) => a.classList.toggle('on', k === at)); L[at].scrollIntoView({ block: 'nearest' }); };
  const draw = () => {
    const q = flat(i.value.trim()); if (!docs) return; if (!q) { h.innerHTML = ''; return; } const w = q.split(/\s+/);
    const hit = docs.map((x) => { const t = flat(x.t), c = flat(x.c); if (!w.every((y) => t.includes(y) || c.includes(y))) return null; return { x, s: (t.startsWith(q) ? 100 : 0) + (t.includes(q) ? 50 : 0) + (c.includes(q) ? 5 : 0), p: c.indexOf(w[0]) }; }).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 12);
    h.innerHTML = hit.length ? hit.map(({ x, p }) => `<a href="${x.u}"><b>${esc(x.t)}</b><small>${esc((p > 40 ? '… ' : '') + x.c.slice(Math.max(0, p - 40), Math.max(0, p - 40) + 110))}</small></a>`).join('') : `<p>Nothing found for “${esc(i.value.trim())}”.</p>`; mark(0);
  };
  document.querySelector('.find').onclick = open; i.addEventListener('input', draw); d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  document.addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); open(); } if (!d.open) return; if (e.key === 'ArrowDown') { e.preventDefault(); mark(at + 1); } if (e.key === 'ArrowUp') { e.preventDefault(); mark(at - 1); } if (e.key === 'Enter') { const a = h.querySelector('a.on'); if (a && document.activeElement === i) location.href = a.href; } });
  document.querySelectorAll('.callout.is-collapsible .callout-title').forEach((t) => { const c = t.parentElement, set = () => t.setAttribute('aria-expanded', String(!c.classList.contains('is-collapsed'))); t.tabIndex = 0; t.setAttribute('role', 'button'); set(); const f = () => { c.classList.toggle('is-collapsed'); set(); }; t.onclick = f; t.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }; });
})();
