/* Cuan Ku Cloud: Firebase (Google login, Firestore) untuk pesanan otomatis dan cadangan.
   Dimuat malas: bila tidak ada internet, aplikasi tetap jalan seperti biasa. */
(function () {
  'use strict';
  var CFG = {
    apiKey: 'AIzaSyDGB6MI7w0DI_AGw7eMf2qHb-AemYj8aR4',
    authDomain: 'cuanku-umkm.firebaseapp.com',
    projectId: 'cuanku-umkm',
    storageBucket: 'cuanku-umkm.firebasestorage.app',
    messagingSenderId: '34016706403',
    appId: '1:34016706403:web:6280c9c1ba58e6c1841d56'
  };
  var BASE = 'https://www.gstatic.com/firebasejs/10.12.2/';
  var st = { user: null, busy: '', err: '', last: 0, ready: false };
  var sdkP = null, db = null, auth = null, fs = null, au = null;
  var unsub = null, timer = null, lastBackup = '', sig = {};
  try { sig = JSON.parse(localStorage.getItem('ck.sig') || '{}') } catch (e) { sig = {} }

  function app() { return window.CK_APP }
  function emit(kind) { try { window.dispatchEvent(new CustomEvent('cuanku:cloud', { detail: { kind: kind || 'state' } })) } catch (e) {} }
  function setBusy(t) { st.busy = t || ''; emit('state') }
  function fail(e, where) {
    var m = (e && (e.code || e.message)) || String(e);
    st.err = where + ': ' + m; st.busy = ''; emit('state'); return false;
  }
  function pretty(code) {
    if (/permission-denied/.test(code)) return 'Aturan keamanan Firestore belum dipasang atau menolak. Tempel isi firestore.rules di Firebase Console.';
    if (/unauthorized-domain/.test(code)) return 'Alamat situs ini belum ada di Authentication > Settings > Authorized domains.';
    if (/operation-not-allowed/.test(code)) return 'Login Google belum diaktifkan di Authentication > Sign-in method.';
    if (/popup-closed|cancelled-popup/.test(code)) return 'Login dibatalkan.';
    if (/network|unavailable|Failed to fetch|import/.test(code)) return 'Tidak ada koneksi internet.';
    return code;
  }

  function load() {
    if (sdkP) return sdkP;
    sdkP = (async function () {
      if (window.__CK_SDK) { var S0 = window.__CK_SDK; fs = S0.fs; au = S0.au; db = fs.getFirestore(S0.app); auth = au.getAuth(S0.app); return S0 }
      var a = await import(BASE + 'firebase-app.js');
      fs = await import(BASE + 'firebase-firestore.js');
      au = await import(BASE + 'firebase-auth.js');
      var ap = a.initializeApp(CFG);
      db = fs.getFirestore(ap); auth = au.getAuth(ap);
      return { app: ap };
    })();
    sdkP.catch(function () { sdkP = null });
    return sdkP;
  }

  /* ---------- pemilik ---------- */
  async function init() {
    try {
      await load();
      try { await au.getRedirectResult(auth) } catch (e) { fail(e, 'login') }
      au.onAuthStateChanged(auth, function (u) {
        if (u) {
          st.user = { uid: u.uid, email: u.email || '', name: u.displayName || '' };
          try { localStorage.setItem('ck.cloud', '1') } catch (e) {}
          listenOrders(); schedule(800);
        } else { st.user = null; if (unsub) { unsub(); unsub = null } }
        st.ready = true; emit('state');
      });
    } catch (e) { fail(e, 'init') }
  }
  async function signIn() {
    st.err = ''; setBusy('Masuk…');
    try {
      await load();
      if (!st.ready) await init();
      var pr = new au.GoogleAuthProvider();
      try { await au.signInWithPopup(auth, pr) }
      catch (e) {
        if (/popup-blocked|operation-not-supported/.test(e.code || '')) { await au.signInWithRedirect(auth, pr); return }
        throw e;
      }
      setBusy('');
    } catch (e) { st.busy = ''; st.err = pretty((e && (e.code || e.message)) || String(e)); emit('state') }
  }
  async function signOut() {
    try { await load(); await au.signOut(auth) } catch (e) {}
    try { localStorage.removeItem('ck.cloud') } catch (e) {}
    st.user = null; if (unsub) { unsub(); unsub = null } emit('state');
  }

  function menuData(A) {
    var S = A.S();
    return {
      biz: S.meta.biz || 'Warung', wa: String(S.meta.wa || ''), rek: S.meta.rek || '', qris: !!S.meta.qris,
      items: S.products.map(function (p) { return { id: p.id, name: p.name, price: p.price, emo: A.emoFor(p), cat: A.catOf(p), desc: p.desc || '', av: Math.max(0, A.avail(p)), img: !!p.img } }),
      upd: Date.now()
    };
  }
  async function putPhoto(uid, id, dataUrl) {
    if (!dataUrl || dataUrl.length > 900000) return;
    var s = dataUrl.length + ':' + dataUrl.slice(-24);
    if (sig[id] === s) return;
    await fs.setDoc(fs.doc(db, 'shops', uid, 'photos', id), { d: dataUrl });
    sig[id] = s; try { localStorage.setItem('ck.sig', JSON.stringify(sig)) } catch (e) {}
  }
  async function publish() {
    var A = app(); if (!st.user || !A) return false;
    var uid = st.user.uid, S = A.S();
    await fs.setDoc(fs.doc(db, 'shops', uid), menuData(A));
    for (var i = 0; i < S.products.length; i++) if (S.products[i].img) await putPhoto(uid, S.products[i].id, S.products[i].img);
    if (S.meta.qris) await putPhoto(uid, 'qris', S.meta.qris);
    return true;
  }
  function slim() {
    var S = app().S();
    var c = JSON.parse(JSON.stringify(S, function (k, v) { return k === 'img' || k === 'qris' ? undefined : v }));
    return JSON.stringify(c);
  }
  async function backup() {
    var A = app(); if (!st.user || !A) return false;
    var uid = st.user.uid, js = slim();
    if (js === lastBackup) return true;
    var N = 600000, parts = Math.max(1, Math.ceil(js.length / N));
    for (var i = 0; i < parts; i++) await fs.setDoc(fs.doc(db, 'backups', uid, 'parts', String(i)), { i: i, t: js.slice(i * N, (i + 1) * N) });
    await fs.setDoc(fs.doc(db, 'backups', uid), { n: parts, ts: Date.now(), size: js.length });
    lastBackup = js; return true;
  }
  async function syncNow() {
    if (!st.user) return false;
    setBusy('Menyimpan ke cloud…'); st.err = '';
    try { await publish(); await backup(); st.last = Date.now(); st.busy = ''; emit('state'); return true }
    catch (e) { st.busy = ''; st.err = pretty((e && (e.code || e.message)) || String(e)); emit('state'); return false }
  }
  function schedule(ms) {
    if (!st.user) return;
    clearTimeout(timer);
    timer = setTimeout(async function () {
      try { await publish(); await backup(); st.last = Date.now(); st.err = ''; emit('bg') }
      catch (e) { st.err = pretty((e && (e.code || e.message)) || String(e)); emit('bg') }
    }, ms || 6000);
  }
  async function restore() {
    if (!st.user) return null;
    setBusy('Memulihkan dari cloud…');
    try {
      var uid = st.user.uid, m = await fs.getDoc(fs.doc(db, 'backups', uid));
      if (!m.exists()) { st.busy = ''; st.err = 'Belum ada cadangan di cloud untuk akun ini.'; emit('state'); return null }
      var n = m.data().n, js = '';
      for (var i = 0; i < n; i++) { var p = await fs.getDoc(fs.doc(db, 'backups', uid, 'parts', String(i))); js += p.data().t }
      var d = JSON.parse(js);
      var ph = await fs.getDocs(fs.collection(db, 'shops', uid, 'photos')), map = {};
      ph.forEach(function (x) { map[x.id] = x.data().d });
      (d.products || []).forEach(function (p) { if (map[p.id]) p.img = map[p.id] });
      if (map.qris) { d.meta = d.meta || {}; d.meta.qris = map.qris }
      st.busy = ''; emit('state'); return d;
    } catch (e) { st.busy = ''; st.err = pretty((e && (e.code || e.message)) || String(e)); emit('state'); return null }
  }
  function listenOrders() {
    if (unsub || !st.user) return;
    var q = fs.query(fs.collection(db, 'shops', st.user.uid, 'orders'), fs.where('status', '==', 'baru'));
    unsub = fs.onSnapshot(q, function (snap) {
      snap.docChanges().forEach(async function (ch) {
        if (ch.type !== 'added') return;
        var A = app(); if (!A) return;
        var d = ch.doc.data(), r = A.ingest(d, ch.doc.id);
        try { await fs.updateDoc(ch.doc.ref, { status: r.ok ? 'diterima' : 'ditolak' }) } catch (e) {}
      });
    }, function (e) { st.err = pretty((e && (e.code || e.message)) || String(e)); emit('state') });
  }

  /* ---------- pelanggan (tanpa login) ---------- */
  async function loadShop(sid) {
    try {
      await load();
      var d = await fs.getDoc(fs.doc(db, 'shops', sid));
      if (!d.exists()) return { err: 'Menu belum diterbitkan oleh penjual.' };
      var m = d.data();
      var out = { biz: m.biz, wa: String(m.wa || '').replace(/\D/g, ''), rek: m.rek || '', items: (m.items || []).map(function (x) { return { id: x.id, name: x.name, price: x.price, emo: x.emo, cat: x.cat, desc: x.desc, stock: x.av, hasImg: !!x.img, img: null } }), hasQris: !!m.qris };
      return out;
    } catch (e) { return { err: /unavailable|network|import|Failed/.test(String(e && (e.code || e.message))) ? 'Tidak ada koneksi internet.' : 'Menu tidak bisa dimuat.' } }
  }
  async function loadPhotos(sid, cb) {
    try {
      var ph = await fs.getDocs(fs.collection(db, 'shops', sid, 'photos'));
      ph.forEach(function (x) { cb(x.id, x.data().d) });
    } catch (e) {}
  }
  async function sendOrder(sid, o) {
    await load();
    var id = Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
    var doc = { no: String(o.no).slice(0, 24), customer: String(o.customer || '').slice(0, 60), method: String(o.method).slice(0, 20), note: String(o.note || '').slice(0, 200), items: o.items.map(function (i) { return { pid: String(i.pid).slice(0, 40), qty: i.qty | 0 } }), total: +o.total || 0, ts: Date.now(), status: 'baru' };
    await fs.setDoc(fs.doc(db, 'shops', sid, 'orders', id), doc);
    return id;
  }

  window.CK_CLOUD = {
    state: st, init: init, signIn: signIn, signOut: signOut, syncNow: syncNow, schedule: schedule, restore: restore,
    loadShop: loadShop, loadPhotos: loadPhotos, sendOrder: sendOrder,
    pretty: pretty
  };
})();
