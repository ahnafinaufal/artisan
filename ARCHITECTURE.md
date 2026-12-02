# Architecture Guide (`ARCHITECTURE.md`)

Dokumentasi arsitektur kode, konsep **Atomic Design**, struktur direktori, dan alur state aplikasi pada proyek **HeroUI v3 Design System**.

---

## 1. Tech Stack
- **Framework:** React `19.3.x` + TypeScript
- **Build Tool:** Vite `8.3.x`
- **UI & Aksesibilitas:** `@heroui/react` `^3.2.8`, `@heroui/styles` `^3.2.8`, `react-aria`, `react-aria-components`, `@internationalized/date`
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons & Charts:** `lucide-react`, `recharts`

---

## 2. Struktur Direktori
```text
src/
├── App.tsx                       # Shell utama, state tema, dan route section
├── appBreadcrumbs.ts            # Pembentuk breadcrumb navigasi
├── navigation.ts                 # Pemetaan URL ke section aplikasi
├── index.css                     # Import Tailwind v4 + @heroui/styles + token bridge @theme
├── main.tsx                      # Entry point React
├── data/
│   ├── componentsCatalog.ts      # Katalog komponen HeroUI
│   └── userAvatarImages.ts       # Gambar avatar bersama
├── components/
│   ├── atoms/                    # Primitif UI terkecil tanpa state kompleks
│   ├── molecules/                # Komposisi beberapa atom
│   ├── organisms/                # Sidebar, NavbarHeader, katalog, dan showcase
│   │   └── charts/               # Komponen chart berbasis Recharts
│   └── ui/                       # Komponen UI pendukung yang dapat dipakai lintas fitur
├── features/
│   ├── auth/                     # Login, pemulihan sesi, dan tipe profil
│   ├── bank-ide/                 # Halaman, repository, opsi, dan logika storyboard
│   │   └── components/           # Komponen tampilan khusus Bank Ide
│   ├── instagram/                # Pengaturan dan status koneksi Instagram
│   └── workspace/                # Dashboard yang membaca data Bank Ide
└── lib/                          # Klien Supabase
```

---

## 3. Konsep Atomic Design
Pemetaan komponen mengikuti tiga lapisan utama:

1. **Atoms (`src/components/atoms/`)**
   - Blok penyusun terkecil dan *reusable* tanpa ketergantungan bisnis.
   - Contoh: `ActionButton`, `StatusChip`/`StatusBadge`, `Divider`, `FormPrimitives`, `EmojiReactionButton`.
2. **Molecules (`src/components/molecules/`)**
   - Gabungan beberapa atom yang membentuk satu unit fungsional.
   - Contoh: `FormField`, `SearchInput`, `SelectField`, `StatusAlert`, `SidebarNavItem`, `ComponentPreview`, `KPI`, `ChartTooltip`.
3. **Organisms (`src/components/organisms/`)**
   - Bagian antarmuka mandiri yang menyusun atoms & molecules menjadi halaman atau section lengkap.
   - Contoh: `Sidebar`, `NavbarHeader`, `ComponentCatalogSection`, `InteractivePlayground`, serta seluruh `*ShowcaseSection.tsx`.

Komponen lintas fitur berada di `src/components/`. Halaman dan komponen yang bergantung pada data bisnis berada di `src/features/<nama-fitur>/`; dashboard workspace termasuk di sini karena memuat data dari repository Bank Ide. Data dan fungsi storyboard berada di `features/bank-ide/storyboard.ts`, lalu dipakai oleh tampilan dan editor storyboard.

---

## 4. Alur Navigasi & State (`src/App.tsx`)
Aplikasi menggunakan *section-based state routing* di `src/App.tsx` dan pemetaan URL di `src/navigation.ts`:
- **`activeSection` (`ActiveSection` union):** Menentukan section yang dirender di `<main>`.
- **Workspace:** `/workspace` membuka Dashboard; `/workspace/bank-ide` membuka Bank Ide, dengan turunan `/create`, `/edit/:id`, dan `/view/:id`. URL lama `/bank-ide` dialihkan ke jalur Workspace.
- **Integrasi:** `/workspace/settings/instagram` membuka pengaturan koneksi Instagram; OAuth diproses oleh Supabase Edge Functions.
- **Components:** `/components` membuka katalog; `/components/:section` membuka showcase, sedangkan `/components/detail/:name` membuka detail generik. Navigasi browser *back/forward* memulihkan section dari URL.
- **Catalog Filters:** `selectedLevel` (`"all" | "atom" | "molecule" | "organism"`), `selectedCategory` (`"all" | ComponentCategory`), dan `searchQuery` (otomatis mengarahkan ke `"catalog"` saat diketik).
- **Mapping Komponen:**
  - `COMPONENT_SECTION_MAP` di `src/components/organisms/Sidebar.tsx` memetakan nama komponen → `ActiveSection`.
  - `DETAIL_SECTION_MAP` di `src/components/organisms/ComponentCatalogSection.tsx` mengaktifkan klik judul & tombol `Detail →` pada kartu katalog.
  - Komponen yang tidak ada di map jatuh ke fallback generik `ComponentDetailSection` menggunakan `selectedComponentName`.
- **Global Providers:** `<Toast.Provider placement="bottom end" />` terpasang di root `App.tsx`.

---

## 5. Kontrak Penambahan Komponen Showcase Baru
1. Buat `src/components/organisms/<Name>ShowcaseSection.tsx`.
2. Export di `src/components/organisms/index.ts`.
3. Tambahkan union key ke `ActiveSection` dan entri ke `COMPONENT_SECTION_MAP` di `src/components/organisms/Sidebar.tsx`.
4. Tambahkan entri ke `DETAIL_SECTION_MAP` di `src/components/organisms/ComponentCatalogSection.tsx`.
5. Tambahkan import, entri `breadcrumbs`, dan conditional render di `src/App.tsx`.

---

## 6. Autentikasi dan Bank Ide
- `src/features/auth/AuthGate.tsx` memulihkan sesi Supabase Auth, membaca profil aktif, lalu menampilkan login atau `App`. Kontrak profil berada di `src/features/auth/types.ts`.
- `src/lib/supabase.ts` membuat klien browser dari URL dan publishable key di `.env.local`. Secret key tidak dikirim ke browser.
- `src/features/bank-ide/repository.ts` memetakan tabel relasional Supabase ke `ContentIdea` dan menangani operasi ide, komentar, master data, serta storyboard.
- `BankIdePage.tsx` memuat katalog opsi dan ide dari repository. `IdeaToolbar`, `CreateIdeaPage`, dan `IdeaDetailDrawer` menerima opsi dari parent; nama brand/PIC/campaign tidak lagi diambil dari mock data.
- Hak akses ditegakkan oleh RLS Supabase berdasarkan `profiles.role`; UI menyesuaikan aksi yang tersedia untuk Pengusul, Planner, dan Approver.
