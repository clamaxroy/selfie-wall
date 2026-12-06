// ================================================
//  SELFIE WALL — TEMI E COLORI
//  c1/c2 = colori principali (strisce o sfumatura)
//  acc   = colore accento (linee, badge, sticker testo)
//  band  = fascia in basso della cornice
//  txt   = colore del nome nella fascia
//  pattern: 'stripes' | 'plain' | 'gradient'
// ================================================
var SW_THEMES = {
  nerazzurro:  { nome: 'Nerazzurro',  c1: '#0A5BA8', c2: '#050505', acc: '#C9A227', band: '#050505', txt: '#FFFFFF', pattern: 'stripes',
                 emoji: ['⚽', '💙', '🖤', '🏆', '⭐'], testi: ['CAMPIONE!'] },
  oro:         { nome: 'Oro Party',   c1: '#2A2418', c2: '#000000', acc: '#D4AF37', band: '#0B0B0B', txt: '#F3E3A8', pattern: 'plain',
                 emoji: ['🥂', '✨', '👑', '🍾', '💛'], testi: ['CHEERS!'] },
  rossonero:   { nome: 'Rossonero',   c1: '#C8101E', c2: '#0A0A0A', acc: '#FFFFFF', band: '#0A0A0A', txt: '#FFFFFF', pattern: 'stripes',
                 emoji: ['⚽', '❤️', '🖤', '🏆', '🔥'], testi: ['CAMPIONE!'] },
  bianconero:  { nome: 'Bianconero',  c1: '#F4F4F4', c2: '#0A0A0A', acc: '#C9C9C9', band: '#0A0A0A', txt: '#FFFFFF', pattern: 'stripes',
                 emoji: ['⚽', '🤍', '🖤', '🏆', '⭐'], testi: ['CAMPIONE!'] },
  giallorosso: { nome: 'Giallorosso', c1: '#8E1F2F', c2: '#F0BC42', acc: '#F0BC42', band: '#6E1222', txt: '#FFFFFF', pattern: 'stripes',
                 emoji: ['⚽', '❤️', '💛', '🏆', '🐺'], testi: ['CAMPIONE!'] },
  azzurro:     { nome: 'Azzurro',     c1: '#2E9BE6', c2: '#0D3B7A', acc: '#FFFFFF', band: '#0D3B7A', txt: '#FFFFFF', pattern: 'plain',
                 emoji: ['⚽', '💙', '🌊', '🏆', '⭐'], testi: ['CAMPIONE!'] },
  neon:        { nome: 'Neon Party',  c1: '#FF2D95', c2: '#6A1BFF', acc: '#00E5FF', band: '#1A0533', txt: '#FFFFFF', pattern: 'gradient',
                 emoji: ['🪩', '💜', '🕺', '💃', '⚡'], testi: ['PARTY!'] }
};
var SW_ORDER = ['nerazzurro', 'oro', 'rossonero', 'bianconero', 'giallorosso', 'azzurro', 'neon'];
