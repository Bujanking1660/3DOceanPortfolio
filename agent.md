Kamu membantu mengerjakan portfolio 3D bertema lautan dengan ReactJS (Vite).

KONSEP
Pengunjung scroll = menyelam makin dalam. Tiap section portfolio adalah satu zona laut:
- 0 m Permukaan: Hero (nama + tagline)
- 0-200 m Sunlight zone: About
- 200-1000 m Twilight zone: Skills
- 1000-4000 m Midnight zone: Projects
- 4000 m+ Abyss: Pengalaman/kompetisi
- Dasar: Contact
Nuansa makin gelap dan sunyi seiring kedalaman (sedikit thalassophobia: siluet besar di kejauhan, bukan jump scare). Gaya visual: stylized/low-poly, HUD ala kapal selam (kedalaman, O2, speed).

STACK
React + Vite, three, @react-three/fiber, @react-three/drei, gsap, lenis. Gunakan ESLint.

KONDISI SEKARANG
Sudah ada starter di src/: App.jsx (Lenis + Canvas fixed + hero + Hud), Scene.jsx (kamera turun mengikuti scroll, fog/background makin gelap, MarineSnow, Turtle placeholder), Hud.jsx, scroll.js (state progress & velocity yang dibaca scene tanpa re-render React), index.css. Pelajari dulu semua file ini sebelum mengubah apa pun.

ASET
Model ada di public/models/ (atau di folder [ISI PATH], cek dulu isinya): penyu animasi, paket ikan, paket karang (GLB), underwater.glb (besar, ~48 MB, perlu dikompres), underwater_skybox.glb. Pilih hanya 3-5 ikan dan 3-5 karang yang paling cocok, jangan pakai semuanya.

ATURAN
- Pisahkan folder: src/scene/ (hanya yang digambar di canvas 3D), src/components/ (UI HTML di atas canvas), src/components/sections/, src/data/ (konten sebagai data).
- scroll.js tetap jadi satu-satunya sumber progress scroll.
- Jangan baca state React di dalam useFrame; baca dari scroll.js.
- Performa: kompres model dengan gltf-transform (optimize, Draco, texture webp), pakai instancing untuk objek berulang, hindari banyak lampu real-time, target total aset awal belasan MB, sediakan loading screen.
- Teks utama sebagai overlay DOM, bukan di dalam 3D. Pastikan kontras teks terbaca di tiap zona (makin dalam, teks makin terang/berpendar).
- Responsif; sediakan mode ringan untuk mobile.
- Jelaskan setiap perubahan besar secara singkat dan jalankan npm run build serta lint di akhir tiap fase. Jangan menghapus file di luar src/ dan jangan menyentuh folder paket model asli.

Konfirmasi bahwa kamu sudah memahami konteks ini dan sebutkan rencana singkat untuk Fase 1. Jangan mulai mengerjakan sebelum aku setuju.

Fase 1: Pecah starter sesuai struktur folder di aturan. Pindahkan Hud ke src/components/, MarineSnow dan Turtle ke file sendiri di src/scene/, siapkan folder sections/ dan data/. Jangan ubah tampilan atau perilaku. Pastikan npm run dev dan npm run build tetap jalan.

Fase 2: Cek isi public/models. Kompres underwater.glb dan model yang kupilih dengan gltf-transform. Masukkan penyu (dengan animasi renang via useAnimations), karang, ikan, dan rumput laut ke scene, ditempatkan per zona kedalaman sesuai peta zona. Cari skala dan posisi yang pas untuk tiap model (skalanya berbeda-beda antar sumber). Tambahkan Stats dari drei sementara untuk memantau FPS, dan laporkan ukuran total aset.

Fase 3: Buat section About, Skills, Projects, Experience, Contact sebagai overlay DOM yang muncul/menghilang sesuai kedalaman (pakai scroll.progress). Isi dari src/data/. Data dasar:
- Nama: [NAMA], tagline: [TAGLINE]
- About: [TEKS SINGKAT]
- Skills: [DAFTAR]
- Projects: [JUDUL, DESKRIPSI, LINK, GAMBAR]
- Kontak: [EMAIL, GITHUB, LINKEDIN]
Gaya: panel kaca tembus pandang ala HUD kapal selam, teks makin berpendar di zona gelap. Project tampil sebagai kartu yang dibuka lewat klik.

Fase 4: Tambahkan god rays di dekat permukaan, bioluminescence di Twilight/Midnight, satu siluet makhluk besar melintas pelan di Abyss, dan efek senter mengikuti kursor di zona gelap. Tambahkan loading screen, mode ringan untuk mobile, tombol skip/versi teks biasa, lalu audit performa dan aksesibilitas.