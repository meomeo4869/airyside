/* Kênh Hỗ trợ khách hàng (tách riêng khỏi chat đơn hàng): thông báo hội viên/voucher + trò chuyện khách <-> admin. */
(function () {
  if (!window.firebase) return;
  var $ = function (i) { return document.getElementById(i); };
  function hhmm(t) { var d = new Date(t || 0); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ' ' + ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2); }
  function bong(box, ds, meNhan) {
    box.innerHTML = '';
    if (!ds.length) { var p = document.createElement('p'); p.className = 'empty-note'; p.textContent = 'Chưa có tin nhắn nào.'; box.appendChild(p); }
    ds.forEach(function (m) {
      var d = document.createElement('div'); d.className = 'msg ' + (m.nguoiGui === meNhan ? 'right' : 'left'); d.appendChild(document.createTextNode(m.noiDung));
      var t = document.createElement('div'); t.className = 'tc-time'; t.textContent = hhmm(m.thoiGian); d.appendChild(t); box.appendChild(d);
    });
    box.scrollTop = box.scrollHeight;
  }
  function danhSach(o) { return Object.keys(o || {}).sort().map(function (k) { return o[k]; }); }

  /* ---------- Phía khách ---------- */
  function khach() {
    var db = firebase.database(), uid, curEk = '', tb = {}, meta = {};
    var emailKey = function () { var e = (localStorage.getItem('sky_email') || '').trim().toLowerCase(); return e ? e.replace(/\./g, '_') : ''; };
    function chuaDoc() { return Object.keys(tb).filter(function (k) { return !tb[k].daDoc; }); }
    function ve() {
      var ids = chuaDoc(), n = ids.length + (meta.chuaDocKhach ? 1 : 0), bd = $('cskhBadge'), bn = $('cskhBanner');
      if (bd) { bd.hidden = !n; bd.textContent = n; }
      if (bn) {
        var moi = ids.map(function (k) { return tb[k]; }).sort(function (a, b) { return (b.thoiGian || 0) - (a.thoiGian || 0); })[0];
        bn.hidden = !n; if (n) $('cskhBannerTxt').textContent = moi ? moi.noiDung : 'Quản trị viên đã trả lời bạn trong mục Hỗ trợ.';
      }
      var box = $('cskhThongBao'); box.innerHTML = '';
      var ds = Object.keys(tb).map(function (k) { return tb[k]; }).sort(function (a, b) { return (b.thoiGian || 0) - (a.thoiGian || 0); });
      if (!ds.length) { var p = document.createElement('p'); p.className = 'empty-note'; p.textContent = emailKey() ? 'Chưa có thông báo nào.' : 'Nhập Gmail ở trên để xem thông báo hội viên và voucher.'; box.appendChild(p); }
      ds.forEach(function (m) { var d = document.createElement('div'); d.className = 'cskh-tb' + (m.daDoc ? '' : ' moi'); d.textContent = m.noiDung; var t = document.createElement('small'); t.textContent = hhmm(m.thoiGian); d.appendChild(t); box.appendChild(d); });
    }
    function ganTB() {
      var k = emailKey(); if (k === curEk) return;
      if (curEk) db.ref('thongBaoKhach/' + curEk).off(); curEk = k; tb = {};
      var eb = $('cskhEmailBox'); eb.innerHTML = '';
      if (!k) {
        var i = document.createElement('input'); i.type = 'email'; i.placeholder = 'Gmail bạn đã dùng khi đặt đơn'; i.style.cssText = 'flex:1;min-width:180px;margin:0';
        var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Lưu';
        b.onclick = function () { if (i.value.trim()) { localStorage.setItem('sky_email', i.value.trim().toLowerCase()); ganTB(); } };
        var r = document.createElement('div'); r.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px'; r.appendChild(i); r.appendChild(b); eb.appendChild(r); ve(); return;
      }
      db.ref('thongBaoKhach/' + k).on('value', function (s) { tb = s.val() || {}; ve(); });
    }
    function daXem() {
      chuaDoc().forEach(function (id) { db.ref('thongBaoKhach/' + curEk + '/' + id + '/daDoc').set(true); });
      if (meta.chuaDocKhach) db.ref('cskhMeta/' + uid + '/chuaDocKhach').set(false);
    }
    window.cskhMo = function () { ganTB(); setTimeout(daXem, 600); };
    skyKhach.sanSang(function () {
      uid = skyKhach.uid(); ganTB();
      db.ref('cskhMeta/' + uid).on('value', function (s) { meta = s.val() || {}; ve(); });
      db.ref('cskhTin/' + uid).limitToLast(50).on('value', function (s) { bong($('cskhList'), danhSach(s.val()), 'Khách'); });
      $('cskhForm').onsubmit = function (e) {
        e.preventDefault(); var t = $('cskhInput').value.trim(); if (!t) return; $('cskhInput').value = ''; var now = Date.now();
        db.ref('cskhTin/' + uid).push({ nguoiGui: 'Khách', noiDung: t, thoiGian: now });
        db.ref('cskhMeta/' + uid).update({ ten: localStorage.getItem('sky_name') || 'Khách', email: localStorage.getItem('sky_email') || '', lanCuoi: now, xemTruoc: t.slice(0, 60), chuaDocAdmin: true });
      };
    });
  }

  /* ---------- Phía admin ---------- */
  function admin() {
    var started = false;
    firebase.auth().onAuthStateChanged(function (u) { if (u && !started) { started = true; run(); } });
    function run() {
      var db = firebase.database(), metas = {}, cur = null, ref = null;
      function ds() {
        var box = $('cskhThreads'); box.innerHTML = '';
        var ks = Object.keys(metas).sort(function (a, b) { return (metas[b].lanCuoi || 0) - (metas[a].lanCuoi || 0); });
        if (!ks.length) { var p = document.createElement('p'); p.className = 'empty-note'; p.textContent = 'Chưa có khách nào nhắn.'; box.appendChild(p); }
        ks.forEach(function (k) {
          var m = metas[k], b = document.createElement('button'); b.type = 'button'; b.className = 'cskh-th' + (k === cur ? ' on' : '');
          var n = document.createElement('strong'); n.textContent = (m.ten || 'Khách') + (m.email ? ' · ' + m.email : ''); b.appendChild(n);
          var x = document.createElement('small'); x.textContent = (m.chuaDocAdmin ? '● ' : '') + (m.xemTruoc || ''); b.appendChild(x);
          b.onclick = function () { mo(k); }; box.appendChild(b);
        });
      }
      function mo(k) {
        cur = k; if (ref) ref.off(); ref = db.ref('cskhTin/' + k).limitToLast(60);
        ref.on('value', function (s) { bong($('cskhAdList'), danhSach(s.val()), 'Admin'); });
        db.ref('cskhMeta/' + k + '/chuaDocAdmin').set(false); ds();
      }
      db.ref('cskhMeta').on('value', function (s) { metas = s.val() || {}; ds(); });
      $('cskhAdForm').onsubmit = function (e) {
        e.preventDefault(); var t = $('cskhAdInput').value.trim(); if (!t || !cur) return; $('cskhAdInput').value = ''; var now = Date.now();
        db.ref('cskhTin/' + cur).push({ nguoiGui: 'Admin', noiDung: t, thoiGian: now });
        db.ref('cskhMeta/' + cur).update({ lanCuoi: now, xemTruoc: 'Admin: ' + t.slice(0, 50), chuaDocKhach: true, chuaDocAdmin: false });
      };
    }
  }
  function boot() { if ($('cskhKhach') && window.skyKhach) khach(); if ($('cskhAdmin')) admin(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
