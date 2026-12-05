# Co da się policzyć automatycznie z tętna w surowe/: HRmax (z filtrem skoków), najlepsze średnie 20/30/60 min,
# „LTHR wg Friela” = średnia z ostatnich 20 min najlepszego 30-minutowego odcinka.
import json, os, sys, statistics as st
D = sys.argv[1]
wyn = []
for f in sorted(os.listdir(D)):
    j = json.load(open(os.path.join(D, f)))
    s = j.get('strumienie', {}); hr = s.get('heartrate'); t = s.get('time')
    if not hr or not t: continue
    a = j['aktywnosc']
    # seria sekundowa: przerwy > 10 s (postój) przerywają ciągłość — średnie liczymy tylko w ciągłych odcinkach
    odc, cur = [], [(t[0], hr[0])]
    for i in range(1, len(t)):
        if t[i] - t[i-1] > 10: odc.append(cur); cur = []
        cur.append((t[i], hr[i]))
    odc.append(cur)
    def sekundy(o):  # wypełnij luki ≤ 10 s ostatnią wartością → 1 Hz
        out = []
        for k in range(len(o)):
            out.append(o[k][1])
            if k + 1 < len(o):
                out += [o[k][1]] * (o[k+1][0] - o[k][0] - 1)
        return out
    serie = [sekundy(o) for o in odc]
    # HRmax odporny na skoki: najwyższa wartość utrzymana ≥ 5 s (minimum z okna 5 s), bez skoków > 15 ud./s
    def maks_utrzymane(x, w=5):
        best = 0
        for i in range(len(x) - w + 1):
            okno = x[i:i+w]
            if max(abs(okno[k+1]-okno[k]) for k in range(w-1)) > 15: continue
            best = max(best, min(okno))
        return best
    def najlepsza_srednia(x, w):
        if len(x) < w: return None
        s_ = sum(x[:w]); b = s_; ib = 0
        for i in range(w, len(x)):
            s_ += x[i] - x[i-w]
            if s_ > b: b = s_; ib = i - w + 1
        return b / w, ib
    hrmax_surowe = max(hr)
    hrmax5 = max(maks_utrzymane(x) for x in serie)
    def best(w):
        r = [najlepsza_srednia(x, w) for x in serie]; r = [(v, i, k) for k, v_ in enumerate(r) if v_ for v, i in [v_]]
        return max(r) if r else None
    b20, b30, b60 = best(1200), best(1800), best(3600)
    friel = None
    if b30:
        x = serie[b30[2]]; i = b30[1]; friel = sum(x[i+600:i+1800]) / 1200
    wyn.append(dict(data=a['start_date_local'][:10], typ=a['type'], nazwa=a['name'][:38], czas=round(a['moving_time']/60),
        hrmax_strava=a.get('max_heartrate'), hrmax_surowe=hrmax_surowe, hrmax_5s=hrmax5,
        sr20=round(b20[0],1) if b20 else None, sr30=round(b30[0],1) if b30 else None, friel=round(friel,1) if friel else None, sr60=round(b60[0],1) if b60 else None))
print(len(wyn), 'jazd z tętnem')
for w in sorted(wyn, key=lambda w: -(w['friel'] or 0))[:8]: print(w)
print('--- najwyższe tętno maks')
for w in sorted(wyn, key=lambda w: -w['hrmax_5s'])[:6]: print(w['data'], w['typ'], w['nazwa'], 'surowe', w['hrmax_surowe'], 'utrzymane5s', w['hrmax_5s'], 'strava', w['hrmax_strava'])
skoki = [w for w in wyn if w['hrmax_surowe'] - w['hrmax_5s'] >= 8]
print('--- jazdy, gdzie surowe maksimum odstaje od utrzymanego o ≥ 8 (możliwe skoki):', len(skoki))
for w in skoki[:6]: print(w['data'], w['nazwa'], w['hrmax_surowe'], w['hrmax_5s'])
