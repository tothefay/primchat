// เปลี่ยนเลขเวอร์ชันทุกครั้งที่แก้ index.html เพื่อให้เครื่องผู้ใช้โหลดไฟล์ใหม่
const CACHE = 'iph-v14';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './SFT.ttf'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.allSettled(FILES.map(f => c.add(f))))   // ไฟล์ไหนขาด (เช่นไอคอน) ก็ไม่ทำให้ติดตั้งล้มเหลว
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))  // ลบแคชเวอร์ชันเก่า
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // หน้าเว็บ: ลองเอาตัวล่าสุดจากเน็ตก่อน ถ้าออฟไลน์ใช้ของในแคช ; ไฟล์อื่น: แคชก่อน
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); } return r; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
