#!/bin/bash
cd .
for f in strefy-hr strefy-moc bez-notatek najechanie miara-hr-uklad miara-pw-uklad profil edycja edit-obwodka zdjecie urodziny pytanie zawijanie cialo talia-sonda waga-sonda podpisy podpisy-whtr miara-wsk miara-waga strefy kafle sprzet; do
  printf "%-16s %s\n" $f "$(timeout 900 node $f.js 2>&1 | grep -E 'OK|źle|✗' | tail -1)"; done
node strefy-hr-test.js | tail -1 | sed 's/^/kalkulator HR    /'; node strefy-moc-test.js | tail -1 | sed 's/^/kalkulator moc   /'
Z=.
node $Z/urzadzenia.js http://127.0.0.1:8702/ urz-nowa10 > urz-nowa10.txt 2>&1; diff dane/urzadzenia-wzorzec.txt urz-nowa10.txt > /dev/null && echo "urządzenia      IDENTYCZNE (21)" || echo "urządzenia      RÓŻNICE"
echo KONIEC
