"""Builds assets/data/cafes.db, the café list that ships with the app.

Source: Overture Maps "places" (CDLA-Permissive-2.0, Foursquare rows Apache-2.0, AllThePlaces CC0).
Run:    pip install duckdb && python build-cafes.py 2026-12-16.0 [extract.db]
Extract.db keeps the slow download (about 10 minutes for India) so cleaning can be repeated.
Releases are listed at https://docs.overturemaps.org/release-calendar/ - use the newest.
"""
import math, os, re, sqlite3, sys, unicodedata
import duckdb

RELEASE = sys.argv[1]
con = duckdb.connect(sys.argv[2] if len(sys.argv) > 2 else 'extract.db')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'data', 'cafes.db')
if not con.execute("select count(*) from information_schema.tables where table_name='raw'").fetchone()[0]:
    con.execute("install httpfs; load httpfs; set s3_region='us-west-2'")
    con.execute(f"""create table raw as select id, names.primary as name, taxonomy.primary as kind, basic_category basic,
      confidence conf, operating_status st, addresses[1].freeform addr, addresses[1].locality city, bbox.xmin lng, bbox.ymin lat
      from read_parquet('s3://overturemaps-us-west-2/release/{RELEASE}/theme=places/type=place/*', hive_partitioning=1)
      where bbox.xmin between 68 and 97.5 and bbox.ymin between 6.5 and 35.7 and addresses[1].country='IN'
      and (taxonomy.primary in ('cafe','coffee_shop','tea_room','coffee_roastery','bubble_tea_shop','bakery','dessert_shop','patisserie','cafeteria')
        or (lower(names.primary) similar to '.*(cafe|café|coffee|flurys|blue tokai|starbucks|barista).*'
            and (basic_category in ('restaurant','bakery','coffee_shop','cafe') or taxonomy.primary is null)))""")

CORE = {'cafe', 'coffee_shop', 'tea_room', 'coffee_roastery', 'bubble_tea_shop'}
# Bakeries are often sweet or grocery shops, so they must say what they are.
SAYS_CAFE = re.compile(r"\b(caf[eé]s?|caff[eè]|coffee|espresso|roasters?|roastery|flury'?s|starbucks|barista|p[aâ]tisserie|boulangerie|bakers?|bakery|bakehouse|bakes?|tea ?rooms?)\b", re.I)
NOT_CAFE = re.compile(r'\b(internet|cyber|xerox|csc|computer|gaming|print|wholesale|distributor|machine|vending|academy|pvt|ltd|private limited|supplier|enterprises?|catering|caterers|furniture|sweets?|mishtanna|confectioner(s|y)|momos?|tiffins?|biryani|pizza|dhaba|medical|hardware|electronics|traders|trading)\b', re.I)
# Parts of an address that say nothing about the neighbourhood.
NOISE = re.compile(r'\b(shop|floor|flr|plot|unit|no\.?|near|opp\.?|opposite|beside|behind|next to|above|below|inside|gate|flat|building|bldg|tower|block|wing|ground|landmark|house|apartments?|complex|h\.?no|door|ward|pin|india|adjacent|front of|first|second|metro station|floors?|premises|survey|sy|food court|crossing|over ?bridge|bus stand|railway|junction)\b', re.I)
STATES = {s.strip().lower() for s in 'Andhra Pradesh,Arunachal Pradesh,Assam,Bihar,Chhattisgarh,Goa,Gujarat,Haryana,Himachal Pradesh,Jharkhand,Karnataka,Kerala,Madhya Pradesh,Maharashtra,Manipur,Meghalaya,Mizoram,Nagaland,Odisha,Orissa,Punjab,Rajasthan,Sikkim,Tamil Nadu,Tamilnadu,Telangana,Tripura,Uttar Pradesh,Uttarakhand,West Bengal,Delhi,Jammu and Kashmir,Ladakh'.split(',')}
ROAD = re.compile(r'\b(rd|road|street|st|lane|ln|sarani|marg|path|avenue|ave|highway|cross|main)\b\.?', re.I)

tidy = lambda s: re.sub(r'\s+', ' ', unicodedata.normalize('NFC', s or '')).strip(' ,.-|')
def area_of(addr, city):
    parts = [tidy(re.sub(r'\b\d{6}\b', '', p)) for p in (addr or '').split(',')]
    parts = [p for p in parts if 3 < len(p) <= 34 and p.lower() != city.lower() and p.lower() not in STATES and not re.search(r'\w-?\d+/\d', p) and not NOISE.search(p) and re.search(r'[^\W\d]{3}', p)]
    # A neighbourhood beats a road; later parts are broader and usually the neighbourhood.
    calm = [p for p in parts if not ROAD.search(p) and not re.search(r'\d', p)]
    pick = (calm or parts or [''])[-1]
    pick = re.sub(r'^[\w/&-]*\d[\w/&-]*\s+(?=\S{3})', '', pick) # house numbers
    if pick.isupper() or pick.islower(): pick = pick.title()
    if pick.lower() == city.lower(): pick = ''
    whole = f'{pick}, {city}' if pick else city
    return whole if len(whole) <= 56 else city

rows, dropped = [], 0
for name, kind, conf, st, addr, city, lat, lng in con.execute('select name, kind, conf, st, addr, city, lat, lng from raw order by conf desc, id').fetchall():
    name, city = tidy(name), tidy(city)
    if city.isupper() or city.islower(): city = city.title()
    ok = (name and city and conf >= .6 and st not in ('closed', 'permanently_closed', 'temporarily_closed') and not NOT_CAFE.search(name)
          and (kind in CORE or SAYS_CAFE.search(name)) and len(name) <= 44 and len(city) <= 40 and re.search(r'[^\W\d]{2}', name))
    if not ok: dropped += 1; continue
    if ',' in name and name.lower().endswith(', ' + city.lower()): name = tidy(name.split(',')[0])
    rows.append((name, area_of(addr, city), tidy(addr)[:120], round(lat, 5), round(lng, 5), kind))

def key(n):
    n = ''.join(c for c in unicodedata.normalize('NFKD', n.lower()) if not unicodedata.combining(c))
    n = re.sub(r"\b(the|cafe|coffee|roasters|shop|house|and|store|restaurant|bakery|co)\b|[^a-z0-9]", ' ', n)
    return ''.join(n.split())
# Rows arrive most certain first, so the better record of a pair is the one kept.
kept, grid, merged = [], {}, 0
for r in rows:
    k, cell = key(r[0]) or r[0].lower(), (int(r[3] * 500), int(r[4] * 500))
    def same(o):
        near = math.hypot((o[3] - r[3]) * 111000, (o[4] - r[4]) * 111000 * math.cos(math.radians(r[3])))
        ok = key(o[0]) or o[0].lower()
        return near < 120 and (ok == k or (min(len(ok), len(k)) > 4 and (ok.startswith(k) or k.startswith(ok))))
    twin = next((o for x in (-1, 0, 1) for y in (-1, 0, 1) for o in grid.get((cell[0] + x, cell[1] + y), []) if same(o)), None)
    if twin:
        merged += 1
        # The less certain record sometimes has the better address.
        if ',' not in twin[1] and ',' in r[1]: twin[1], twin[2] = r[1], f'{twin[2]} {r[2]}'[:160]
        continue
    r = list(r); grid.setdefault(cell, []).append(r); kept.append(r)

if os.path.exists(OUT): os.remove(OUT)
db = sqlite3.connect(OUT)
fold = lambda s: ''.join(c for c in unicodedata.normalize('NFKD', s.lower()) if not unicodedata.combining(c))
db.execute('create table cafes (id integer primary key, name text not null, area text not null, lat real not null, lng real not null, find text not null)')
db.execute('create table info (release text not null, count integer not null)')
kept.sort(key=lambda r: (r[3], r[4]))
db.executemany('insert into cafes (name, area, lat, lng, find) values (?,?,?,?,?)',
               [(n, a, y, x, fold(re.sub(r"['’.]", '', f'{n} {a} {addr}'))) for n, a, addr, y, x, _ in kept])
db.execute('insert into info values (?,?)', (RELEASE, len(kept)))
db.execute('create index cafes_lat on cafes (lat, lng)'); db.commit(); db.execute('vacuum'); db.close()
print(f'{len(kept)} cafés, {dropped} dropped, {merged} duplicates merged, {os.path.getsize(OUT) / 1e6:.1f} MB')
