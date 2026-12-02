const PRIVACY_HTML = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Kebijakan Privasi — Artisan</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 720px; margin: 40px auto; padding: 0 20px; line-height: 1.6; color: #18181b; }
    h1 { font-size: 1.75rem; margin-bottom: 0.5rem; }
    h2 { font-size: 1.15rem; margin-top: 1.75rem; }
    p, li { color: #3f3f46; }
    .meta { font-size: 0.875rem; color: #71717a; margin-bottom: 2rem; }
  </style>
</head>
<body>
  <h1>Kebijakan Privasi</h1>
  <p class="meta">Terakhir diperbarui: 1 Desember 2026 · Aplikasi: Artisan</p>

  <p>Artisan menghormati privasi Anda. Dokumen ini menjelaskan data apa saja yang dikumpulkan saat Anda menghubungkan akun Instagram ke Artisan, bagaimana data tersebut digunakan, dan bagaimana Anda dapat menghapusnya.</p>

  <h2>1. Data yang Dikumpulkan</h2>
  <ul>
    <li>Identitas dasar akun Instagram Profesional (ID akun, username, tipe akun, dan URL foto profil).</li>
    <li>Token akses OAuth yang digunakan hanya untuk memverifikasi koneksi dan menjalankan fitur yang Anda setujui.</li>
  </ul>

  <h2>2. Penggunaan Data</h2>
  <p>Data hanya digunakan untuk menampilkan status koneksi akun Instagram di dalam workspace Artisan Anda dan mengelola konten/publikasi sesuai izin yang Anda berikan. Kami tidak menjual, menyewakan, atau membagikan data Anda kepada pihak ketiga.</p>

  <h2>3. Penyimpanan &amp; Keamanan</h2>
  <p>Token akses disimpan secara terpisah di server dengan kontrol akses terbatas dan hanya diproses oleh layanan backend resmi aplikasi.</p>

  <h2>4. Penghapusan Data</h2>
  <p>Anda dapat memutuskan koneksi dan menghapus data akun Instagram Anda kapan saja melalui halaman <strong>Pengaturan → Instagram</strong> di aplikasi, atau mengikuti panduan pada halaman <a href="?page=deletion">Penghapusan Data Pengguna</a>.</p>
</body>
</html>`;

const DELETION_HTML = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Penghapusan Data Pengguna — Artisan</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 720px; margin: 40px auto; padding: 0 20px; line-height: 1.6; color: #18181b; }
    h1 { font-size: 1.75rem; margin-bottom: 0.5rem; }
    h2 { font-size: 1.15rem; margin-top: 1.75rem; }
    p, li { color: #3f3f46; }
    .meta { font-size: 0.875rem; color: #71717a; margin-bottom: 2rem; }
  </style>
</head>
<body>
  <h1>Instruksi Penghapusan Data Pengguna</h1>
  <p class="meta">Terakhir diperbarui: 1 Desember 2026 · Aplikasi: Artisan</p>

  <p>Anda dapat menghapus seluruh data akun Instagram dan token akses yang tersimpan di Artisan kapan saja melalui langkah-langkah berikut:</p>

  <h2>1. Menghapus langsung dari Aplikasi Artisan</h2>
  <ol>
    <li>Masuk ke aplikasi Artisan.</li>
    <li>Buka menu <strong>Pengaturan → Instagram</strong> (<code>/workspace/settings/instagram</code>).</li>
    <li>Klik tombol <strong>Putuskan Koneksi</strong> pada akun Instagram terkait.</li>
    <li>Data akun dan token akses akan langsung dihapus secara permanen dari basis data kami.</li>
  </ol>

  <h2>2. Mencabut Akses dari Pengaturan Meta / Instagram</h2>
  <ol>
    <li>Buka pengaturan akun Facebook atau Instagram Anda di bagian <strong>Apps and Websites</strong> (Aplikasi dan Situs Web).</li>
    <li>Temukan aplikasi <strong>Artisan</strong> dan klik <strong>Remove</strong> (Hapus) untuk mencabut seluruh izin akses.</li>
  </ol>
</body>
</html>`;

Deno.serve((request) => {
  const url = new URL(request.url);

  if (request.method === "POST") {
    const statusUrl = new URL(url.toString());
    statusUrl.search = "?page=deletion";
    return Response.json({
      url: statusUrl.toString(),
      confirmation_code: crypto.randomUUID(),
    });
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", { status: 405 });
  }

  const page = url.searchParams.get("page");
  const html = page === "deletion" ? DELETION_HTML : PRIVACY_HTML;

  return new Response(request.method === "HEAD" ? null : html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
});
