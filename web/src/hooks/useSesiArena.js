import { useCallback, useEffect, useState } from 'react';
import {
  ambilPetakSesi,
  ambilSesi,
  ambilSoalSesi,
  cariSesiByKode,
  ubahSesi,
  ubahTampilSesi,
} from '../services/api.js';
import { useMuatData } from './useMuatData.js';

// Memuat sesi berdasarkan kode room beserta soalnya (dan papan sawah bila perlu).
export function useSesiArena(kodeRoom, denganPetak = false) {
  const hasil = useMuatData(async () => {
    const sesi = await cariSesiByKode(kodeRoom);
    const [detail, soal, petak] = await Promise.all([
      ambilSesi(sesi.id).catch(() => null),
      ambilSoalSesi(sesi.id),
      denganPetak ? ambilPetakSesi(sesi.id) : Promise.resolve([]),
    ]);
    return { sesi: detail ?? sesi, soal, petak };
  }, [kodeRoom, denganPetak]);

  const { data, muatUlang } = hasil;
  const [pesertaLive, setPesertaLive] = useState(null);

  const sesiId = data?.sesi?.id;
  const sesiStatus = data?.sesi?.status;

  useEffect(() => {
    if (!sesiId || !['terjadwal', 'berlangsung'].includes(sesiStatus)) return undefined;
    let aktif = true;
    const muatPeserta = () => {
      ambilSesi(sesiId)
        .then((d) => {
          if (aktif && d?.peserta) setPesertaLive(d.peserta);
        })
        .catch(() => {});
    };
    const timer = setInterval(muatPeserta, 3000);
    return () => {
      aktif = false;
      clearInterval(timer);
    };
  }, [sesiId, sesiStatus]);

  const ubahStatus = useCallback(async (status) => {
    await ubahSesi(data.sesi.id, { status });
    await muatUlang();
  }, [data, muatUlang]);

  const syncTampil = useCallback((indeks, tampilJawaban) => {
    if (!sesiId) return;
    ubahTampilSesi(sesiId, { indeks, tampilJawaban }).catch(() => {});
  }, [sesiId]);

  const peserta = pesertaLive ?? data?.sesi?.peserta ?? [];

  return { ...hasil, peserta, ubahStatus, syncTampil };
}
