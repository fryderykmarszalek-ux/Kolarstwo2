#!/bin/bash
# $1 = nazwa, $2 = plik, $3 = sed-wyrażenie (albo "CSS:" + reguła doklejona na koniec style.css)
set -e
D=mut/$1; rm -rf $D; mkdir -p $D
cp -r /home/user/kolarstwo2/{index.html,style.css,app.js,wspolne} $D/
if [[ "$3" == CSS:* ]]; then echo "${3#CSS:}" >> $D/style.css; else sed -i "$3" $D/$2; fi
cmp -s $D/$2 /home/user/kolarstwo2/$2 && { echo "MUTACJA $1 NIE ZADZIAŁAŁA"; exit 1; } || true
