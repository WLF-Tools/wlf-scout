let players = new Map();   // id -> tam oyuncu nesnesi
let clubs = new Map();     // id -> {name, leagueId, country}

function isClub(n) {
  return typeof n.id === 'string' && n.id.startsWith('c_') && typeof n.name === 'string' && 'leagueId' in n;
}
function isPlayer(n) {
  return typeof n.name === 'string' && typeof n.rating === 'number' && typeof n.potential === 'number' &&
         (typeof n.position === 'string' || typeof n.role === 'string');
}

function walk(root) {
  const found = new Map();
  const stack = [[root, null, false]];
  while (stack.length) {
    const [node, club, acad] = stack.pop();
    if (Array.isArray(node)) {
      for (let i = node.length - 1; i >= 0; i--) {
        const v = node[i];
        if (v && typeof v === 'object') stack.push([v, club, acad]);
      }
      continue;
    }
    let c = club;
    if (isClub(node)) { c = node.id; clubs.set(node.id, { name: node.name, shortName: node.shortName, leagueId: node.leagueId, country: node.country }); }
    if (isPlayer(node)) {
      const key = node.id != null ? String(node.id) : node.name + '|' + node.birthDate;
      const prev = found.get(key);
      if (!prev || (!prev.club && c)) found.set(key, { p: node, club: c, acad });
      continue;
    }
    for (const k in node) {
      const v = node[k];
      if (v && typeof v === 'object') stack.push([v, c, acad || k === 'academy']);
    }
  }
  return found;
}

function num(v) { return typeof v === 'number' ? v : null; }

function ageOf(p, today) {
  if (typeof p.age === 'number') return p.age;
  if (typeof p.birthDate === 'string' && today) {
    const b = new Date(p.birthDate), t = new Date(today);
    let a = t.getFullYear() - b.getFullYear();
    if (t.getMonth() < b.getMonth() || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) a--;
    return a;
  }
  return null;
}

// Oyunun pazarlik kodundaki istenen bonservis: satisa istekli kulup degerin 0.95 katini,
// gelecek vaat eden genc listelenmis oyuncu icin 1.08 katini ister; pazarlikta +-%5 oynar.
function askingFee(p) {
  if (typeof p.value !== 'number') return null;
  const pot = p.potential ?? p.rating, kind = p.story && p.story.kind;
  const young = p.age <= 23 && pot >= p.rating + 6 && (p.contractYears ?? 2) >= 2 && kind !== 'dispute';
  const story = kind === 'dispute' ? 0.8 : kind === 'loanLove' ? 0.85 : 1;
  return Math.round(p.value * (young ? 1.08 : 0.95) * story);
}

function clubIdOf(p, ctx) {
  for (const k of ['clubId', 'teamId', 'club', 'team']) if (typeof p[k] === 'string' && p[k].startsWith('c_')) return p[k];
  return ctx;
}

onmessage = async (e) => {
  const msg = e.data;
  if (msg.type === 'load') {
    try {
      const t0 = performance.now();
      const buf = msg.buf;
      const u8 = new Uint8Array(buf);
      let text;
      const fmt = msg.format === 'deflate-raw' ? 'deflate-raw' : (u8[0] === 0x1f && u8[1] === 0x8b) ? 'gzip' : null;
      if (fmt) {
        text = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream(fmt))).text();
      } else {
        text = new TextDecoder().decode(u8);
      }
      const json = JSON.parse(text);
      text = null;
      const career = json.career || json;
      const today = career.calendarDate || null;
      // Kovulunca userTeamId bosaliyor ama manager.tenure eski takimi tutmaya devam ediyor.
      const mgr = career.manager || {};
      let myTeam = null;
      if (typeof career.userTeamId === 'string') myTeam = career.userTeamId || null;
      else if (!mgr.sacked && !mgr.outOfWorkSince) myTeam = (mgr.tenure && mgr.tenure.teamId) || null;
      clubs = new Map();
      const found = walk(json);
      players = new Map();
      const rows = [];
      for (const [id, { p, club, acad }] of found) {
        players.set(id, p);
        const cid = clubIdOf(p, club);
        const c = cid ? clubs.get(cid) : null;
        rows.push({
          id, name: p.name, age: ageOf(p, today), pos: p.position || '', role: p.role || p.position || '',
          club: c ? c.name : (acad ? 'Akademi' : ''), clubId: cid || '', nat: p.nationality || p.country || '',
          rating: num(p.rating), potential: num(p.potential), wage: num(p.wage), value: num(p.value ?? p.marketValue),
          foot: p.foot || '', weakFoot: num(p.weakFoot), height: num(p.heightCm), reach: num(p.reach),
          clubShort: c ? (c.shortName || '') : '', acad: !!acad, free: !cid && !acad, mine: !!(myTeam && cid === myTeam),
          listed: p.isTransferListed === true, loanListed: p.isLoanListed === true && p.isTransferListed !== true,
          asking: p.isTransferListed === true ? askingFee(p) : null,
          clause: p.releaseClause && typeof p.releaseClause.fee === 'number' ? p.releaseClause.fee : null
        });
      }
      postMessage({
        type: 'loaded', rows, today, myTeam,
        myTeamName: myTeam && clubs.get(myTeam) ? clubs.get(myTeam).name : null,
        manager: mgr.name, unemployed: !!mgr.name && !myTeam, game: json.game, ms: Math.round(performance.now() - t0)
      });
    } catch (err) {
      postMessage({ type: 'error', message: String(err && err.message || err) });
    }
  } else if (msg.type === 'detail') {
    postMessage({ type: 'detail', id: msg.id, player: players.get(msg.id) || null });
  }
};
