import type { ContentIdea, IdeaStoryboardFrame } from "./types";

type FrameTone = "default" | "accent" | "success" | "warning";

export interface FrameImage {
  src: string;
  alt: string;
}

export interface StoryboardFrame {
  id: string;
  time: string;
  label: string;
  title: string;
  description: string;
  voTitle: string;
  voDescription: string;
  shot: string;
  camera: string;
  audio: string;
  status: "default" | "current" | "success" | "warning";
  tone: FrameTone;
  image: FrameImage;
}

interface BrandStoryboard {
  note: string;
  images: FrameImage[];
}

const BRAND_STORYBOARD: Record<string, BrandStoryboard> = {
  "GlowSkin ID": {
    note: "Cahaya alami, tekstur dewy, tone hangat",
    images: [
      {
        src: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=320&h=320&q=80",
        alt: "Botol skincare ungu dengan tekstur krim",
      },
      {
        src: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=320&h=320&q=80",
        alt: "Lotion tubuh di atas kain putih",
      },
      {
        src: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=320&h=320&q=80",
        alt: "Rangkaian produk skincare di atas meja",
      },
      {
        src: "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=320&h=320&q=80",
        alt: "Botol skincare di atas alas warna pastel",
      },
    ],
  },
  "Kopi Nusantara": {
    note: "Tone earthy, close-up tekstur, cahaya sore",
    images: [
      {
        src: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=320&h=320&q=80",
        alt: "Secangkir kopi di meja kayu",
      },
      {
        src: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=320&h=320&q=80",
        alt: "Biji kopi sangrai close-up",
      },
      {
        src: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=320&h=320&q=80",
        alt: "Proses pour-over kopi",
      },
      {
        src: "https://images.unsplash.com/photo-1498804103079-a6351b050096?auto=format&fit=crop&w=320&h=320&q=80",
        alt: "Beberapa cangkir kopi dilihat dari atas",
      },
    ],
  },
  "Artisan Studio": {
    note: "Natural light, ruang kerja rapi, aksen netral",
    images: [
      {
        src: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=320&h=320&q=80",
        alt: "Meja kerja kreatif dengan laptop",
      },
      {
        src: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=320&h=320&q=80",
        alt: "Ruang kantor dengan partisi kaca",
      },
      {
        src: "https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?auto=format&fit=crop&w=320&h=320&q=80",
        alt: "Meja kerja dengan kopi dan alat tulis",
      },
      {
        src: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=320&h=320&q=80",
        alt: "Tangan bekerja di depan laptop",
      },
    ],
  },
  "FitLife Daily": {
    note: "Kontras tinggi, gerak dinamis, tone energik",
    images: [
      {
        src: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=320&h=320&q=80",
        alt: "Pria berlatih di gym",
      },
      {
        src: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=320&h=320&q=80",
        alt: "Wanita melakukan sit-up",
      },
      {
        src: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=320&h=320&q=80",
        alt: "Kelas yoga di studio",
      },
      {
        src: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=320&h=320&q=80",
        alt: "Yoga di luar ruangan saat matahari terbenam",
      },
    ],
  },
};

const DEFAULT_STORYBOARD: BrandStoryboard = {
  note: "Natural light, komposisi bersih, aksen netral",
  images: [
    {
      src: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=320&h=320&q=80",
      alt: "Meja kerja kreatif dengan laptop",
    },
    {
      src: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=320&h=320&q=80",
      alt: "Ruang kerja dengan partisi kaca",
    },
    {
      src: "https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?auto=format&fit=crop&w=320&h=320&q=80",
      alt: "Meja kerja dengan kopi dan alat tulis",
    },
    {
      src: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=320&h=320&q=80",
      alt: "Tangan bekerja di depan laptop",
    },
  ],
};

export function getAspect(format?: ContentIdea["format"]) {
  if (format === "Video Panjang") return "16:9";
  if (format === "Carousel" || format === "Single Image") return "4:5";
  return "9:16";
}

function firstKeyPoint(keyPoints?: string) {
  if (!keyPoints) return null;
  const firstLine = keyPoints
    .split("\n")
    .map((line) => line.trim())
    .find(Boolean);
  return firstLine ?? null;
}

const ORDINALS = ["Pertama", "Kedua", "Ketiga", "Keempat", "Kelima"];

function asSentence(text: string) {
  const trimmed = text.trim();
  if (!trimmed) return "";
  const capitalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  return /[.!?]$/.test(capitalized) ? capitalized : `${capitalized}.`;
}

function spokenSteps(keyPoints?: string) {
  if (!keyPoints) return null;
  const items = keyPoints
    .split("\n")
    .map((line) => line.replace(/^\s*\d+[.)]\s*/, "").trim())
    .filter(Boolean);
  if (!items.length) return null;
  return items
    .map((item, index) => {
      const label = ORDINALS[index] ?? "Lalu";
      const spoken = item.charAt(0).toLowerCase() + item.slice(1);
      return `${label}, ${spoken}${/[.!?]$/.test(spoken) ? "" : "."}`;
    })
    .join(" ");
}

function spokenCta(cta?: string) {
  if (!cta) return null;
  return asSentence(cta.replace(/^save\s*&\s*share/i, "Simpan dan bagikan"));
}

export function buildFrames(
  idea: Partial<ContentIdea> | null | undefined,
  images: FrameImage[],
): StoryboardFrame[] {
  const hook = idea?.hook?.trim();
  const hookFollowUp = hook?.endsWith("?")
    ? "Kalau iya, kamu nggak sendirian. Banyak orang ngerasain hal yang sama, dan penyebabnya sering lebih sederhana dari yang kita kira."
    : "Kedengarannya sederhana, tapi banyak orang justru melewatkan bagian ini.";
  return [
    {
      id: "hook",
      time: "0–3 dtk",
      label: "Hook",
      title: "Buka dengan pertanyaan",
      description:
        idea?.hook ??
        "Tampilkan masalah yang paling relatable di 3 detik pertama, langsung ke visual inti.",
      voTitle:
        hook ??
        "Pernah nggak sih, kamu udah berusaha tapi hasilnya belum berubah?",
      voDescription: hookFollowUp,
      shot: "Close-up",
      camera: "Handheld",
      audio: "VO + musik",
      status: "current",
      tone: "accent",
      image: images[0],
    },
    {
      id: "problem",
      time: "3–8 dtk",
      label: "Masalah",
      title: "Perlihatkan masalahnya",
      description:
        idea?.angle ??
        "Visualkan kebiasaan yang bikin hasilnya kurang maksimal. Pakai split screen atau before-after.",
      voTitle: "Masalahnya bukan karena kamu kurang usaha.",
      voDescription: idea?.audienceProblem
        ? `${asSentence(idea.audienceProblem)} Sering kali ada satu kebiasaan kecil yang bikin semua usaha jadi kurang maksimal.`
        : "Sering kali ada satu kebiasaan kecil yang bikin semua usaha jadi kurang maksimal.",
      shot: "Medium shot",
      camera: "Static",
      audio: "SFX ringan",
      status: "warning",
      tone: "warning",
      image: images[1],
    },
    {
      id: "solution",
      time: "8–18 dtk",
      label: "Solusi",
      title: "Tunjukkan cara benar",
      description:
        firstKeyPoint(idea?.keyPoints) ??
        "Pecah solusi jadi 3 langkah singkat. Satu langkah, satu shot, supaya mudah diikuti.",
      voTitle: "Coba cek lagi tiga hal ini.",
      voDescription:
        spokenSteps(idea?.keyPoints) ??
        "Pertama, pilih satu langkah kecil yang paling gampang. Kedua, lakukan konsisten tiap hari. Ketiga, cek hasilnya seminggu sekali.",
      shot: "Top-down",
      camera: "Slow push-in",
      audio: "VO + musik",
      status: "success",
      tone: "success",
      image: images[2],
    },
    {
      id: "cta",
      time: "18–25 dtk",
      label: "CTA",
      title: "Tutup dengan ajakan",
      description:
        idea?.cta ??
        "Akhiri dengan CTA yang jelas dan satu gerakan saja. Beri ruang untuk teks di layar.",
      voTitle: "Kalau ini relate, simpan videonya sekarang.",
      voDescription:
        spokenCta(idea?.cta) ??
        "Simpan dan bagikan ke teman yang juga lagi berusaha di hal yang sama. Sampai ketemu di video berikutnya!",
      shot: "Close-up",
      camera: "Static",
      audio: "Musik fade out",
      status: "default",
      tone: "default",
      image: images[3],
    },
  ];
}

export function getInitialStoryboardFrames(idea: Partial<ContentIdea>): IdeaStoryboardFrame[] {
  const images = getBrandStoryboard(idea.brand).images;
  const ranges = [[0, 3], [3, 8], [8, 18], [18, 25]];
  return buildFrames(idea, images).map((frame, index) => ({
    id: crypto.randomUUID(),
    position: index + 1,
    startSecond: ranges[index][0],
    endSecond: ranges[index][1],
    label: frame.label,
    title: frame.title,
    visualDescription: frame.description,
    voTitle: frame.voTitle,
    voScript: frame.voDescription,
    shot: frame.shot,
    camera: frame.camera,
    audio: frame.audio,
    imageUrl: frame.image.src,
    imageAlt: frame.image.alt,
  }));
}

export function getBrandStoryboard(brand?: string): BrandStoryboard {
  return BRAND_STORYBOARD[brand ?? ""] ?? DEFAULT_STORYBOARD;
}
