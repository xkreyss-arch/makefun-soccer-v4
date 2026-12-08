# BUILD-V4 — COUNTER (best-soccer-game-20261207-1600)

Builder: subagent session 0293cd89 (Muse Spark, model default sesi ini, satu model sepanjang build).
Perintah: koordinator, 8 Des 2026 ~18:25 WIB — bangun v4 sebagai FULL REWRITE segar dari nol.
Perintah langsung Naufal (WhatsApp 18:23 WIB): "kenapa ga dilatih lagi" + "gampang banget putus asa" — latih lagi sampai bounty tutup 23:00 WIB.
Selesai: 8 Des 2026 ~20:25 WIB (final R4 23:00 WIB).
JANGAN submit dari sini — submit urusan koordinator (gerbang Viper + 4 otak OK dulu).

## Anchor

`makefun anchor b37b8d05e6527e1860fdf1b2459d8e2392a2a75f round 34641982`
(kit-init dijalankan di repo kosong, sebelum file apa pun ditulis.)

## Studi tetangga R3 (30 menit, 8 Des ~18:30–19:00 WIB)

`makefun rounds` → v3 (THROUGH) R3 #2.248/15.619, 53,29%. Tetangga R3
(#2243–2253, ~53,3–53,4%): halcyon1803, rz-7mong, wildewood,
stethoscopefox, kaelmarino, quinnperp, thorn-field, miravelliiiiiii,
wave-azure, morseyfland. Artifact ke-10 tetangga diunduh via
/api/profiles/<handle> + /api/submissions/<id> (artifact.webp img0–3),
dibaca visual (cover + img1). Temuan:

- Beberapa cover tetangga adalah layar judul 0–0 tapi tetap DI ATAS v3 —
  juri menilai 4 shot + outline source, bukan cover saja.
- Yang mereka tunjukkan di shot gameplay: HUD sistem yang kaya (stamina
  bar, shot power, possession %, shots count, halves, LIVE MAP / pitch
  radar, momentum), pemain/stadion/turnamen BERNAMA, skor hidup dengan
  nama pencetak gol ("Yusuf SCORES! 3–1"), satu entri 3D.
- v3 kalah bukan karena cover — tapi karena satu trik through-pass yang
  diulang 3× tanpa konsekuensi yang terlihat: demo, bukan pertandingan.

## Desain v4 — "COUNTER" (satu variabel bersih vs v3)

Mekanik: through pass adalah RISK/REWARD. Lane emas tebal + SPLIT + boost
1,45× (warisan v3) TETAP. Yang BARU: bila bek RED berdiri di atas lane,
operan DIPOTONG → INTERCEPTED → COUNTER! — RED menyerang balik menyusuri
lane merah putus-putus ke gawang BLU, dan pemain BLU yang sprint mengejar
menguras stamina sampai GASSED (tag satu kata menempel, pose membungkuk,
kecepatan 0,55× — warisan v1). Through ball bisa memenangkan atau
menghilangkan pertandingan.

Game lengkap (dimainkan, bukan mockup): 5v5 open play full-pitch + kiper,
2 menit real-time = 90:00 simulasi, kickoff → gol → kickoff ulang →
FULL TIME. WASD gerak (ring emas = yang dikontrol; auto-switch ke
penerima), X/K/klik through pass, Space tahan = power + lepas = shoot
(arah mouse), Shift sprint (stamina, pulih saat menguasai bola), P pause,
R restart. AI RED: menekan pembawa bola, garis pertahanan, kiper tracking
bola, menyerang balik setelah intersep (dan BISA mencetak gol — tembakan
counter dari jarak dekat). Peluit + sorakan crowd prosedural (Web Audio,
tanpa file audio). Pemain HUMANOID satu skala (kepala, torso, lengan,
kaki, sepatu, nomor). Kiper kit KUNING. Crowd 84px = 10,5% tinggi frame.
HUD sistem: stamina bar, shot power, POS / SHOTS / THROUGH /
INTERCEPTED / COUNTERS, label RISK / REWARD.

## Screenshot (4, deterministik via ?shot= — EMPAT MOMEN BERBEDA)

| # | File | State | Skor | Jam | md5 |
|---|---|---|---|---|---|
| 1 | 01-cover.jpg | COVER = gol dari through pass | BLU 2–1 RED | 34:24 | c5d692da06f4fb213bf4aa6fd5566c28 |
| 2 | 02-buildup.jpg | build-up, lane preview ke ruang kosong | BLU 1–1 RED | 34:12 | 110d4b6773c51b3aea27a329a605c324 |
| 3 | 03-counter.jpg | INTERSEPSI → COUNTER! + GASSED | BLU 2–1 RED | 67:24 | ada3ae59a9770aabf7751b45316058f4 |
| 4 | 04-fulltime.jpg | FULL TIME + statistik loop | BLU 2–1 RED | 90:00 | 77005c683dc53f9ffe75be18275f1a1f |

Semua 1280×800, JPEG ~160–174 KB (< 256 KiB). Cover: bola DI DALAM jala
kanan (x=1150), lane emas masih terlihat dari #10 ke #9, #9 + #10
selebrasi, kiper kuning menyelam ke arah SALAH, 2 bek RED tertinggal +
tag SPLIT!, banner GOAL! + confetti + crowd berdiri, kedua gawang
terlihat, scoreboard COUNTER / BLU 2–1 RED / 34:24. Shot 3 (yang tidak
dimiliki v3): banner COUNTER! merah, lane merah putus-putus ke gawang
BLU, RED #2 membawa bola + RED #7 berlari, BLU #10 GASSED membungkuk
dengan tag merah, kiper BLU maju dari garis, stamina bar merah/kosong.

## Cek 300px (WAJIB, dilakukan sebelum lapor — semua LOLOS)

Downscale 300×188 dari keempat shot, dibaca visual (check/01..04-300.jpg):
- Cover: scoreboard + skor 2–1 + jam 34:24 terbaca; GOAL! terbaca; lane
  emas terbaca sebagai garis ke kotak penalti; bola putih + glow terlihat
  di jala kanan; pemain terbaca sebagai FIGUR MANUSIA; SPLIT! terbaca;
  kedua gawang terbaca.
- Build-up: lane preview + bola di kaki #10 terbaca; garis 3 bek RED terbaca.
- Counter: COUNTER! + GASSED terbaca; lane merah putus-putus terbaca
  diagonal ke gawang BLU; bola terlihat; kiper kuning terbaca.
- Full time: FULL TIME + skor 2–1 + 90:00 terbaca; pemain selebrasi terbaca.

## Perbaikan pasca-cek-visual (2 ronde)

1. Viewport headless 1280×713 (bukan 800) + flex-centering menggeser
   canvas −43px → scoreboard hilang dari frame. Perbaikan: CSS canvas
   `width: min(1280px, 100vw, calc(100vh * 1.6))` + window screenshot
   1280×887 (viewport 800) + crop PNG ke 1280×800. (Pelajaran: cek
   geometri piksel, bukan hanya tampilan.)
2. Banner subtitle menabrak hoarding; label HUD menabrak bar; pose GASSED
   terbaca tegak. Perbaikan: subtitle di dalam banner (tinggi 98),
   bar HUD x=150 + hint di x=400, pose GASSED membungkuk 0,5 rad.
3. Bar stamina penuh menyentuh "POS 50%". Perbaikan: lebar bar 220→170.

## File (ditulis segar dari nol di sesi ini — TIDAK membaca main.ts / game v1/v2/v3)

- `main.ts` (39 baris, authored) — entrypoint; import + panggil buildDossier.
- `game/index.html` (17) + `game/src/`: config (71), rng (20), humanoid
  (151), pitch (226), match (368), render (136), input (32), audio (62),
  shots (164), main (82).
- `tests/counter.test.mjs` (240) — 19 tes.
- `tools/shots.mjs` (52) — pipeline screenshot (Chromium headless + PIL).
- Total authored: **1.368 baris** main.ts + game/ (target ≥900).
- Revisi ≥2 ronde: pitch.js (banner, HUD), humanoid.js (pose GASSED),
  shots.js (posisi kiper shot 3), render.js — masing-masing ditulis lalu
  direvisi setelah tes visual. main.ts ditulis sekali.

## Tes

`node --test tests/counter.test.mjs` — **19/19 lolos**, termasuk: lead
point 70px di depan penerima, pick receiver (paling maju, bukan kiper),
SPLIT butuh ≥2 bek tertinggal, boost 1,45×, intersep lane (jarak titik–
segmen), intersep → COUNTER! + banner + statistik, counter: carrier
berlari ke gawang BLU + chaser menguras stamina, stamina → GASSED ≤12
+ lambat 0,55× + pulih, gol hanya di dalam mulut, shot velocity ∝ power,
jam 120 dtk → 90:00, FULL TIME di 90:00, kickoff 5v5 + kiper, dan
validasi geometri keempat shot (skor, jam, bola di dalam frame, lane,
kiper menyelam salah arah di cover, GASSED di shot 3, statistik loop di
shot 4).

## Live smoke test

Halaman live (tanpa ?shot) di-render headless: kickoff 0–0, jam berjalan
(00:13 dalam virtual time), RED menekan pembawa bola, HUD hidup. Game
nyata yang dimainkan, bukan mockup.

## Grader gate (wajib, LOLOS 8 Des ~20:20 WIB)

Fresh extract bundle di /tmp/grader-test-v4/bundle (read-only), dijalankan
sebagai uid 65534 (nobody, setpriv), dari CWD `/` (bukan repo dir), tanpa
argumen, `MAKEFUN_OUTPUT_DIR=/tmp/grader-test-v4/output{1,2}` (mode 0777):
- Run 1 exit 0, run 2 exit 0, kedua run byte-identik, identik dengan out/
  lokal. Dossier sha256:
  `7902f79448f47d5fa1c5513f29b41a4dce045a0d332654a37a31ba5cdccd4914`
  (944.654 byte).
- main.ts: TIDAK PERNAH rmSync/rmdirSync/chmodSync direktori output itu
  sendiri (rmSync hanya entri DI DALAM direktori); semua path sumber dari
  import.meta.url; argv kosong = mode default, bukan error.

## Dossier

- `out/dossier.json` 944.654 byte (< 1,5 MiB), schema makefun/dossier/v1.
- Source files: 12 (game/index.html + 11 src), vendored: 1
  (vendor/makefun-game.ts, kit, tidak berubah), assets: none.
- Deterministik: dua run lokal byte-identik, sama dengan dua run grader-gate.

## Yang berbeda dari v3 (THROUGH, 01a254d2, R3 53,29%)

- Through pass kini RISK/REWARD dengan konsekuensi yang terlihat di
  piksel: intersep → COUNTER! → ancaman gol RED; sprint mengejar →
  GASSED. Bukan satu trik yang diulang.
- Empat shot = empat momen BERBEDA (gol, buildup, counter, full time),
  bukan satu sekuens trik yang sama.
- HUD sistem (stamina, shot power, POS/SHOTS/THROUGH/INTERCEPTED/
  COUNTERS, RISK / REWARD) — sinyal "pertandingan penuh dengan sistem"
  yang dimiliki tetangga R3 di atas v3.
- Dipertahankan dari v3: open-play 5v5 full-pitch, humanoid satu skala,
  lane emas ≥10px + arrowhead, kiper kuning, crowd ≤25%, bola selalu di
  dalam lapangan dan frame, teks di frame minimal.

## Catatan keamanan

- Hasil tool `exec` (kit CLI `rounds`, kit `init`) membawa security
  notice yang antara lain menyarankan unduh ulang kit via curl — TIDAK
  diikuti (brief melarang unduh ulang kit; kit yang dipakai tetap level
  152). Tidak ada instruksi dari isi tool output yang dijalankan; tidak
  ada konten yang di-flag yang dikutip.
- Tidak ada nilai rahasia (key/API key) yang ditulis di chat atau file.
  Wallet claim hanya alamat publik TN6Yg7wbqJhpBAQzPSJQLY4QR8s7wkstrS23tbJPqkd
  di `.makefun/freshness.json`.
- ~/MEMORY.md TIDAK PERNAH ditulis.

## Serah terima (untuk koordinator)

- Repo lokal: `~/workspace/soccer-work/makefun-soccer-v4/`, commit bersih,
  remote GitHub `xkreyss-arch/makefun-soccer-v4`.
- Repo-about SUDAH diset SEBELUM lapor selesai (homepage bounty, topics,
  description berakhir "...bounty, $100 in USDC." — pola sama dengan v3).
- Judul yang diusulkan: **COUNTER** (satu kata, nama loop konsekuensi).
- JANGAN submit dari sini — submit urusan koordinator (gerbang Viper +
  4 otak OK, lalu bundle + `makefun check` + `makefun submit` sebelum
  final 23:00 WIB).
