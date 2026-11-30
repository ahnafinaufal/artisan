# Bank Ide dan Supabase

Project Supabase aktif: `hfawulcyefoufihsfuqb`. Migrasi `20261130000000` sampai `20261130000005` sudah diterapkan. Jalankan migrasi tersebut berurutan untuk project baru.

## Skema

- `brands`, `profiles`, `campaigns`, dan `content_pillars` adalah data pilihan yang dikelola terpisah. Campaign terkait ke satu brand.
- `content_ideas` menyimpan foreign key `brand_id`, `pic_id`, `campaign_id`, `pillar_id`, dan `created_by_id`. Nama pilihan dibaca dari tabel master, bukan disalin ke ide.
- `idea_comments`, `idea_history`, dan `idea_storyboard_frames` adalah data anak ide. Perubahan storyboard disimpan melalui fungsi `replace_idea_storyboard_frames` dalam satu transaksi.
- `idea_history` ditulis oleh trigger database untuk pembuatan dan perubahan ide. RLS membatasi akses menurut `profiles.role`.

## Koneksi aplikasi

Salin `.env.example` menjadi `.env.local` dan isi URL serta publishable key Supabase. `.env.local` diabaikan Git. Aplikasi menggunakan `@supabase/supabase-js` dengan Supabase Auth email/password. Secret key dan management token hanya boleh dipakai di lingkungan administrasi, tidak di Vite/browser.

Tiga akun awal telah dibuat untuk peran Pengusul, Planner, dan Approver. Kredensial sementara tersimpan di `initial-accounts.local` yang diabaikan Git dan hanya dapat dibaca pemilik file. Email `.test` tersebut ditujukan untuk tahap awal; ganti dengan email nyata sebelum mengaktifkan pemulihan password lewat email.

Data contoh Bank Ide (15 ide) telah diimpor satu kali ke database. Aplikasi sekarang membaca tabel Supabase. Data lokal lama di browser tetap tersimpan pada key `artisan.bank-ide.ideas.v1` dan tidak otomatis menimpa record database.
