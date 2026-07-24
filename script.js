// ---------- date header ----------
const MONTHS_LONG = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const now = new Date();
document.getElementById('today-date').textContent =
  `${MONTHS_LONG[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;

// ---------- elements ----------
const $ = (id)=>document.getElementById(id);
const statusEl = $('status');
const locateSection = $('locate');
const resultsSection = $('results');

function setStatus(msg, isError=false){
  statusEl.textContent = msg;
  statusEl.classList.toggle('error', !!isError);
}

// ---------- geocoding (Open-Meteo, free, no key, CORS) ----------
async function reverseGeocode(lat, lon){
  // Open-Meteo doesn't reverse, so use Nominatim (OSM) which is CORS-friendly with a UA.
  const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=10&addressdetails=1`;
  const r = await fetch(url, { headers: { 'Accept':'application/json' }});
  if (!r.ok) throw new Error('reverse geocode failed');
  const j = await r.json();
  const a = j.address || {};
  const city = a.city || a.town || a.village || a.hamlet || a.county || '';
  const region = a.state || a.region || a.country || '';
  return { city, region, display: [city, region].filter(Boolean).join(', ') || j.display_name || 'Your location' };
}

async function forwardGeocode(q){
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1&addressdetails=1`;
  const r = await fetch(url);
  if (!r.ok) throw new Error('search failed');
  const arr = await r.json();
  if (!arr.length) throw new Error('nothing found');
  const it = arr[0];
  const a = it.address || {};
  return {
    lat: parseFloat(it.lat),
    lon: parseFloat(it.lon),
    city: a.city || a.town || a.village || a.hamlet || a.county || it.display_name.split(',')[0],
    region: a.state || a.region || a.country || '',
    display: [a.city||a.town||a.village||a.hamlet||a.county, a.state||a.region||a.country].filter(Boolean).join(', ') || it.display_name
  };
}

// ---------- overpass (real OSM farms nearby) ----------
// radius in meters. we query multiple farm-ish tags.
async function fetchFarms(lat, lon, radiusMeters){
  const q = `
  [out:json][timeout:25];
  (
    node["shop"="farm"](around:${radiusMeters},${lat},${lon});
    way["shop"="farm"](around:${radiusMeters},${lat},${lon});
    node["amenity"="marketplace"]["produce"](around:${radiusMeters},${lat},${lon});
    node["amenity"="marketplace"](around:${radiusMeters},${lat},${lon});
    node["amenity"="farmers_market"](around:${radiusMeters},${lat},${lon});
    node["landuse"="farmyard"]["name"](around:${radiusMeters},${lat},${lon});
    way["landuse"="farmyard"]["name"](around:${radiusMeters},${lat},${lon});
    node["place"="farm"](around:${radiusMeters},${lat},${lon});
    node["tourism"="attraction"]["attraction"="animal"](around:${radiusMeters},${lat},${lon});
    node["shop"="greengrocer"]["organic"](around:${radiusMeters},${lat},${lon});
    node["shop"="health_food"](around:${radiusMeters},${lat},${lon});
  );
  out center tags;
  `;
  const endpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter'
  ];
  let lastErr;
  for (const ep of endpoints){
    try{
      const r = await fetch(ep, {
        method:'POST',
        headers:{'Content-Type':'application/x-www-form-urlencoded'},
        body: 'data=' + encodeURIComponent(q)
      });
      if (!r.ok) throw new Error('overpass ' + r.status);
      const j = await r.json();
      return j.elements || [];
    }catch(e){ lastErr = e; }
  }
  throw lastErr || new Error('overpass unavailable');
}

// ---------- helpers ----------
function haversineMi(lat1, lon1, lat2, lon2){
  const R = 3958.8;
  const dLat = (lat2-lat1) * Math.PI/180;
  const dLon = (lon2-lon1) * Math.PI/180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function kindLabel(t){
  if (t.amenity === 'farmers_market' || t.amenity === 'marketplace') return 'Farmers Market';
  if (t.shop === 'farm') return 'Farm Shop';
  if (t.shop === 'greengrocer') return 'Grocer';
  if (t.shop === 'health_food') return 'Health Food';
  if (t.landuse === 'farmyard') return 'Farm';
  if (t.place === 'farm') return 'Farm';
  return 'Farm';
}

function produceTags(t){
  const tags = [];
  if (t.organic === 'yes' || t.organic === 'only') tags.push('Organic');
  if (t.produce) t.produce.split(';').forEach(p => tags.push(cap(p.trim())));
  if (t['self_service'] === 'yes') tags.push('Self-Service');
  if (t['delivery'] === 'yes') tags.push('Delivery');
  if (t['pickup'] === 'yes') tags.push('Pickup');
  if (t['payment:csa'] === 'yes' || t.csa === 'yes') tags.push('CSA');
  return [...new Set(tags)].slice(0,6);
}

function cap(s){ return s ? s[0].toUpperCase() + s.slice(1) : s; }

function buildAddress(t){
  const parts = [t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' ');
  const city = t['addr:city'] || t['addr:hamlet'] || '';
  const state = t['addr:state'] || '';
  const line = [parts, city, state].filter(Boolean).join(', ');
  return line;
}

function farmActions(t, lat, lon){
  const bits = [];
  if (t.website){
    let href = t.website;
    if (!/^https?:\/\//i.test(href)) href = 'https://' + href;
    bits.push(`<a href="${href}" target="_blank" rel="noopener">Website</a>`);
  }
  if (t.phone || t['contact:phone']){
    const p = t.phone || t['contact:phone'];
    bits.push(`<a href="tel:${p.replace(/[^+0-9]/g,'')}">${p}</a>`);
  }
  bits.push(`<a href="https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}" target="_blank" rel="noopener">Directions</a>`);
  return bits.join('<span class="sep">•</span>');
}

// ---------- render ----------
function renderProduce(zone, items){
  const list = $('produce-list');
  list.innerHTML = items.map((it, i) =>
    `<li><span class="num">${String(i+1).padStart(2,'0')}</span><span><span class="name">${it}</span></span></li>`
  ).join('');
  $('season-month').textContent = `${MONTHS_LONG[now.getMonth()]} — what's ripe`;
}

function renderFarms(elements, userLat, userLon){
  const items = elements.map(el => {
    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;
    if (lat == null || lon == null) return null;
    const t = el.tags || {};
    if (!t.name) return null;
    return {
      id: el.id,
      lat, lon,
      name: t.name,
      kind: kindLabel(t),
      addr: buildAddress(t),
      tags: produceTags(t),
      actions: farmActions(t, lat, lon),
      dist: haversineMi(userLat, userLon, lat, lon)
    };
  }).filter(Boolean);

  // dedupe by name+lat rounded
  const seen = new Set();
  const deduped = [];
  for (const it of items){
    const key = `${it.name.toLowerCase()}|${it.lat.toFixed(3)}|${it.lon.toFixed(3)}`;
    if (seen.has(key)) continue;
    seen.add(key); deduped.push(it);
  }

  deduped.sort((a,b) => a.dist - b.dist);
  const capped = deduped.slice(0, 25);

  const listEl = $('farm-list');
  const emptyEl = $('empty');
  const countEl = $('farm-count');

  if (!capped.length){
    listEl.innerHTML = '';
    emptyEl.classList.remove('hidden');
    countEl.textContent = '0 within range';
    return;
  }
  emptyEl.classList.add('hidden');
  countEl.textContent = `${capped.length} within ${Math.ceil(Math.max(...capped.map(x=>x.dist)))} mi`;

  listEl.innerHTML = capped.map(f => `
    <li>
      <div class="farm-body">
        <span class="farm-kind">${f.kind}</span>
        <h4>${escapeHtml(f.name)}</h4>
        ${f.addr ? `<p class="farm-meta">${escapeHtml(f.addr)}</p>` : ''}
        <p class="farm-meta">${f.actions}</p>
        ${f.tags.length ? `<div class="farm-tags">${f.tags.map(t=>`<span>${escapeHtml(t)}</span>`).join('')}</div>` : ''}
      </div>
      <div class="farm-dist">${f.dist.toFixed(1)}<small>miles</small></div>
    </li>
  `).join('');
}

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
}

// ---------- flow ----------
async function runFor(lat, lon, displayOverride){
  try{
    setStatus('Finding your patch of the map…');
    let place = displayOverride;
    if (!place){
      const g = await reverseGeocode(lat, lon);
      place = g.display;
    }
    $('place-name').textContent = place;

    const zoneObj = produceForNow(lat, now.getMonth()+1, lat >= 0 ? 'N' : 'S');
    $('climate-note').textContent = climateBlurb(zoneObj.zone);
    renderProduce(zoneObj.zone, zoneObj.items);

    setStatus('Scanning nearby farms…');
    // Try progressively wider radii until we get results
    let elements = [];
    for (const km of [25, 50, 80]){
      elements = await fetchFarms(lat, lon, km * 1000);
      if (elements.length >= 3) break;
    }

    renderFarms(elements, lat, lon);

    locateSection.classList.add('hidden');
    resultsSection.classList.remove('hidden');
    setStatus('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }catch(e){
    console.error(e);
    setStatus('Something went wrong. Try again or search manually.', true);
  }
}

// ---------- events ----------
$('locate-btn').addEventListener('click', () => {
  if (!navigator.geolocation){
    setStatus('Your browser can\'t share location. Search by city instead.', true);
    return;
  }
  setStatus('Asking your browser for a location…');
  navigator.geolocation.getCurrentPosition(
    (pos) => runFor(pos.coords.latitude, pos.coords.longitude),
    (err) => {
      const msg = err.code === 1
        ? 'Location permission denied. Try the search box below.'
        : 'Couldn\'t get your location. Try the search box below.';
      setStatus(msg, true);
    },
    { enableHighAccuracy:false, timeout:10000, maximumAge:600000 }
  );
});

$('manual-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const q = $('manual-input').value.trim();
  if (!q) return;
  try{
    setStatus('Looking that up…');
    const r = await forwardGeocode(q);
    runFor(r.lat, r.lon, r.display);
  }catch(err){
    setStatus('Couldn\'t find that place. Try a city name or ZIP.', true);
  }
});

$('again').addEventListener('click', () => {
  resultsSection.classList.add('hidden');
  locateSection.classList.remove('hidden');
  $('manual-input').value = '';
  setStatus('');
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
