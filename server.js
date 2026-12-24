'use strict';
require('./lib/env')();
const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({server, verifyClient: info => localRequest(info.req)});
const DIR = __dirname;
const DATA_DIR = process.env.DATA_DIR || path.join(DIR, 'data');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const STATE_FILE = path.join(DATA_DIR, 'settings.json');
fs.mkdirSync(UPLOAD_DIR, {recursive: true});

function localRequest(req) {
    const host = req.headers.host;
    const origin = req.headers.origin;
    const allowed = new Set([`localhost:${Number(process.env.PORT) || 3030}`, `127.0.0.1:${Number(process.env.PORT) || 3030}`]);
    return allowed.has(host) && (!origin || origin === `http://${host}` || [...allowed].some(h => origin === `http://${h}`))
}

app.use((req, res, next) => {
    if (!localRequest(req) || (req.headers['sec-fetch-site'] === 'cross-site' && !(req.method === 'GET' && req.path === '/api/youtube/oauth/callback'))) return res.status(403).json({error: 'Origem local obrigatória'});
    res.set({
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
        'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://*.ggpht.com https://*.googleusercontent.com https://*.ytimg.com; connect-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self'"
    });
    next()
});

app.use(express.json({limit: '9mb'}));
app.use('/uploads', express.static(UPLOAD_DIR, {index: false, fallthrough: false, immutable: true, maxAge: '7d'}));
app.use(express.static(path.join(DIR, 'public')));
app.get('/docs/CONFIGURAR_YOUTUBE.md', (req, res) => res.type('text/plain').sendFile(path.join(DIR, 'docs', 'CONFIGURAR_YOUTUBE.md')));

const V3 = {
    chat: {
        show: false,
        max: 5,
        ttl: 10,
        width: 25,
        height: 30,
        font: 20,
        opacity: 80,
        color: '#0d1f32',
        text: '#ffffff',
        position: 'bottom-right',
        animate: true,
        lines: 2,
        avatar: false
    }, highlight: {show: true, position: 'bottom-left', duration: 0}, branding: {text: 'SouJava Brasília', logo: ''}
};
const DEFAULT = Object.freeze({
    ...V3,
    theme: {primary: '#e7ba31', secondary: '#0a1f35', background: '#0d1f32', opacity: 94, text: '#ffffff'},
    speaker: {
        name: 'Nome do palestrante',
        role: 'Software Engineer • SouJava Brasília',
        show: false,
        variant: 'simple',
        photo: '',
        useOwnColors: false,
        colors: {primary: '#e7ba31', secondary: '#0a1f35', background: '#0a1f35', opacity: 95, text: '#ffffff'}
    },
    qr: {
        url: 'https://soujava.org.br/brasilia',
        label: 'Participe da comunidade',
        show: false,
        position: 'bottom-right',
        variant: 'simple',
        art: '',
        useOwnColors: false,
        colors: {primary: '#e7ba31', secondary: '#0a1f35', background: '#ffffff', opacity: 100, text: '#0e2135'}
    },
    ticker: {
        text: 'SOUJAVA BRASÍLIA • ACOMPANHE @SOUJAVABRASILIA • PARTICIPE DOS PRÓXIMOS EVENTOS',
        position: 'top',
        mode: 'scroll',
        show: false,
        variant: 'simple',
        art: '',
        useOwnColors: false,
        colors: {primary: '#e7ba31', secondary: '#0a1f35', background: '#0d1f32', opacity: 94, text: '#ffffff'}
    }
});
const clone = obj => JSON.parse(JSON.stringify(obj));
const str = (value, max, fallback = '') => typeof value === 'string' ? value.slice(0, max) : fallback;
const choice = (v, list, fallback) => list.includes(v) ? v : fallback;
const hex = (v, fallback) => typeof v === 'string' && /^#[\da-f]{6}$/i.test(v) ? v.toLowerCase() : fallback;
const num = (v, fb, min = 0, max = 100) => Number.isFinite(Number(v)) ? Math.max(min, Math.min(max, Math.round(Number(v)))) : fb;
const bool = v => v === true;
const asset = v => typeof v === 'string' && /^\/uploads\/[a-f0-9-]{36}\.(png|jpg|webp)$/.test(v) ? v : '';
const positions = ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'];

function validColors(src, def) {
    src = src && typeof src === 'object' ? src : {};
    return {
        primary: hex(src.primary, def.primary),
        secondary: hex(src.secondary, def.secondary),
        background: hex(src.background, def.background),
        opacity: num(src.opacity, def.opacity),
        text: hex(src.text, def.text)
    }
}

function validState(input) {
    const d = DEFAULT;
    const s = input && typeof input === 'object' ? input : {};
    const speaker = s.speaker || {}, qr = s.qr || {}, ticker = s.ticker || {};
    const t = s.theme || {}, c = s.chat || {}, h = s.highlight || {}, b = s.branding || {};
    return {
        chat: {
            show: bool(c.show),
            max: num(c.max, 5, 1, 5),
            ttl: num(c.ttl, 10, 1, 60),
            width: num(c.width, 25, 15, 25),
            height: num(c.height, 30, 10, 30),
            font: num(c.font, 20, 14, 28),
            opacity: num(c.opacity, 80),
            color: hex(c.color, '#0d1f32'),
            text: hex(c.text, '#ffffff'),
            position: choice(c.position, positions, 'bottom-right'),
            animate: c.animate !== false,
            lines: num(c.lines, 2, 1, 3),
            avatar: bool(c.avatar)
        },
        highlight: {
            show: h.show !== false,
            position: choice(h.position, positions, 'bottom-left'),
            duration: num(h.duration, 0, 0, 30)
        }, branding: {text: str(b.text, 60, 'SouJava Brasília'), logo: asset(b.logo)},
        theme: {
            primary: hex(t.primary, d.theme.primary),
            secondary: hex(t.secondary, d.theme.secondary),
            background: hex(t.background, d.theme.background),
            opacity: num(t.opacity, d.theme.opacity),
            text: hex(t.text, d.theme.text)
        },
        speaker: {
            handle: str(speaker.handle, 80),
            name: str(speaker.name, 90, d.speaker.name),
            role: str(speaker.role, 160, d.speaker.role),
            show: bool(speaker.show),
            design: choice(speaker.design, ['reference','legacy'], 'reference'),
            variant: choice(speaker.variant, ['simple', 'illustrated', 'decorated'], 'simple'),
            photo: asset(speaker.photo),
            useOwnColors: bool(speaker.useOwnColors),
            colors: validColors(speaker.colors, d.speaker.colors)
        },
        qr: {
            design: choice(qr.design, ['reference','legacy'], 'reference'),
            moduleColors: {red: hex(qr.moduleColors?.red, '#b90012'), gold: hex(qr.moduleColors?.gold, '#bd8700'), black: hex(qr.moduleColors?.black, '#161616')},
            palette: choice(qr.palette, ['classic', 'wine'], 'classic'),
            url: (() => {
                try {
                    const u = new URL(qr.url);
                    return ['http:', 'https:'].includes(u.protocol) ? str(qr.url, 2000) : d.qr.url
                } catch {
                    return d.qr.url
                }
            })(),
            label: str(qr.label, 110, d.qr.label),
            show: bool(qr.show),
            position: choice(qr.position, positions, 'bottom-right'),
            variant: choice(qr.variant, ['simple', 'illustrated', 'styled'], 'simple'),
            art: asset(qr.art),
            useOwnColors: bool(qr.useOwnColors),
            colors: validColors(qr.colors, d.qr.colors)
        },
        ticker: {
            text: str(ticker.text, 700, d.ticker.text),
            position: choice(ticker.position, ['top', 'bottom', ...positions], 'top'),
            mode: choice(ticker.mode, ['scroll', 'static'], 'scroll'),
            show: bool(ticker.show),
            design: choice(ticker.design, ['reference','legacy'], 'reference'),
            variant: choice(ticker.variant, ['simple', 'illustrated'], 'simple'),
            art: asset(ticker.art),
            useOwnColors: bool(ticker.useOwnColors),
            colors: validColors(ticker.colors, d.ticker.colors)
        }
    };
}

function appearanceSnapshot(s) {
    return {
        chat: clone(s.chat),
        highlight: clone(s.highlight),
        branding: clone(s.branding),
        theme: clone(s.theme),
        speaker: {
            design: s.speaker.design || 'reference',
            variant: s.speaker.variant,
            photo: s.speaker.photo,
            useOwnColors: s.speaker.useOwnColors,
            colors: clone(s.speaker.colors)
        },
        qr: {
            moduleColors: clone(s.qr.moduleColors || {red:'#b90012',gold:'#bd8700',black:'#161616'}),
            palette: s.qr.palette || 'classic',
            design: s.qr.design || 'reference',
            variant: s.qr.variant,
            art: s.qr.art,
            position: s.qr.position,
            useOwnColors: s.qr.useOwnColors,
            colors: clone(s.qr.colors)
        },
        ticker: {
            design: s.ticker.design || 'reference',
            variant: s.ticker.variant,
            art: s.ticker.art,
            position: s.ticker.position,
            mode: s.ticker.mode,
            useOwnColors: s.ticker.useOwnColors,
            colors: clone(s.ticker.colors)
        }
    }
}

function applyAppearance(current, snapshot) {
    const d = clone(DEFAULT);
    const candidate = clone(current);
    candidate.theme = snapshot.theme || d.theme;
    for (const k of ['chat', 'highlight', 'branding']) candidate[k] = clone(snapshot[k] || d[k]);
    for (const k of ['speaker', 'qr', 'ticker']) {
        const source = snapshot[k] || d[k];
        for (const field of ['design', 'moduleColors', 'palette', 'variant', 'photo', 'art', 'position', 'mode', 'useOwnColors', 'colors']) if (Object.prototype.hasOwnProperty.call(source, field)) candidate[k][field] = source[field];
    }
    return validState(candidate);
}

let state = validState(DEFAULT), presets = [];
try {
    const saved = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    if (saved.version !== 3 && !fs.existsSync(STATE_FILE + '.v2.bak')) fs.copyFileSync(STATE_FILE, STATE_FILE + '.v2.bak');
    state = validState(saved.state);
    presets = Array.isArray(saved.presets) ? saved.presets.filter(p => p && typeof p.id === 'string' && typeof p.name === 'string' && p.appearance && typeof p.appearance === 'object').slice(0, 30) : [];
} catch (err) {
    if (err.code !== 'ENOENT') console.warn('Não foi possível carregar configurações:', err.message)
}

function persist() {
    const tmp = STATE_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify({version: 3, state, presets}, null, 2), 'utf8');
    fs.renameSync(tmp, STATE_FILE)
}

function broadcast() {
    const data = JSON.stringify({type: 'state', state});
    for (const ws of wss.clients) if (ws.readyState === WebSocket.OPEN) ws.send(data)
}

const {Chat} = require('./lib/chat');
const chat = new Chat(data => {
    for (const ws of wss.clients) if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({type: 'chat', ...data}))
});
wss.on('connection', ws => {
    ws.send(JSON.stringify({type: 'state', state}));
    ws.send(JSON.stringify({type: 'chat', ...chat.snapshot()}))
});
app.get('/api/chat', (req, res) => res.json(chat.snapshot()));
app.post('/api/chat/demo', (req, res) => {
    chat.demo(str(req.body.text, 3000), str(req.body.author, 100, 'SouJava Demo'));
    res.json({ok: true})
});
app.post('/api/chat/highlight', (req, res) => {
    chat.feature(str(req.body.id, 200) || null, state.highlight.duration);
    res.json({ok: true})
});
require('./lib/oauth')(app, chat, Number(process.env.PORT) || 3030);
app.get('/api/bootstrap', (req, res) => res.json({state, presets: presets.map(({id, name}) => ({id, name}))}));
app.get('/api/state', (req, res) => res.json(state));
app.post('/api/state', (req, res) => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) return res.status(400).json({error: 'Estado inválido'});
    state = validState(req.body);
    persist();
    broadcast();
    res.json({ok: true, state})
});
app.post('/api/presets', (req, res) => {
    const name = str(req.body?.name?.trim(), 60);
    if (!name) return res.status(400).json({error: 'Informe um nome para o perfil'});
    if (presets.length >= 30) return res.status(400).json({error: 'Limite de 30 perfis'});
    const preset = {id: crypto.randomUUID(), name, appearance: appearanceSnapshot(state)};
    presets.push(preset);
    persist();
    res.status(201).json({preset: {id: preset.id, name: preset.name}})
});
app.delete('/api/presets/:id', (req, res) => {
    const before = presets.length;
    presets = presets.filter(p => p.id !== req.params.id);
    if (before === presets.length) return res.status(404).json({error: 'Perfil não encontrado'});
    persist();
    res.json({ok: true})
});
app.post('/api/presets/:id/apply', (req, res) => {
    const preset = req.params.id === 'default' ? {appearance: appearanceSnapshot(DEFAULT)} : presets.find(p => p.id === req.params.id);
    if (!preset) return res.status(404).json({error: 'Perfil não encontrado'});
    state = applyAppearance(state, preset.appearance);
    persist();
    broadcast();
    res.json({ok: true, state})
});
app.post('/api/upload', (req, res) => {
    try {
        const file = str(req.body?.data, 8500000);
        const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(file);
        if (!match) return res.status(400).json({error: 'Envie PNG, JPG ou WEBP'});
        const binary = Buffer.from(match[2], 'base64');
        if (binary.length < 12 || binary.length > 5 * 1024 * 1024) return res.status(413).json({error: 'Imagem deve ter até 5 MB'});
        const png = binary.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
        const jpg = binary[0] === 255 && binary[1] === 216 && binary[2] === 255;
        const webp = binary.toString('ascii', 0, 4) === 'RIFF' && binary.toString('ascii', 8, 12) === 'WEBP';
        if (!(match[1] === 'png' && png || match[1] === 'jpeg' && jpg || match[1] === 'webp' && webp)) return res.status(400).json({error: 'Conteúdo de imagem inválido'});
        const ext = png ? 'png' : jpg ? 'jpg' : 'webp';
        const filename = crypto.randomUUID() + '.' + ext;
        fs.writeFileSync(path.join(UPLOAD_DIR, filename), binary, {flag: 'wx'});
        res.status(201).json({path: '/uploads/' + filename});
    } catch (e) {
        console.error('Upload:', e);
        res.status(500).json({error: 'Erro ao enviar imagem'})
    }
});
app.get('/api/qr', async (req, res) => {
    try {
        const url = str(req.query.url, 2000);
        const parsed = new URL(url);
        if (!['http:', 'https:'].includes(parsed.protocol)) return res.sendStatus(400);
        const svg = req.query.style === 'styled' ? await require('./lib/qr').styledQR(url, {
            logo: state.qr.art,
            palette: state.qr.palette,
            design: state.qr.design,
            moduleColors: state.qr.moduleColors,
            uploadDir: UPLOAD_DIR
        }) : await QRCode.toString(url, {
            type: 'svg',
            margin: 3,
            width: 320,
            errorCorrectionLevel: 'H',
            color: {dark: '#111827', light: '#ffffffff'}
        });
        res.set('Cache-Control', 'no-store');
        res.type('image/svg+xml').send(svg)
    } catch (e) {
        res.sendStatus(400)
    }
});
app.use((err, req, res, next) => {
    res.status(err.status || 500).json({error: 'Requisição inválida'})
});
app.use('/api', (req, res) => res.status(404).json({error: 'Rota não encontrada'}));
const port = Number(process.env.PORT) || 3030;
server.listen(port, '127.0.0.1', () => console.log(`Painel: http://localhost:${port} | OBS: http://localhost:${port}/overlay.html`));
