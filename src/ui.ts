const icons: Record<string, string> = {
  grid: '<path d="M4 15h4v5H4zm6-5h4v10h-4zm6-6h4v16h-4z" fill="currentColor" stroke="none"/><path d="m4 10 4-4 3 1 5-4" stroke="#f9d380" stroke-width="1.6"/>',
  pause: '<rect x="5" y="4" width="5" height="16" rx="1.8" fill="currentColor" stroke="none"/><rect x="14" y="4" width="5" height="16" rx="1.8" fill="currentColor" stroke="none"/>',
  sound: '<path d="M3 10h4l5-4.5v13L7 14H3z" fill="currentColor" stroke="none"/><path d="M15.5 9a4 4 0 0 1 0 6m2.5-8a7 7 0 0 1 0 10" stroke="#f5d280"/>',
  mute: '<path d="M3 10h4l5-4.5v13L7 14H3z" fill="currentColor" stroke="none"/><path d="m16 9 5 6m0-6-5 6" stroke="#ffc7a5"/>',
  undo: '<path d="M7.5 4.5 3 9l4.5 4.5M4 9h10a5 5 0 1 1 0 10h-2"/><path d="M11 8.9h4" stroke="#f5d280"/>',
  hint: '<path d="M9 15c-6-4-2-11 3-11s9 7 3 11l-.6 2.5H9.6Z" fill="#f7cd6e" stroke-width="1.4"/><path d="M9.5 20h5m-4-9 1.5 1.8 1.5-1.8M2.5 9h1m17 0h1M12 1.8v.7" stroke-width="1.5"/>',
  arrow: '<path d="M4 10h9V5l8 7-8 7v-5H4z" fill="currentColor" stroke="none"/>',
  back: '<path d="M20 10h-9V5l-8 7 8 7v-5h9z" fill="currentColor" stroke="none"/>',
  music: '<path d="M9 17V6l10-2v10m-10-4 10-2"/><ellipse cx="6.3" cy="18" rx="3.2" ry="2.15" fill="#f7cd6e" stroke="none"/><ellipse cx="16.3" cy="15" rx="3.2" ry="2.15" fill="#f7cd6e" stroke="none"/>',
  map: '<path d="m3 5 5-2 8 3 5-2v15l-5 2-8-3-5 2zm5-2v15m8-12v15"/><path d="m6 13 5-3 3 4 5-3" stroke="#f7cd6e" stroke-width="1.45"/>',
  spark: '<path d="M12 2c1 6 4 9 10 10-6 1-9 4-10 10C11 16 8 13 2 12c6-1 9-4 10-10Z"/>',
  garden: '<path d="M5 19C4 10 10 5 20 4c0 10-4 16-12 15m-3 2 9-10"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  crowd: '<circle cx="12" cy="7" r="3"/><path d="M7 20v-3a5 5 0 0 1 10 0v3M6 7a2 2 0 1 0-3 2m15-2a2 2 0 1 1 3 2M2 18v-2a4 4 0 0 1 3-4m17 6v-2a4 4 0 0 0-3-4"/>',
  bag: '<path d="M4 8h16l-1 12H5zM8 9V6a4 4 0 0 1 8 0v3"/>',
  calendar: '<rect x="4" y="6" width="16" height="15" rx="3"/><path d="M8 3v5m8-5v5M4 11h16m-8 3v4m-2-2h4"/>',
  settings: '<path d="m10 3 4 .1.7 2.5 2 .9 2.3-1.2 2 3.4-1.7 1.8v2.9l1.7 1.8-2 3.4-2.3-1.2-2 .9-.7 2.6h-4l-.7-2.6-2-.9-2.3 1.2-2-3.4 1.7-1.8v-2.9L3 8.7l2-3.4 2.3 1.2 2-.9z" stroke-width="1.55"/><circle cx="12" cy="12" r="3" stroke="#f7cd6e"/>',
  wallet: '<path d="M19 7H6a2 2 0 0 1 0-4l10-1v4M4 5v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2m2 5h-6v4h6"/><circle cx="17" cy="14" r=".75" fill="#f7cd6e" stroke="none"/>',
  reward: '<path d="M5 10h14v10H5zm-1 0V6h16v4M12 20V6M12 6H7.5c-4 0-2.1-6 1.2-2.4L12 6h4.5c4 0 2.1-6-1.2-2.4z" stroke-width="1.6"/><path d="M12 7v12" stroke="#f7cd6e"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
}
export function icon(name: string) {
  return '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>'
}

export function iconAtlas() {
  const titles: Record<string,string> = { grid:'Levels', pause:'Pause', sound:'Sound', mute:'Mute', undo:'Undo', hint:'Hint', arrow:'Next Level', back:'Back', music:'Music', map:'World Map', spark:'Spark', garden:'Garden', close:'Close', crowd:'Crowd', bag:'Shop', calendar:'Daily', settings:'Settings', wallet:'Wallet', reward:'Reward', lock:'Locked', coin:'Coins' }
  return '<section class="icon-atlas"><h1>Magnet Crowd 3D icons</h1><div aria-label="Game icons">' + Object.entries(titles).map(([key,label]) =>
    '<figure><span class="icon-button">' + (key === 'coin' ? '<img class="wallet-token" src="./coin-token.svg" alt="">' : icon(key)) + '</span><figcaption>' + label + '</figcaption></figure>').join('') + '</div></section>'
}

export function magnet(symbol: string) {
  return '<svg class="magnet-art" viewBox="0 0 72 64" aria-hidden="true"><path class="mag-depth" d="M15 17v18a21 21 0 0 0 42 0V17"/><path class="mag-body" d="M15 12v18a21 21 0 0 0 42 0V12"/><path class="mag-light" d="M8 15v15a28 28 0 0 0 48 20"/><path class="mag-tips-depth" d="M15 11v10m42-10v10"/><path class="mag-tips" d="M15 10v8m42-8v8"/><text x="36" y="47" text-anchor="middle">' + symbol + '</text></svg>'
}

export function buddy(color: string, cheering = false) {
  if (cheering) return '<svg viewBox="0 0 120 125" class="cheering-buddy" aria-hidden="true" style="--buddy:' + color + '"><ellipse cx="60" cy="117" rx="31" ry="5" fill="#13372f6b"/><path d="M44 76q-8 11-4 32 4 8 15 2l5-12 6 12q13 6 16-3l-2-25Z" fill="var(--buddy)" stroke="#49283a" stroke-width="3"/><path d="M42 87Q23 84 13 66m65 20q18-3 26-20" stroke="#49283a" stroke-width="15" stroke-linecap="round"/><path d="M42 86Q23 83 13 66m65 19q18-4 26-20" stroke="var(--buddy)" stroke-width="12" stroke-linecap="round"/><path d="M60 21c-26 0-41 19-41 39s15 36 41 36 41-15 41-36-15-39-41-39Z" fill="var(--buddy)" stroke="#49283a" stroke-width="3"/><path d="M31 52q3-15 20-19" fill="none" stroke="#fff8" stroke-width="5" stroke-linecap="round"/><path d="M40 59q6-8 12 0m15 0q6-8 12 0" stroke="#242239" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M49 69q11 4 22 0-1 16-11 16T49 69Z" fill="#46263b"/><path d="M55 79q5-4 10 0" fill="none" stroke="#fb98ac" stroke-width="3" stroke-linecap="round"/></svg>'
  return '<svg class="buddy-art" viewBox="0 0 120 120" aria-hidden="true" style="--buddy:' + color + '"><ellipse cx="59" cy="108" rx="45" ry="8" fill="#193d4a26"/><path d="M41 75v25q1 8 13 7h11q14 1 14-8V75Z" fill="var(--buddy)" stroke="#203d5080" stroke-width="3"/><path d="M41 72q-15 3-18 13t7 10l12-9m37-14q15 3 18 13t-7 10l-12-9" fill="var(--buddy)" stroke="#203d5080" stroke-width="3"/><path d="M60 11C37 11 20 26 20 49s18 36 40 36 40-13 40-36S83 11 60 11Z" fill="var(--buddy)" stroke="#203d5077" stroke-width="3"/><path d="M30 43q4-19 25-22" fill="none" stroke="#fff9" stroke-width="6" stroke-linecap="round"/><ellipse cx="45" cy="52" rx="5" ry="7" fill="#193048"/><ellipse cx="75" cy="52" rx="5" ry="7" fill="#193048"/><circle cx="44" cy="50" r="1.5" fill="#fff"/><circle cx="74" cy="50" r="1.5" fill="#fff"/><path d="M51 65q9 11 18 0" stroke="#193048" stroke-width="3" stroke-linecap="round" fill="none"/></svg>'
}

export const mapArt = `<svg class="map-art" viewBox="0 0 600 380" role="img" aria-label="Color Garden, Tidepool, and Cloud Orchard connected by a trail">
  <defs><pattern id="waves" width="66" height="36" patternUnits="userSpaceOnUse"><path d="M7 19q8-7 16 0m19 12q8-7 16 0" fill="none" stroke="#e2fff3" stroke-width="2.2" opacity=".56"/></pattern></defs>
  <rect width="600" height="380" rx="31" fill="#79dcd5"/><rect width="600" height="380" rx="31" fill="url(#waves)"/>
  <path d="M135 241c99 22 136 31 194-33s91-104 139-90" fill="none" stroke="#fff9da" stroke-width="8" stroke-linecap="round" stroke-dasharray="1 17"/>
  <g transform="translate(129 226)"><ellipse cy="18" rx="111" ry="70" fill="#2d918a7a"/><ellipse rx="110" ry="64" fill="#f5bd72"/><ellipse cy="-9" rx="99" ry="54" fill="#57bb76"/><path d="M-70 12Q4-52 81-2" fill="none" stroke="#ffebaa" stroke-width="19" stroke-linecap="round"/><g fill="#2d9a71"><circle cx="-48" cy="-20" r="19"/><circle cx="65" cy="-20" r="16"/></g><g fill="#9be785"><circle cx="-53" cy="-26" r="15"/><circle cx="61" cy="-25" r="12"/></g><path d="M-5-39v41a17 17 0 0 0 34 0v-41" fill="none" stroke="#ec5367" stroke-width="11"/><path d="M-5-42v9m34-9v9" stroke="#fff7e6" stroke-width="11"/></g>
  <g transform="translate(339 190)"><ellipse cy="18" rx="81" ry="48" fill="#2d918a7a"/><ellipse rx="81" ry="45" fill="#f9c580"/><ellipse cy="-6" rx="70" ry="36" fill="#76c5a2"/><ellipse cy="-6" rx="39" ry="17" fill="#41bcbf"/><path d="M-16 6q12-22 30 0" fill="none" stroke="#fffacf" stroke-width="6"/><circle cx="-50" cy="-17" r="12" fill="#4baf80"/></g>
  <g transform="translate(495 89)"><ellipse cy="15" rx="76" ry="47" fill="#2d918a7a"/><ellipse rx="76" ry="42" fill="#e3a888"/><ellipse cy="-8" rx="68" ry="33" fill="#ab9add"/><g fill="#fff1e9"><circle cx="-36" cy="-13" r="13"/><circle cx="-24" cy="-22" r="18"/><circle cx="-8" cy="-11" r="14"/><circle cx="33" cy="-17" r="17"/><circle cx="48" cy="-12" r="11"/></g></g>
</svg>`

export const shell = `
<header class="masthead">
  <button class="brand" data-action="home" aria-label="Magnet Crowd 3D home"><img src="./magnet.svg" alt="" width="45" height="45"><span>MAGNET<strong>CROWD <b>3D</b></strong></span></button>
  <div class="mast-actions">
    <span class="coins" aria-label="Coins"><img class="wallet-token" src="./coin-token.svg" alt=""><b id="coins">0</b></span>
    <button class="icon-button levels-button" data-action="levels" aria-label="Levels">${icon('grid')}</button>
    <button class="icon-button" data-action="sound" aria-label="Sound" id="sound"></button>
    <button class="icon-button" data-action="pause" aria-label="Pause">${icon('pause')}</button>
  </div>
</header>
<main>
  <section class="arena" aria-labelledby="level-name">
    <div id="garden" class="garden" aria-hidden="true"></div>
    <div class="arena-head">
      <span class="level-tag" id="level-index"></span><h1 id="level-name"></h1>
      <div class="objective">
        <span class="goal-icon">${icon('crowd')}</span>
        <span id="objective-copy">Collected</span><strong id="count"></strong>
        <div id="progress" class="progress" role="progressbar" aria-label="Crowd collected"><span></span></div>
      </div>
    </div>
    <p id="lanes" class="visually-hidden"></p>
    <div id="fallback" class="fallback" hidden></div>
    <div id="chain" class="chain" aria-live="polite"></div>
  </section>
  <div class="dock" aria-label="Magnet controls">
    <div id="slots" class="slots" aria-label="Holding slots"></div>
    <div id="inventory" class="inventory" aria-label="Available magnets"></div>
    <div class="tools">
      <button class="tool" id="undo" data-action="undo" aria-label="Undo">${icon('undo')}<span>Undo</span></button>
      <div class="tray-footer"><span class="arena-status" id="arena-status" role="status"></span><span id="tray-count" aria-label="Incoming magnets"></span></div>
      <button class="tool" data-action="hint" aria-label="Hint">${icon('hint')}<span>Hint</span></button>
    </div>
  </div>
</main>
<div class="toast" id="toast" role="status" hidden></div>
<dialog id="sheet" aria-labelledby="sheet-title"></dialog>
`


