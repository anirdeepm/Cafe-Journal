"""Build ink and reversed artwork from the mug and custom lettering."""
from pathlib import Path
dst=Path(__file__).resolve().parents[2]/'assets/identity'
symbol=(dst/'mug.svg').read_text().split('>',1)[1].split('</svg>')[0]
letters="""
<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="13">
  <!-- Cafe -->
  <path d="M280 28L270 15Q267 12 259 14L239 18Q230 20 228 29L216 68Q214 74 218 80L232 95Q236 99 243 96L275 81"/>
  <path d="M318 52Q309 42 303 46L286 54Q280 56 278 66L274 81Q273 88 281 92L291 97Q298 99 304 92L317 76L320 47L318 78Q317 94 326 95Q334 95 352 78"/>
  <path d="M350 98L354 59L357 27Q358 18 365 15L380 10L392 21M339 53L369 51"/>
  <path d="M352 76Q360 91 368 93L390 82L397 57L419 44Q424 41 429 46L439 57Q443 62 438 68L431 74L395 68L390 82Q390 89 400 93L418 99L444 89"/>
  <!-- Time -->
  <path d="M213 133L217 125L250 123L268 125M250 125L247 163L246 204"/>
  <path d="M285 154L282 186Q282 200 292 202L310 187M289 134L289 131" />
  <path d="M311 154L310 201L313 171L328 154Q336 149 340 158L343 196L347 171L360 154Q366 149 371 157L374 193Q376 204 385 199L400 190"/>
  <path d="M403 174L430 179Q438 180 441 173L443 165L430 152Q426 149 420 152L404 161Q399 165 398 175L397 187Q397 193 404 197L419 205L446 198"/>
</g>"""
for name,ink in [('wordmark','#000'),('reverse','#fff8ea')]:
    (dst/(name+'.svg')).write_text(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 458 218" color="{ink}">
<title>Cafe Time</title>{symbol}{letters}
</svg>''')
