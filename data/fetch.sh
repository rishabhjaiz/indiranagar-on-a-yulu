f(){ # name query
 for i in 1 2 3 4 5 6; do
  curl -s -m 100 -A "osm-game-build/1.0" --data-urlencode "data=$2" https://overpass-api.de/api/interpreter -o "data/$1.json"
  if node -e "JSON.parse(require('fs').readFileSync('data/$1.json'))" 2>/dev/null; then echo "$1 ok $(wc -c < data/$1.json)"; return; fi
  sleep $((i*6))
 done; echo "$1 FAILED"; }
f misc '[out:json][timeout:60];(way["railway"~"subway|light_rail"](12.955,77.590,12.990,77.650);way["leisure"~"park|garden|pitch"](12.957,77.596,12.985,77.646);way["natural"="water"](12.957,77.590,12.990,77.646);node["railway"="station"](12.955,77.590,12.990,77.650););out tags geom;'
f b1 '[out:json][timeout:90];way["building"](12.966,77.596,12.982,77.612);out tags geom;'
f b2 '[out:json][timeout:90];way["building"](12.966,77.612,12.982,77.628);out tags geom;'
f b3 '[out:json][timeout:90];way["building"](12.966,77.628,12.985,77.646);out tags geom;'
f b4 '[out:json][timeout:90];way["building"](12.957,77.630,12.966,77.646);out tags geom;'
