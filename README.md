# Ember Clash — Duel Dua Pemain di Arena Senja

[![bounty](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/hermansto/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/hermansto/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

**Ember Clash** adalah game fighting dua pemain original yang berjalan dari file
statis di desktop browser, tanpa network request. **Rangga Api** (oranye/api)
melawan **Laras Bayu** (teal/angin) di **Arena Senja**, best-of-3 ronde, 60 detik
per ronde, KO atau timeout yang menentukan pemenang.

## Cara main

Buka `game/index.html` di desktop Chrome, atau serve folder `game/` dengan
server statis apa pun. Tidak ada build step dan tidak ada file yang dimuat
dari luar `game/`.

| | Pemain 1 — Rangga | Pemain 2 — Laras |
|---|---|---|
| Gerak | A / D | ← / → |
| Lompat | W | ↑ |
| Block | S (tahan) | ↓ (tahan) |
| Jab | F | 1 |
| Kick | G | 2 |
| Special — Gelombang Senja | H | 3 |
| Mulai / rematch | Enter / R, atau klik | |

## Gerakan

| Gerak | Jangkauan | Damage | Recovery |
|---|---|---|---|
| Jab | ~52 px | 5 | ~16 frame |
| Kick | ~82 px | 9 | ~29 frame |
| Special — Gelombang Senja | ~158 px | 14 | ~56 frame |
| Block (tahan) | — | hit jadi 1 chip damage | — |

Jab cepat dan aman dari dekat, kick menghukum dari jarak menengah, special
menjangkau setengah arena tapi recovery panjang — kalau meleset atau di-block,
lawan bebas menghukum. Block mengurangi semua hit jadi 1 chip damage, tapi
petarung yang block tidak bisa menyerang.

## Aturan ronde

- Best-of-3: pertama mencapai 2 kemenangan ronde memenangkan match.
- Ronde berakhir saat KO atau timer 60 detik habis (HP lebih tinggi menang).
- Double KO (kedua HP habis di frame yang sama) atau timeout seri membuat
  ronde diulang tanpa perubahan skor.
- Layar akhir menampilkan pemenang match dan skor ronde, dengan Rematch (R)
  dan Menu (M).

## Self-test

Buka `game/index.html?selftest=1` — game menjalankan 16 check (range,
damage, block, recovery, KO, timeout, double KO, best-of-3, timer, rematch)
dan melaporkan `SELFTEST 16/16 ALL-PASS`.

## Screenshot

`1-cover.png` aksi mid-fight, `2-menu.png` layar judul + kontrol,
`3-clash.png` special Gelombang Senja + block, `4-ko.png` banner K.O. dan
pemenang ronde. Semua screenshot adalah render asli kode game ini di browser.

## Struktur kode

Semua art digambar prosedural di canvas dan semua suara disintesis WebAudio —
tidak ada aset unduhan. Kode dibagi per file dengan satu tugas jelas:

- `game/src/config.js` — semua angka yang disepakati game
- `game/src/moves.js` — lookup tabel gerak
- `game/src/fighters.js` — state petarung
- `game/src/input.js` — keyboard + mouse
- `game/src/physics.js` — gerak, gravitasi, jarak
- `game/src/combat.js` — serangan, hit, block, spark, float text
- `game/src/rounds.js` — timer, KO, timeout, best-of-3
- `game/src/state.js` — state game dan step per frame
- `game/src/render.js` — semua gambar
- `game/src/audio.js` — suara WebAudio
- `game/src/shots.js` — pose deterministik untuk screenshot (`?shot=`)
- `game/src/selftest.js` — 16 check (`?selftest=1`)
- `game/src/main.js` — wiring loop dan layar
- `main.ts` — entrypoint: menyalin `game/` + `screenshots/` ke output dan
  menulis `dossier.json` via `buildDossier`
