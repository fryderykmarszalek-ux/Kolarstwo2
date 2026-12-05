#!/bin/bash
cd .
cp -r /home/user/kolarstwo2/wspolne/strefy-mocy.js /dev/null
m() { bash mutuj.sh "$1" "$2" "$3" >/dev/null || { echo "$1: MUTACJA NIE ZADZIAŁAŁA"; return; }
  echo "$1 [$4]: $(U=http://127.0.0.1:8711/mut/$1/ JEDNO=1 timeout 300 node $4.js 2>&1 | tail -1)"; }
m pw-para app.js 's/if (para) para.value = /if (false) para.value = /' strefy-moc
m pw-para app.js 's/if (para) para.value = /if (false) para.value = /' strefy-hr
m pw-jedna app.js 's/nowy\[klucz\] = r.u;/nowy[klucz] = r.u; break;/' strefy-moc
m pw-rel app.js "s/if (el.rel.textContent) el.rel.textContent = relacja() || '';\n            rysujWynik/X/; s/            if (el.rel.textContent) el.rel.textContent = relacja() || '';$/            /" strefy-moc
m pw-masa app.js "s/S.wynik(metoda, dane(), P.dane().masa)/S.wynik(metoda, dane(), null)/" strefy-moc
m pw-zakl app.js "s/if (!r.u) { if (aktywna !== zakl) pokaz(zakl);/if (!r.u) {/" strefy-moc
m pw-dubel wspolne/strefy-mocy.js "s/const wyn = metoda === 'ftp' ? \[\] : \[/const wyn = [/" strefy-moc
m pw-rownej wspolne/strefy-mocy.js "s|Math.floor((p \* prog) / 100) + 1|Math.ceil((p * prog) / 100)|" strefy-moc
m pw-relbrak app.js "s/k ? S.POLA\[k\].brak : S.BRAK_RELACJA || ''/k ? S.POLA[k].brak : relacja() || ''/" strefy-moc
m pw-zepsute wspolne/profil.js "s/if (p \&\& global.STREFY_MOC \&\& !global.STREFY_MOC.poprawne(p.strefyMocy)) p.strefyMocy = null;//" strefy-moc
m pw-ruszone app.js "s/if (!k.zmienione()) continue;//" strefy-moc
echo KONIEC
