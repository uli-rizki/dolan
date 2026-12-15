// State sesi live di memori untuk menyinkronkan soal smartboard dengan aplikasi mobile.
const stateSesi = new Map();

export function ambilTampil(sesiId) {
  if (!stateSesi.has(sesiId)) {
    stateSesi.set(sesiId, { indeks: 0, tampilJawaban: false, mulaiSoalAt: Date.now() });
  }
  return stateSesi.get(sesiId);
}

export function aturTampil(sesiId, { indeks, tampilJawaban }) {
  const lama = ambilTampil(sesiId);
  const idx = Number.isInteger(indeks) && indeks >= 0 ? indeks : lama.indeks;
  const gantiSoal = idx !== lama.indeks;
  const baru = {
    indeks: idx,
    tampilJawaban: tampilJawaban !== undefined ? Boolean(tampilJawaban) : (gantiSoal ? false : lama.tampilJawaban),
    mulaiSoalAt: gantiSoal ? Date.now() : lama.mulaiSoalAt,
  };
  stateSesi.set(sesiId, baru);
  return baru;
}

export function resetTampil(sesiId) {
  const baru = { indeks: 0, tampilJawaban: false, mulaiSoalAt: Date.now() };
  stateSesi.set(sesiId, baru);
  return baru;
}
