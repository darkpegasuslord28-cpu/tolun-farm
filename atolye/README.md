# Sanatçı Atölyesi
Her gün 2 sanatçı (sırayla, 8 günde 16'sı) kendi dalında yeni şarkı dener:
1. **yaz** (04:17 TR, Claude zamanlanmış görevi; GitHub Models kapandı): `brif` → 5 söz taslağı → sert eleştirmen puanlar (imge, özgünlük, söylenebilirlik, kanca, kimlik) → en iyi 2 söz × 2 çekim (biri sanatçının kendi ses örneğini tarz referansı alır) ACE-Step'e.
2. **topla** (06:47 TR): çekimler Kaggle'da sanatçının ses rengine çevrilir (Demucs + Seed-VC) ve test edilir: anlaşılırlık (Whisper; duyulan kelimelerin sözde olma oranı) + kendi sesine benzerlik (Resemblyzer).
3. **degerlendir** (11:47 TR): en iyi çekim seçilir, `hafiza/<sanatçı>.json`'a yazılır (şarkı, puan, ders), `rapor/<gün>.md` çıkar.
Oğulcan'ın 👍/👎 ve canlı yayın oyları `hafiza/<sanatçı>.json → geri_bildirim` satırı olarak eklenir; ertesi yazımda sanatçı bunu okur.
Elle: Actions → atolye → Run workflow (asama: yaz/topla/degerlendir).
