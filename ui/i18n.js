'use strict';
// Arayuz metinleri. Dil once kullanicinin sectigi, yoksa sistemin dili; Turkce disindaki her dil icin Ingilizce.

const STRINGS = {
  tr: {
    locale: 'tr-TR',
    'splash.searching': 'Kariyer kaydı aranıyor…',
    'splash.notFound': 'Kariyer kaydı bulunamadı. Oyunda bir kariyer başlatıp kaydedin.',
    'splash.reading': 'Kariyer kaydı okunuyor… ({mb} MB)',
    'splash.analysing': 'Oyuncular analiz ediliyor…',
    'splash.failed': 'Kayıt okunamadı, tekrar deneniyor… ({msg})',
    'nav.all': 'Keşfet', 'nav.wonder': "Wonderkid'ler", 'nav.mine': 'Takımım', 'nav.acad': 'Akademiler', 'nav.free': 'Kulüpsüzler',
    'nav.listed': 'Satılık', 'nav.loan': 'Kiralık', 'nav.stars': 'Takip Listem', 'nav.changed': 'Gelişenler',
    'sub.all': 'Dünyadaki tüm oyuncular',
    'sub.wonder': '21 yaş ve altı, potansiyeli 75 ve üzeri',
    'sub.mine': 'Kendi kadronuz ve akademiniz',
    'sub.acad': 'Tüm kulüplerin altyapı oyuncuları',
    'sub.free': 'Bonservissiz alınabilecek, kulübü olmayan oyuncular',
    'sub.listed': 'Kulübünün transfer listesine koyduğu oyuncular. İstenen bonservis tahminidir.',
    'sub.loan': 'Kulübünün kiralık listesine koyduğu oyuncular',
    'sub.stars': 'Yer imlerine eklediğiniz oyuncular',
    'sub.changed': 'Son kayıttan bu yana gücü veya potansiyeli değişenler',
    'status.connecting': 'Bağlanıyor…', 'status.live': 'Canlı', 'status.reading': 'Kayıt okunuyor…',
    'status.retry': 'Okunamadı, tekrar denenecek', 'status.notFound': 'Kayıt bulunamadı', 'status.offline': 'Bağlantı yok',
    'refresh': 'Yenile', 'refresh.title': 'Kaydı yeniden oku',
    'meta.manager': 'Menajer', 'meta.team': 'Takım', 'meta.date': 'Oyun tarihi', 'meta.saved': 'Kayıt saati', 'meta.read': 'Okundu',
    'search': 'Oyuncu, kulüp ara…',
    'pos.all': 'Tümü', 'pos.GK': 'Kaleci', 'pos.DF': 'Defans', 'pos.MF': 'Orta Saha', 'pos.FW': 'Forvet',
    'filters': 'Filtreler', 'f.age': 'Yaş', 'f.rating': 'Min güç', 'f.potential': 'Min potansiyel', 'f.wage': 'Max maaş (€/hf)',
    'f.role': 'Mevki rolü', 'f.nat': 'Uyruk', 'f.any': 'Hepsi', 'f.reset': 'Sıfırla',
    'col.name': 'Oyuncu', 'col.age': 'Yaş', 'col.role': 'Mevki', 'col.nat': 'Uyruk', 'col.rating': 'Güç', 'col.potential': 'Potansiyel',
    'col.gap': 'Gelişim', 'col.asking': 'İstenen', 'col.value': 'Değer', 'col.wage': 'Maaş/hf',
    'stat.players': 'Oyuncu', 'stat.avgRating': 'Ort. güç', 'stat.avgPotential': 'Ort. potansiyel', 'stat.u21': '21 yaş altı',
    'count': '{n} oyuncu',
    'tag.acad': 'AKADEMİ', 'tag.sale': 'SATILIK', 'tag.loan': 'KİRALIK',
    'club.none': 'Kulüpsüz', 'club.academy': 'Akademi',
    'star.title': 'Takip listesine ekle', 'star.added': 'Takip listesine eklendi', 'star.removed': 'Takip listesinden çıkarıldı',
    'empty.stars': 'Takip listeniz boş. Bir oyuncunun yanındaki ★ işaretine tıklayarak ekleyin.',
    'empty.mineNoClub': 'Şu an bir kulübün yok. Bir takımla anlaşınca kadron burada görünecek.',
    'empty.free': 'Şu an kulüpsüz oyuncu yok.',
    'empty.listed': 'Şu an transfer listesinde oyuncu yok.',
    'empty.loan': 'Şu an kiralık listesinde oyuncu yok. Bir kulüp oyuncusunu kiralığa çıkarınca burada görünecek.',
    'empty.changed': 'Henüz değişen oyuncu yok. Oyunda ilerleyip kaydettikçe burada görünecek.',
    'empty.filter': 'Filtrelere uyan oyuncu bulunamadı.',
    'toast.same': 'Kayıt yeniden okundu, değişiklik yok',
    'toast.new': 'Yeni kayıt yüklendi · {n} oyuncu değişti',
    'd.rating': 'Güç', 'd.potential': 'Potansiyel', 'd.gap': 'Gelişim', 'd.profile': 'Profil', 'd.info': 'Bilgiler', 'd.other': 'Diğer',
    'd.age': 'Yaş', 'd.height': 'Boy', 'd.foot': 'Ayak', 'd.left': 'Sol', 'd.right': 'Sağ', 'd.weakFoot': 'Zayıf ayak',
    'd.value': 'Değer', 'd.asking': 'İstenen bonservis', 'd.askingNote': 'tahmini, pazarlıkta ±%5', 'd.clause': 'Serbest kalma bedeli',
    'd.contract': 'Sözleşme bitişi', 'd.wage': 'Maaş', 'd.perWeek': '/hf', 'd.yearly': 'yıllık {v}', 'd.reach': 'Potansiyele ulaşma',
    'd.noAttrs': 'Bu oyuncu için ayrıntılı yetenek verisi yok.', 'd.raw': 'Tüm kayıt bilgileri',
    'g.physical': 'Fiziksel', 'g.technical': 'Teknik', 'g.mental': 'Zihinsel', 'g.gk': 'Kaleci',
    'r.pace': 'Hız', 'r.physical': 'Fizik', 'r.passing': 'Pas', 'r.technique': 'Teknik', 'r.attack': 'Hücum', 'r.defence': 'Savunma',
    'r.reflexes': 'Refleks', 'r.handling': 'Top Tutma', 'r.positioning': 'Pozisyon', 'r.kicking': 'Degaj', 'r.mind': 'Zihin',
    thousand: 'B',
    attrs: {
      pace: 'Hız', accel: 'Hızlanma', stamina: 'Dayanıklılık', strength: 'Güç', aerial: 'Hava Topu', agility: 'Çeviklik', jumping: 'Zıplama',
      passing: 'Pas', crossing: 'Orta', dribbling: 'Dripling', technique: 'Teknik', firstTouch: 'İlk Kontrol', finishing: 'Bitiricilik',
      longShots: 'Uzaktan Şut', heading: 'Kafa', tackling: 'Top Kapma', marking: 'Markaj', freeKick: 'Serbest Vuruş', penalty: 'Penaltı',
      vision: 'Vizyon', offBall: 'Topsuz Oyun', composure: 'Soğukkanlılık', aggression: 'Agresiflik', decisions: 'Karar Verme',
      positioning: 'Pozisyon Alma', workRate: 'Çalışkanlık', reflexes: 'Refleks', handling: 'Top Tutma', gkPositioning: 'Kaleci Pozisyonu', kicking: 'Degaj',
    },
    // Oyunun rol kodlari FM'deki Turkce kisaltmalarla.
    roles: {
      GK: 'KL', DC: 'STP', CB: 'STP', DR: 'SĞB', DL: 'SLB', WBR: 'SĞKB', WBL: 'SLKB', DM: 'MDO',
      MC: 'MO', CM: 'MO', MR: 'SĞO', RM: 'SĞO', ML: 'SLO', LM: 'SLO', AMC: 'MOO', AM: 'MOO',
      AMR: 'SĞK', RW: 'SĞK', AML: 'SLK', LW: 'SLK', ST: 'SNT',
    },
    roleOrder: ['KL', 'STP', 'SĞB', 'SLB', 'SĞKB', 'SLKB', 'MDO', 'MO', 'SĞO', 'SLO', 'MOO', 'SĞK', 'SLK', 'SNT'],
  },
  en: {
    locale: 'en-GB',
    'splash.searching': 'Looking for your career save…',
    'splash.notFound': 'No career save found. Start a career in the game and save it.',
    'splash.reading': 'Reading career save… ({mb} MB)',
    'splash.analysing': 'Analysing players…',
    'splash.failed': 'Could not read the save, retrying… ({msg})',
    'nav.all': 'Explore', 'nav.wonder': 'Wonderkids', 'nav.mine': 'My Team', 'nav.acad': 'Academies', 'nav.free': 'Free Agents',
    'nav.listed': 'For Sale', 'nav.loan': 'For Loan', 'nav.stars': 'Shortlist', 'nav.changed': 'Improvers',
    'sub.all': 'Every player in the world',
    'sub.wonder': 'Aged 21 or under with potential of 75 or more',
    'sub.mine': 'Your squad and academy',
    'sub.acad': 'Academy players at every club',
    'sub.free': 'Players without a club, available on a free transfer',
    'sub.listed': 'Players their club has transfer listed. The asking fee is an estimate.',
    'sub.loan': 'Players their club has loan listed',
    'sub.stars': 'Players you have bookmarked',
    'sub.changed': 'Players whose rating or potential changed since the last save',
    'status.connecting': 'Connecting…', 'status.live': 'Live', 'status.reading': 'Reading save…',
    'status.retry': 'Could not read, will retry', 'status.notFound': 'No save found', 'status.offline': 'No connection',
    'refresh': 'Refresh', 'refresh.title': 'Read the save again',
    'meta.manager': 'Manager', 'meta.team': 'Team', 'meta.date': 'Game date', 'meta.saved': 'Saved at', 'meta.read': 'Read at',
    'search': 'Search players, clubs…',
    'pos.all': 'All', 'pos.GK': 'Goalkeepers', 'pos.DF': 'Defenders', 'pos.MF': 'Midfielders', 'pos.FW': 'Forwards',
    'filters': 'Filters', 'f.age': 'Age', 'f.rating': 'Min rating', 'f.potential': 'Min potential', 'f.wage': 'Max wage (€/wk)',
    'f.role': 'Position', 'f.nat': 'Nationality', 'f.any': 'Any', 'f.reset': 'Reset',
    'col.name': 'Player', 'col.age': 'Age', 'col.role': 'Pos', 'col.nat': 'Nat', 'col.rating': 'Rating', 'col.potential': 'Potential',
    'col.gap': 'Growth', 'col.asking': 'Asking', 'col.value': 'Value', 'col.wage': 'Wage/wk',
    'stat.players': 'Players', 'stat.avgRating': 'Avg rating', 'stat.avgPotential': 'Avg potential', 'stat.u21': 'Under 21',
    'count': '{n} players',
    'tag.acad': 'ACADEMY', 'tag.sale': 'FOR SALE', 'tag.loan': 'FOR LOAN',
    'club.none': 'No club', 'club.academy': 'Academy',
    'star.title': 'Add to shortlist', 'star.added': 'Added to shortlist', 'star.removed': 'Removed from shortlist',
    'empty.stars': 'Your shortlist is empty. Click the ★ next to a player to add them.',
    'empty.mineNoClub': 'You have no club right now. Your squad will show up here once you sign with a team.',
    'empty.free': 'There are no free agents right now.',
    'empty.listed': 'No players are transfer listed right now.',
    'empty.loan': 'No players are loan listed right now. They will show up here when a club loan lists a player.',
    'empty.changed': 'No changes yet. Players will show up here as you play on and save.',
    'empty.filter': 'No players match the filters.',
    'toast.same': 'Save read again, nothing changed',
    'toast.new': 'New save loaded · {n} players changed',
    'd.rating': 'Rating', 'd.potential': 'Potential', 'd.gap': 'Growth', 'd.profile': 'Profile', 'd.info': 'Details', 'd.other': 'Other',
    'd.age': 'Age', 'd.height': 'Height', 'd.foot': 'Foot', 'd.left': 'Left', 'd.right': 'Right', 'd.weakFoot': 'Weak foot',
    'd.value': 'Value', 'd.asking': 'Asking fee', 'd.askingNote': 'estimate, ±5% in negotiation', 'd.clause': 'Release clause',
    'd.contract': 'Contract ends', 'd.wage': 'Wage', 'd.perWeek': '/wk', 'd.yearly': '{v} a year', 'd.reach': 'Chance to reach potential',
    'd.noAttrs': 'No detailed attribute data for this player.', 'd.raw': 'All save fields',
    'g.physical': 'Physical', 'g.technical': 'Technical', 'g.mental': 'Mental', 'g.gk': 'Goalkeeping',
    'r.pace': 'Pace', 'r.physical': 'Physical', 'r.passing': 'Passing', 'r.technique': 'Technique', 'r.attack': 'Attack', 'r.defence': 'Defence',
    'r.reflexes': 'Reflexes', 'r.handling': 'Handling', 'r.positioning': 'Positioning', 'r.kicking': 'Kicking', 'r.mind': 'Mental',
    thousand: 'K',
    attrs: {
      pace: 'Pace', accel: 'Acceleration', stamina: 'Stamina', strength: 'Strength', aerial: 'Aerial', agility: 'Agility', jumping: 'Jumping',
      passing: 'Passing', crossing: 'Crossing', dribbling: 'Dribbling', technique: 'Technique', firstTouch: 'First Touch', finishing: 'Finishing',
      longShots: 'Long Shots', heading: 'Heading', tackling: 'Tackling', marking: 'Marking', freeKick: 'Free Kicks', penalty: 'Penalties',
      vision: 'Vision', offBall: 'Off the Ball', composure: 'Composure', aggression: 'Aggression', decisions: 'Decisions',
      positioning: 'Positioning', workRate: 'Work Rate', reflexes: 'Reflexes', handling: 'Handling', gkPositioning: 'GK Positioning', kicking: 'Kicking',
    },
    roles: {
      GK: 'GK', DC: 'CB', CB: 'CB', DR: 'RB', DL: 'LB', WBR: 'RWB', WBL: 'LWB', DM: 'DM',
      MC: 'CM', CM: 'CM', MR: 'RM', RM: 'RM', ML: 'LM', LM: 'LM', AMC: 'AM', AM: 'AM',
      AMR: 'RW', RW: 'RW', AML: 'LW', LW: 'LW', ST: 'ST',
    },
    roleOrder: ['GK', 'CB', 'RB', 'LB', 'RWB', 'LWB', 'DM', 'CM', 'RM', 'LM', 'AM', 'RW', 'LW', 'ST'],
  },
};

function pickLang() {
  const saved = localStorage.getItem('wlfLang');
  if (saved && STRINGS[saved]) return saved;
  const sys = (navigator.languages && navigator.languages[0]) || navigator.language || '';
  return sys.toLowerCase().startsWith('tr') ? 'tr' : 'en';
}

let LANG = pickLang();
function L() { return STRINGS[LANG]; }
function t(key, vars) {
  let s = STRINGS[LANG][key] ?? STRINGS.tr[key] ?? key;
  if (vars) for (const k in vars) s = s.replace('{' + k + '}', vars[k]);
  return s;
}

// index.html'deki data-i18n, data-i18n-ph (placeholder) ve data-i18n-title alanlari.
function translateStatic() {
  document.documentElement.lang = LANG;
  for (const el of document.querySelectorAll('[data-i18n]')) {
    const node = [...el.childNodes].reverse().find((n) => n.nodeType === 3 && n.textContent.trim());
    if (node) node.textContent = t(el.dataset.i18n); else el.append(t(el.dataset.i18n));
  }
  for (const el of document.querySelectorAll('[data-i18n-ph]')) el.placeholder = t(el.dataset.i18nPh);
  for (const el of document.querySelectorAll('[data-i18n-title]')) el.title = t(el.dataset.i18nTitle);
  for (const b of document.querySelectorAll('#langSeg button')) b.classList.toggle('on', b.dataset.lang === LANG);
}
