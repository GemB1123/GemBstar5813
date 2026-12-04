/* THE EARTHSTROLOGY CHART FORMAT (Gemini, Dec 4 2026): one way to keep charts for the Device and every standalone app,
   so charts move between apps. Spec: docs/chart-format.md.
   - In each app, charts live in this browser's storage under the Device's own keys:
       apparatus-charts-v1   {charts:[record], favs:[id], ...}   (other fields are the Device's and are kept as they are)
       apparatus-recents-v1  [record]                            (Recents; never exported: they are cleared between clients)
   - A record: {id, name, type, date:'YYYY-MM-DD', time:'HH:MM', unknown, place:{label, lat, lon, tz}, notes?}
   - Between apps (and Mac, PC, phone): a chart file, Export Charts / Import Charts:
       {format:'earthstrology-charts', version:1, exported, from, charts:[record], favs:[id]}
   window.EACharts = {KEY, RKEY, read, recents, save, normalize, fileText, importText, download, pickFile}
   No server, no account: nothing leaves the device unless the person saves or sends the file. */
(function () {
  'use strict';
  var KEY = 'apparatus-charts-v1', RKEY = 'apparatus-recents-v1', FORMAT = 'earthstrology-charts';
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function read() { var o = get(KEY, {}) || {}; o.charts = Array.isArray(o.charts) ? o.charts : []; o.favs = Array.isArray(o.favs) ? o.favs : []; return o; }
  function recents() { var r = get(RKEY, []); return Array.isArray(r) ? r : []; }
  function save(o) { return set(KEY, o); }
  var two = function (n) { return String(n).padStart(2, '0'); };
  /* any chart record we have met (the Device's, AstroTarot's, the old AstroSynth panel's {d, t, u}) -> the standard record, or null */
  function normalize(r) {
    if (!r || typeof r !== 'object') return null;
    var date = r.date || r.d, time = r.time != null ? r.time : r.t, unknown = !!(r.unknown != null ? r.unknown : r.u), p = r.place || {};
    if (!/^-?\d{1,6}-\d{2}-\d{2}$/.test(String(date || ''))) return null;
    var lat = +(p.lat != null ? p.lat : p.latitude), lon = +(p.lon != null ? p.lon : p.longitude), tz = p.tz || p.timezone;
    if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180 || !tz) return null;
    var m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(String(time || '')), tm = m ? two(m[1]) + ':' + m[2] + (m[3] && m[3] !== '00' ? ':' + m[3] : '') : '12:00';
    var out = { id: String(r.id || ('c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6))), name: String(r.name || 'Chart').slice(0, 80), type: r.type || 'Birth',
      date: String(date), time: unknown ? (m ? tm : '12:00') : tm, unknown: unknown, place: { label: String(p.label || p.q || p.name || ''), lat: lat, lon: lon, tz: String(tz) } };
    ['cal', 'ut', 'notes'].forEach(function (k) { if (r[k] != null && r[k] !== '') out[k] = r[k]; });
    return out;
  }
  var same = function (a, b) { return a.name === b.name && a.date === b.date && a.time === b.time && Math.abs(a.place.lat - b.place.lat) < 1e-3 && Math.abs(a.place.lon - b.place.lon) < 1e-3; };
  /* the chart file: saved charts and favorites (Gemini's own chart rides along only if she saved it); Recents stay behind */
  function fileText(from) {
    var o = read(), charts = o.charts.map(normalize).filter(Boolean), ids = {};
    charts.forEach(function (c) { ids[c.id] = 1; });
    return JSON.stringify({ format: FORMAT, version: 1, exported: new Date().toISOString(), from: from || 'Earthstrology', charts: charts, favs: o.favs.filter(function (id) { return ids[id]; }) }, null, 1);
  }
  /* bring a chart file (or a plain list of records) into this app's charts: new charts are added, ones already here are skipped */
  function importText(txt) {
    var j; try { j = JSON.parse(txt); } catch (e) { return { error: 'This is not an Earthstrology chart file.' }; }
    var list = Array.isArray(j) ? j : j && Array.isArray(j.charts) ? j.charts : j && Array.isArray(j.L) ? j.L : null;
    if (!list) return { error: 'This is not an Earthstrology chart file.' };
    var favIn = j && Array.isArray(j.favs) ? j.favs : [], o = read(), have = o.charts.map(normalize).filter(Boolean), added = 0, skipped = 0, bad = 0, map = {};
    list.forEach(function (r) {
      var c = normalize(r); if (!c) { bad++; return; }
      var hit = have.filter(function (h) { return same(h, c); })[0];
      if (hit) { skipped++; map[c.id] = hit.id; return; }
      if (have.some(function (h) { return h.id === c.id; })) c.id = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      map[r.id || c.id] = c.id; o.charts.push(c); have.push(c); added++;
    });
    favIn.forEach(function (id) { var nid = map[id]; if (nid && o.favs.indexOf(nid) < 0) o.favs.push(nid); });
    if (added && !save(o)) return { error: 'This browser would not save the charts (a private window or blocked site data).' };
    return { added: added, skipped: skipped, bad: bad };
  }
  /* save a file: the host's downloads, the Save box, or a plain download */
  async function download(name, text, type) {
    var blob = new Blob([text], { type: type || 'application/json' }), dl = null;
    try { dl = window.claude && await window.claude.use('downloads'); } catch (e) {}
    if (dl) { await dl.save({ filename: name, data: blob }); return 'saved'; }
    if (window.showSaveFilePicker) { var h = await window.showSaveFilePicker({ suggestedName: name, types: [{ description: 'Earthstrology Charts', accept: { 'application/json': ['.json'] } }] }); var w = await h.createWritable(); await w.write(blob); await w.close(); return 'saved'; }
    var u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; a.addEventListener('click', function (e) { e.stopPropagation(); }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 2000); return 'downloads';
  }
  function pickFile() {
    return new Promise(function (res) {
      var i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.style.display = 'none'; i.addEventListener('click', function (e) { e.stopPropagation(); });   /* the app's own click-away does not close the open menu */
      i.addEventListener('change', function () { var f = i.files && i.files[0]; i.remove(); if (!f) return res(null); f.text().then(res, function () { res(null); }); });
      document.body.appendChild(i); i.click();
    });
  }
  window.EACharts = { KEY: KEY, RKEY: RKEY, FORMAT: FORMAT, read: read, recents: recents, save: save, normalize: normalize, fileText: fileText, importText: importText, download: download, pickFile: pickFile };
})();
