# Bank Ide dan Supabase

Project Supabase aktif: `hfawulcyefoufihsfuqb`. Migrasi `20261130000000` sampai `20261130000005` sudah diterapkan. Jalankan migrasi tersebut berurutan untuk project baru.

Migrasi `20261201000000_instagram_connections.sql` menambah koneksi Instagram dan sudah diterapkan pada project aktif. Enam migrasi sebelumnya sudah ada di skema, tetapi tidak tercatat di riwayat Supabase CLI; riwayatnya telah diselaraskan sebelum migrasi Instagram diterapkan.

## Skema

- `brands`, `profiles`, `campaigns`, dan `content_pillars` adalah data pilihan yang dikelola terpisah. Campaign terkait ke satu brand.
- `content_ideas` menyimpan foreign key `brand_id`, `pic_id`, `campaign_id`, `pillar_id`, dan `created_by_id`. Nama pilihan dibaca dari tabel master, bukan disalin ke ide.
- `idea_comments`, `idea_history`, dan `idea_storyboard_frames` adalah data anak ide. Perubahan storyboard disimpan melalui fungsi `replace_idea_storyboard_frames` dalam satu transaksi.
- `idea_history` ditulis oleh trigger database untuk pembuatan dan perubahan ide. RLS membatasi akses menurut `profiles.role`.

## Koneksi aplikasi

Salin `.env.example` menjadi `.env.local` dan isi URL serta publishable key Supabase. `.env.local` diabaikan Git. Aplikasi menggunakan `@supabase/supabase-js` dengan Supabase Auth email/password. Secret key dan management token hanya boleh dipakai di lingkungan administrasi, tidak di Vite/browser.

Tiga akun awal telah dibuat untuk peran Pengusul, Planner, dan Approver. Kredensial sementara tersimpan di `initial-accounts.local` yang diabaikan Git dan hanya dapat dibaca pemilik file. Email `.test` tersebut ditujukan untuk tahap awal; ganti dengan email nyata sebelum mengaktifkan pemulihan password lewat email.

Data contoh Bank Ide (15 ide) telah diimpor satu kali ke database. Aplikasi sekarang membaca tabel Supabase. Data lokal lama di browser tetap tersimpan pada key `artisan.bank-ide.ideas.v1` dan tidak otomatis menimpa record database.

## Koneksi Instagram

- `instagram_accounts` menyimpan metadata akun yang bisa dilihat anggota workspace. Satu brand memiliki maksimal satu akun; satu akun Instagram tidak dapat dipakai oleh dua brand.
- `instagram_account_tokens` dan `instagram_oauth_states` terpisah dari metadata, tanpa akses `anon`/`authenticated` maupun kebijakan baca RLS. Token dan secret hanya digunakan oleh Edge Functions. Planner dan Approver dapat mengelola koneksi; anggota lain hanya melihat status.
- `instagram-connect` (JWT aktif) dan `instagram-callback` (`verify_jwt = false` di `supabase/config.toml`) sudah di-deploy pada project aktif. Callback memakai state acak satu kali pakai dengan masa berlaku 10 menit.
- Salin `supabase/functions/.env.example` ke `supabase/functions/.env` untuk pengembangan lokal. Atur empat secret yang sama pada project Supabase saat deploy. Daftarkan nilai `INSTAGRAM_REDIRECT_URI` persis di Meta App Dashboard. Jangan commit file `.env` tersebut.
- Gunakan Instagram API with Instagram Login dan izin `instagram_business_basic`. Alur ini memerlukan akun Instagram profesional. Di mode pengembangan Meta, akun harus memiliki akses ke Meta App; akun eksternal memerlukan Advanced Access/App Review.
- Redirect URI Meta untuk project aktif: `https://hfawulcyefoufihsfuqb.supabase.co/functions/v1/instagram-callback`. Nilai ini harus didaftarkan persis di **Business login settings** pada Meta App Dashboard. URL kembali aplikasi saat ini adalah `http://localhost:5173`; ubah secret `INSTAGRAM_APP_URL` jika aplikasi dipublikasikan di domain lain.
- Tombol **Periksa** memverifikasi akun dan memperbarui token yang mendekati kedaluwarsa. Token panjang Meta berlaku sekitar 60 hari; akun yang kedaluwarsa perlu disambungkan ulang. Tombol **Putuskan** menghapus token di Artisan, sedangkan pencabutan izin aplikasi di sisi Instagram dikelola oleh pemilik akun di Instagram.
