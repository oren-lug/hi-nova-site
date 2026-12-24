cd "$(dirname "$0")"; rm -rf fr-he fr-en
swiftc -O enc.swift -o enc & for l in he en; do for i in 0 1 2; do node frames.cjs $l $i 3 & done; done; wait
for l in he en; do ./enc fr-$l action-$l.mp4 520000 & done; wait; ls -la *.mp4; ls fr-he | wc -l; ls fr-en | wc -l
