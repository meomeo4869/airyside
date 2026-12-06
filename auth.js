/* Bảo mật: đăng nhập thật bằng Firebase Authentication cho staff và admin. */
(function () {
  var DOMAIN = '@staff.airyside.app'; /* email nội bộ, không cần là hộp thư thật */
  var A = function () { return firebase.auth(); };
  var api = window.skyAuth = {
    emailStaff: function (key) { return String(key).toLowerCase() + DOMAIN; },
    dangNhapStaff: function (key, pass) { return A().signInWithEmailAndPassword(api.emailStaff(key), pass); },
    dangNhapAdmin: function (email, pass) { return A().signInWithEmailAndPassword(email, pass); },
    dangXuat: function () { try { sessionStorage.clear(); } catch (e) {} return A().signOut(); },
    /* tạo tài khoản cho staff mà không đăng xuất admin (dùng app phụ) */
    taoTaiKhoanStaff: function (key, pass) {
      var app2; try { app2 = firebase.app('tao'); } catch (e) { app2 = firebase.initializeApp(firebase.app().options, 'tao'); }
      return app2.auth().createUserWithEmailAndPassword(api.emailStaff(key), pass).then(function (c) {
        var uid = c.user.uid; return app2.auth().signOut().then(function () { return uid; });
      });
    },
    baoVe: function (vaiTro) {
      var show = function () { document.body.style.visibility = 'visible'; }, out = function () { location.replace('index.html'); };
      function loi(msg, u) { try { A().signOut(); } catch (e) {} alert(msg + (u ? '\n\nUID của tài khoản vừa đăng nhập:\n' + u.uid : '')); out(); }
      function run() {
        A().onAuthStateChanged(function (u) {
          if (!u) { alert('Chưa đăng nhập, hoặc trình duyệt không lưu được phiên đăng nhập (thử tắt chế độ ẩn danh).'); return out(); }
          var db = firebase.database();
          db.ref('admins/' + u.uid).once('value').then(function (a) {
            if (a.val()) return show();
            if (vaiTro === 'admin') return loi('Đăng nhập thành công nhưng tài khoản này chưa được cấp quyền admin.\nTrong Realtime Database hãy tạo: admins / <UID bên dưới> = true (đúng chữ hoa, chữ thường, không dư khoảng trắng).', u);
            return db.ref('staffUid/' + u.uid).once('value').then(function (s) {
              if (s.val()) show(); else loi('Tài khoản này chưa được cấp quyền Staff. Hãy nhờ admin chuyển hoặc tạo tài khoản staff.', u);
            });
          }).catch(function (e) { loi('Không đọc được dữ liệu phân quyền: ' + (e.code || e.message), u); });
        });
      }
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
    }
  };
  /* Công cụ chuyển staff cũ (mật khẩu chữ thường) sang tài khoản thật: chỉ có ở trang admin */
  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.getElementById('btnChuyenStaff'); if (!btn) return;
    var out = document.getElementById('secKetQua');
    function rnd() { var c = 'abcdefghjkmnpqrstuvwxyz23456789', b = new Uint32Array(8), s = ''; crypto.getRandomValues(b); for (var i = 0; i < 8; i++) s += c[b[i] % c.length]; return s; }
    btn.onclick = function () {
      var db = firebase.database(); btn.disabled = true; out.textContent = 'Đang xử lý...';
      db.ref('danhSachStaff').once('value').then(function (s) {
        var all = s.val() || {}, ks = Object.keys(all).filter(function (k) { return !all[k].uid; }), rows = [], chain = Promise.resolve();
        if (!ks.length) { out.textContent = 'Không có staff nào cần chuyển.'; btn.disabled = false; return; }
        ks.forEach(function (k) {
          chain = chain.then(function () {
            var pw = rnd();
            return skyAuth.taoTaiKhoanStaff(k, pw).then(function (uid) {
              var up = {}; up['danhSachStaff/' + k + '/uid'] = uid; up['danhSachStaff/' + k + '/pass'] = null; up['staffUid/' + uid] = k;
              return db.ref().update(up).then(function () { rows.push([all[k].ten, pw]); });
            }).catch(function (e) { rows.push([all[k].ten, 'Lỗi: ' + (e.code || e.message)]); });
          });
        });
        return chain.then(function () {
          out.innerHTML = '<p class="hint">Chép mật khẩu mới gửi riêng cho từng staff. Trang này sẽ không hiện lại mật khẩu.</p>';
          var t = document.createElement('table'); t.className = 'admin-table';
          rows.forEach(function (r) { var tr = t.insertRow(); tr.insertCell().textContent = r[0]; var c = tr.insertCell(); c.textContent = r[1]; c.style.fontFamily = 'monospace'; });
          out.appendChild(t); btn.disabled = false;
        });
      }).catch(function (e) { out.textContent = 'Lỗi: ' + e.message; btn.disabled = false; });
    };
  });
})();

/* Khách: đăng nhập ẩn danh để mỗi đơn có "chủ đơn" (khachUid). Chỉ chạy ở sảnh và trang đặt đơn. */
window.skyKhach = (function () {
  var q = [], ready = false, dang = false;
  function xong() { ready = true; q.splice(0).forEach(function (f) { try { f(); } catch (e) { console.error(e); } }); }
  function init() {
    if (!/lobby|order/i.test(location.pathname)) return;
    firebase.auth().onAuthStateChanged(function (u) {
      if (u) return xong();
      if (!dang) { dang = true; firebase.auth().signInAnonymously().catch(function (e) { console.error('Đăng nhập ẩn danh lỗi', e); window.skyKhach.loi = e.code || e.message; }); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  return { sanSang: function (cb) { ready ? cb() : q.push(cb); }, uid: function () { var u = firebase.auth().currentUser; return u ? u.uid : null; } };
})();

/* Chẩn đoán: khi Firebase từ chối quyền đọc/ghi, hiện thông báo nhỏ kèm đường dẫn. Tắt: localStorage.sky_debug = '0' */
(function () {
  try {
    var QP = firebase.database.Query.prototype, RP = firebase.database.Reference.prototype, on0 = QP.on, last = {};
    function bao(loai, ref, e) {
      if (!e || !(e.code === 'PERMISSION_DENIED' || /permission_denied/i.test(e.message || ''))) return;
      var p = String(ref).replace(/^https?:\/\/[^/]+/, ''), now = Date.now();
      console.error('[Firebase] Không có quyền ' + loai + ' ' + p, e);
      if (localStorage.getItem('sky_debug') === '0' || (last[p] && now - last[p] < 10000)) return; last[p] = now;
      var d = document.createElement('div'); d.className = 'sky-dbg'; d.textContent = 'Không có quyền ' + loai + ': ' + p;
      document.body.appendChild(d); setTimeout(function () { d.remove(); }, 8000);
    }
    QP.on = function (ev, cb, cancel, ctx) {
      var self = this; if (cancel === undefined) cancel = function (e) { bao('đọc', self, e); };
      return on0.call(this, ev, cb, cancel, ctx);
    };
    ['set', 'update', 'remove'].forEach(function (n) {
      var f = RP[n]; RP[n] = function () { var self = this, p = f.apply(this, arguments); if (p && p.catch) p.catch(function (e) { bao('ghi', self, e); }); return p; };
    });
  } catch (e) { console.warn('[auth] chẩn đoán lỗi', e); }
})();
