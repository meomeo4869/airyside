/* Tiện ích cho sảnh, staff, admin: báo đơn mới / tin nhắn (âm báo + thông báo) và tin nhắn nhanh. Được icons.js nạp tự động. */
(function () {
  var p = location.pathname, role = /admin/i.test(p) ? 'admin' : /staff/i.test(p) ? 'staff' : /lobby/i.test(p) ? 'khach' : null;
  window.__skyExtras = role; console.info('[extras] đã nạp, vai trò:', role);
  try {
  var QR = { staff: ['Mình đã gửi mã kết bạn nhé', 'Bạn online chưa?', 'Mình vào nhé', 'Bạn chờ mình chút nhé', 'Cảm ơn bạn!'], khach: ['Mình online rồi', 'Mình đã gửi mã kết bạn', 'Bạn chờ mình chút nhé', 'Cảm ơn bạn!'] };
  var inp = document.getElementById(role === 'staff' ? 'nhapTinStaff' : 'nhapTinKhach'), btn = document.getElementById(role === 'staff' ? 'btnGuiTinStaff' : 'btnGuiTinKhach');
  if (QR[role] && inp && btn) {
    var row = document.createElement('div'); row.className = 'qr';
    QR[role].forEach(function (t) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = function () { if (inp.disabled) return; inp.value = t; btn.click(); }; row.appendChild(b); });
    var bar = inp.closest('.chat-container').querySelector('.chat-actionbar'); bar.parentNode.insertBefore(row, bar);
    var sync = function () { row.hidden = inp.disabled; }; sync();
    new MutationObserver(sync).observe(inp, { attributes: true, attributeFilter: ['disabled'] });
  }
  } catch (e) { console.warn('[extras] tin nhắn nhanh lỗi', e); }
  if (!role || !window.firebase) return;
  var db; try { db = firebase.database(); } catch (e) { return; }
  var icon = localStorage.getItem('myIcon') || '', skills = ['uber', 'host', 'logacc'];
  try { skills = JSON.parse(localStorage.getItem('myStaffSkills')) || skills; } catch (e) {}
  var on = localStorage.getItem('sky_notify') !== 'off', ctx, unseen = 0, title0 = document.title, prev = null, watched = {}, pill, toastEl;

  /* ----- Âm báo, toast, thông báo trình duyệt ----- */
  function ting() {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume();
      [880, 1320].forEach(function (f, i) {
        var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.12;
        o.frequency.value = f; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        o.start(t); o.stop(t + 0.4);
      });
    } catch (e) {}
  }
  function toast(msg) {
    if (toastEl) toastEl.remove();
    toastEl = document.createElement('div'); toastEl.className = 'nt-toast'; toastEl.setAttribute('role', 'status'); toastEl.textContent = msg;
    document.body.appendChild(toastEl); var el = toastEl; setTimeout(function () { el.remove(); }, 5500);
  }
  function notify(msg) {
    if (!on) return;
    ting(); toast(msg);
    if (document.hidden) {
      unseen++; document.title = '(' + unseen + ') ' + title0;
      try { if (window.Notification && Notification.permission === 'granted') new Notification('Sky Service', { body: msg, tag: 'sky' }); } catch (e) {}
    }
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { unseen = 0; document.title = title0; } });
  function unlock() { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) {} }
  ['click', 'touchstart', 'keydown'].forEach(function (ev) { document.addEventListener(ev, unlock); });

  function pillText() { pill.textContent = !on ? 'Âm báo: Tắt' : (window.Notification && Notification.permission === 'default' ? 'Bật thông báo' : 'Âm báo: Bật'); }
  pill = document.createElement('button'); pill.type = 'button'; pill.className = 'nt-pill';
  pill.onclick = function () {
    if (on && window.Notification && Notification.permission === 'default') { try { Notification.requestPermission().then(pillText); } catch (e) { pillText(); } ting(); return; }
    on = !on; localStorage.setItem('sky_notify', on ? 'on' : 'off'); if (on) ting(); pillText();
  };
  document.body.appendChild(pill); pillText();

  /* ----- Theo dõi thay đổi đơn hàng ----- */
  function nm(v) { return (v.mangDichVu || '').toUpperCase() + ' - ' + (v.cuThe || ''); }
  function mine(k) { return Array.isArray(window.myOrderIds) && window.myOrderIds.indexOf(k) > -1; }
  function diff(k, v, o) {
    if (role === 'admin') {
      if (!o) notify('Đơn mới: ' + nm(v));
      else if (!o.daNhan && v.daNhan && v.thanhToan === 'Tien_VND' && !v.daThanhToanFull) notify('Đơn tiền cần duyệt thanh toán: ' + nm(v));
    } else if (role === 'staff') {
      if (!o) { if (!v.daNhan && skills.indexOf(v.mangDichVu) > -1 && (!v.staffChiDinh || v.staffChiDinh === icon)) notify((v.staffChiDinh === icon ? 'Đơn dành riêng cho bạn: ' : 'Đơn mới: ') + nm(v)); }
      else if (icon && v.staffNhan === icon) {
        if (!o.daThanhToanFull && v.daThanhToanFull && v.thanhToan === 'Tien_VND') notify('Khách đã thanh toán, bạn có thể bắt đầu: ' + nm(v));
        if (!o.khachHoanThanh && v.khachHoanThanh && !v.staffHoanThanh) notify('Khách báo đã xong, hãy xác nhận: ' + nm(v));
        if (!o.soTimMoiNgay && v.soTimMoiNgay) notify('Khách đã chọn số Tim mỗi ngày: ' + nm(v));
      }
    } else if (o && mine(k)) {
      if (!o.daNhan && v.daNhan) notify('Staff đã nhận đơn của bạn: ' + nm(v));
      if (!o.daThanhToanFull && v.daThanhToanFull && v.thanhToan === 'Tien_VND') notify('Admin đã xác nhận thanh toán, bạn có thể chat với staff');
      if (!o.staffHoanThanh && v.staffHoanThanh && !v.khachHoanThanh) notify('Staff báo đã xong, hãy xác nhận: ' + nm(v));
    }
  }
  function rooms(d) {
    if (role === 'admin') return;
    Object.keys(d).forEach(function (k) {
      var v = d[k];
      if (watched[k] || v.trangThai === 'hoan_thanh') return;
      if (role === 'staff' ? !(icon && v.staffNhan === icon) : !mine(k)) return;
      watched[k] = true;
      var ref = db.ref('phongChat/' + k + '/tinNhan');
      ref.limitToLast(1).once('value', function (s) {
        var last = null; s.forEach(function (c) { last = c.key; });
        ref.orderByKey().startAt(last || '').on('child_added', function (c) {
          if (c.key === last) return;
          var m = c.val() || {}, open = !document.hidden && (role === 'staff' ? window.activeStaffChatId === k : window.activeChatOrderId === k);
          var other = role === 'staff' ? m.nguoiGui === 'Khách' : (m.nguoiGui !== 'Khách' && m.nguoiGui !== 'Hệ thống');
          if (other && !open) notify((role === 'staff' ? 'Khách' : m.nguoiGui) + ': ' + String(m.noiDung || '').slice(0, 80));
        });
      });
    });
  }
  if (role === 'khach') {
    var seen = {};
    var gan = function () {
      (window.myOrderIds || []).forEach(function (id) {
        if (seen.hasOwnProperty(id)) return; seen[id] = null;
        db.ref('donHangSky/' + id).on('value', function (s) {
          var v = s.val(), o = seen[id]; if (v && o) diff(id, v, o); seen[id] = v;
          if (v) { var mp = {}; mp[id] = v; rooms(mp); }
        });
      });
    };
    skyKhach.sanSang(function () { gan(); setInterval(gan, 5000); });
  } else {
  db.ref('donHangSky').on('value', function (s) {
    var d = s.val() || {};
    if (prev !== null) {
      Object.keys(d).forEach(function (k) { diff(k, d[k], prev[k]); });
      Object.keys(prev).forEach(function (k) {
        var o = prev[k]; if (d[k] || o.trangThai === 'hoan_thanh' || role === 'khach') return;
        if (role === 'admin' || (role === 'staff' && icon && o.staffNhan === icon)) notify('Đơn đã bị hủy: ' + nm(o) + (o.tenKhach ? ' (' + o.tenKhach + ')' : ''));
      });
    }
    prev = d; rooms(d);
  });
  }
  if (role === 'admin') { var rp = null; db.ref('danhSachBaoCao').on('value', function (s) { var n = Object.keys(s.val() || {}).length; if (rp !== null && n > rp) notify('Có báo cáo mới cần xử lý'); rp = n; });
    db.ref('cskhMeta').on('child_changed', function (s) { var m = s.val() || {}; if (m.chuaDocAdmin) notify('Khách nhắn kênh hỗ trợ: ' + (m.ten || 'Khách') + ' - ' + (m.xemTruoc || '')); });
    var cs = {}, t0 = Date.now();
    db.ref('lichSuHuy').on('child_added', function (s) {
      var m = s.val() || {}; if (!m.muon) return;
      var a = cs[m.key] = (cs[m.key] || []); a.push(m.thoiGian || 0);
      if ((m.thoiGian || 0) > t0 - 2000) { var n = a.filter(function (t) { return t > Date.now() - 30 * 864e5; }).length; if (n >= 3) notify((m.ten || 'Khách') + ' đã hủy muộn ' + n + ' lần trong 30 ngày'); }
    });
  }

})();
