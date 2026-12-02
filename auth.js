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
      function run() {
        A().onAuthStateChanged(function (u) {
          if (!u) return out();
          var db = firebase.database();
          db.ref('admins/' + u.uid).once('value').then(function (a) {
            if (a.val()) return show();
            if (vaiTro === 'admin') { A().signOut(); return out(); }
            return db.ref('staffUid/' + u.uid).once('value').then(function (s) { if (s.val()) show(); else { A().signOut(); out(); } });
          }).catch(out);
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
