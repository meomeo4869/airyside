/* Chat nhóm nội bộ Admin + Staff, chia phòng theo mảng: Host và Uber & Log Acc. Dùng: <script src="teamchat.js" data-role="admin|staff"> */
(function () {
  var role = document.currentScript.getAttribute('data-role') === 'admin' ? 'admin' : 'staff';
  var me = role === 'admin' ? 'Admin' : (localStorage.getItem('myStaffName') || 'Staff');
  var skills = null;
  try { skills = JSON.parse(localStorage.getItem('myStaffSkills') || 'null'); } catch (e) {}
  skills = skills || ['uber', 'host', 'logacc'];
  if (!window.firebase) return;
  function start(skills) {
  var rooms = [];
  if (role === 'admin' || skills.indexOf('host') > -1) rooms.push({ k: 'host', t: 'Host' });
  if (role === 'admin' || skills.indexOf('uber') > -1 || skills.indexOf('logacc') > -1) rooms.push({ k: 'uber_logacc', t: 'Uber & Log Acc' });
  if (!rooms.length) return;

  var db = firebase.database(), cur = rooms[0].k, open = false, data = {};
  var w = document.createElement('div'); w.className = 'tc-wrap';
  w.innerHTML = '<button type="button" class="tc-fab" aria-label="Chat nhóm nội bộ" title="Chat nhóm nội bộ">💬<span class="tc-badge" hidden></span></button>' +
    '<section class="tc-panel" hidden aria-label="Chat nhóm nội bộ"><header><strong>Chat nhóm nội bộ</strong>' +
    '<button type="button" class="tc-x" aria-label="Đóng">✕</button></header><div class="tc-tabs"></div><div class="tc-list"></div>' +
    '<form class="tc-form"><input maxlength="500" placeholder="Nhắn cho cả nhóm..." aria-label="Nội dung tin nhắn"><button type="submit" aria-label="Gửi">➤</button></form></section>';
  document.body.appendChild(w);
  var fab = w.querySelector('.tc-fab'), panel = w.querySelector('.tc-panel'), tabs = w.querySelector('.tc-tabs'),
      list = w.querySelector('.tc-list'), badge = w.querySelector('.tc-badge'), inp = w.querySelector('input');

  function seenKey(k) { return 'tc_seen_' + role + '_' + k; }
  function msgs(k) { var o = data[k] || {}; return Object.keys(o).map(function (id) { return o[id]; }); }
  function unread(k) { var s = +localStorage.getItem(seenKey(k)) || 0; return msgs(k).filter(function (m) { return m.nguoiGui !== me && m.thoiGian > s; }).length; }
  function markSeen() { var a = msgs(cur); if (a.length) localStorage.setItem(seenKey(cur), Math.max.apply(null, a.map(function (m) { return m.thoiGian || 0; }))); }
  function hhmm(t) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }

  function renderTabs() {
    tabs.innerHTML = '';
    rooms.forEach(function (r) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'tc-tab' + (r.k === cur ? ' on' : '');
      var n = r.k === cur && open ? 0 : unread(r.k);
      b.textContent = r.t + (n ? ' (' + n + ')' : '');
      b.onclick = function () { cur = r.k; renderTabs(); renderList(); };
      tabs.appendChild(b);
    });
    var tot = 0; rooms.forEach(function (r) { tot += (r.k === cur && open) ? 0 : unread(r.k); });
    badge.hidden = !tot; badge.textContent = tot > 9 ? '9+' : tot;
  }
  function renderList() {
    list.innerHTML = '';
    var a = msgs(cur);
    if (!a.length) { var e = document.createElement('p'); e.className = 'tc-empty'; e.textContent = 'Chưa có tin nhắn. Hãy nhắn đầu tiên cho nhóm.'; list.appendChild(e); }
    a.forEach(function (m) {
      var mine = m.nguoiGui === me, d = document.createElement('div'); d.className = 'msg ' + (mine ? 'right' : 'left');
      if (!mine) { var n = document.createElement('div'); n.className = 'tc-name'; n.textContent = (m.icon || '') + ' ' + m.nguoiGui + (m.vaiTro === 'admin' && m.nguoiGui !== 'Admin' ? ' · Admin' : ''); d.appendChild(n); }
      d.appendChild(document.createTextNode(m.noiDung));
      var t = document.createElement('div'); t.className = 'tc-time'; t.textContent = m.thoiGian ? hhmm(m.thoiGian) : ''; d.appendChild(t);
      list.appendChild(d);
    });
    list.scrollTop = list.scrollHeight;
    if (open) { markSeen(); renderTabs(); }
  }
  rooms.forEach(function (r) {
    db.ref('chatNhom/' + r.k).limitToLast(60).on('value', function (s) { data[r.k] = s.val() || {}; renderTabs(); if (r.k === cur) renderList(); });
  });
  fab.onclick = function () { open = !open; panel.hidden = !open; if (open) { renderList(); inp.focus(); } renderTabs(); };
  w.querySelector('.tc-x').onclick = function () { open = false; panel.hidden = true; renderTabs(); };
  w.querySelector('form').onsubmit = function (e) {
    e.preventDefault(); var txt = inp.value.trim(); if (!txt) return; inp.value = '';
    db.ref('chatNhom/' + cur).push({ nguoiGui: me, icon: role === 'admin' ? '' : (localStorage.getItem('myIcon') || ''), vaiTro: role, noiDung: txt, thoiGian: firebase.database.ServerValue.TIMESTAMP });
  };
  renderTabs();
  }
  var booted = false;
  firebase.auth().onAuthStateChanged(function (u) {
    if (!u || booted) return; booted = true;
    if (role === 'admin') return start(skills);
    firebase.database().ref('danhSachStaff').once('value').then(function (s) {
      var all = s.val() || {}, sk = skills;
      Object.keys(all).forEach(function (k) { if (all[k].ten === me && Array.isArray(all[k].kyNang)) sk = all[k].kyNang; });
      start(sk);
    }, function () { start(skills); });
  });
})();
