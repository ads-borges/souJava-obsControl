'use strict';
const crypto = require('crypto');

function videoId(input) {
    if (/^[\w-]{11}$/.test(input || '')) return input;
    try {
        const u = new URL(input);
        if (!['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'].includes(u.hostname)) throw Error();
        const id = u.hostname === 'youtu.be' ? u.pathname.slice(1) : u.searchParams.get('v') || u.pathname.split('/')[2];
        if (/^[\w-]{11}$/.test(id)) return id
    } catch {
    }
    throw Error('URL ou ID do vídeo inválido')
}

function classify(e) {
    const r = e.reason || '';
    if (/quota|dailyLimit/i.test(r)) return 'quota';
    if (/Ended/.test(r)) return 'live encerrada';
    if (/Disabled|NotFound/.test(r) || e.status === 404) return 'sem chat';
    if (e.status === 401 || e.status === 403) return 'erro de permissão';
    return 'reconectando'
}

function avatar(url) {
    try {
        const u = new URL(url);
        return u.protocol === 'https:' && (/(^|\.)ggpht\.com$|(^|\.)googleusercontent\.com$|(^|\.)ytimg\.com$/).test(u.hostname) ? u.href : ''
    } catch {
        return ''
    }
}

class Chat {
    constructor(emit, {fetcher = fetch, schedule = setTimeout, cancel = clearTimeout, now = Date.now} = {}) {
        Object.assign(this, {emit, fetcher, schedule, cancel, now});
        this.messages = [];
        this.seen = new Set();
        this.status = 'desconectado';
        this.highlight = null;
        this.generation = 0;
        this.mode = '';
    }

    snapshot() {
        return {status: this.status, mode: this.mode, messages: this.messages, highlight: this.highlight}
    }

    send() {
        this.emit(this.snapshot())
    }

    disconnect() {
        this.generation++;
        this.cancel(this.timer);
        this.cancel(this.highlightTimer);
        this.controller?.abort();
        this.messages = [];
        this.seen.clear();
        this.highlight = null;
        this.key = '';
        this.token = '';
        this.status = 'desconectado';
        this.mode = '';
        this.send()
    }

    async api(resource, params) {
        const u = new URL('https://www.googleapis.com/youtube/v3/' + resource);
        for (const [k, v] of Object.entries(params)) if (v) u.searchParams.set(k, v);
        if (this.key) u.searchParams.set('key', this.key);
        const r = await this.fetcher(u, {
            headers: this.token ? {Authorization: 'Bearer ' + this.token} : {},
            signal: AbortSignal.any([this.controller.signal, AbortSignal.timeout(20000)])
        });
        const data = await r.json();
        if (!r.ok) {
            const e = Error('Falha na API YouTube');
            e.status = r.status;
            e.reason = data.error?.errors?.[0]?.reason;
            throw e
        }
        return data
    }

    async connect({video, key, token}) {
        const id = videoId(video);
        this.disconnect();
        const gen = this.generation;
        this.controller = new AbortController();
        this.mode = 'youtube';
        this.key = token ? '' : (process.env.YOUTUBE_API_KEY?.trim() || key || '');
        this.token = token || '';
        if (!this.key && !this.token) throw Error('Informe uma API Key ou conecte com OAuth');
        this.status = 'conectando';
        this.send();
        try {
            const d = await this.api('videos', {part: 'liveStreamingDetails', id});
            if (gen !== this.generation) return;
            this.chatId = d.items?.[0]?.liveStreamingDetails?.activeLiveChatId;
            if (!this.chatId) {
                this.status = 'sem chat';
                this.send();
                return
            }
            this.page = '';
            this.retries = 0;
            await this.poll(gen)
        } catch (e) {
            if (gen !== this.generation) return;
            this.status = classify(e);
            this.send();
            if (this.status === 'reconectando') this.status = 'erro';
            throw Error('Não foi possível abrir o chat: ' + this.status)
        }
    }

    ingest(items) {
        for (const m of items || []) {
            const s = m.snippet || {};
            if (s.type === 'messageDeletedEvent') {
                this.remove(s.messageDeletedDetails?.deletedMessageId);
                continue
            }
            if (s.type === 'userBannedEvent') {
                for (const old of [...this.messages]) if (old.channelId === s.userBannedDetails?.bannedUserDetails?.channelId) this.remove(old.id);
                continue
            }
            if (s.type !== 'textMessageEvent' || !m.id || this.seen.has(m.id)) continue;
            this.seen.add(m.id);
            if (this.seen.size > 5000) this.seen.delete(this.seen.values().next().value);
            this.messages.push({
                id: String(m.id).slice(0, 200),
                author: String(m.authorDetails?.displayName || 'Participante').slice(0, 100),
                text: String(s.textMessageDetails?.messageText || s.displayMessage || '').slice(0, 3000),
                avatar: avatar(m.authorDetails?.profileImageUrl),
                channelId: m.authorDetails?.channelId || '',
                time: s.publishedAt || new Date(this.now()).toISOString(),
                receivedAt: this.now(),
                demo: this.mode === 'demo'
            });
            this.messages = this.messages.slice(-100)
        }
        this.send()
    }

    remove(id) {
        this.messages = this.messages.filter(m => m.id !== id);
        if (this.highlight?.id === id) this.feature(null);
        this.send()
    }

    async poll(gen) {
        try {
            const d = await this.api('liveChat/messages', {
                part: 'snippet,authorDetails',
                liveChatId: this.chatId,
                pageToken: this.page,
                maxResults: 200
            });
            if (gen !== this.generation) return;
            this.page = d.nextPageToken;
            this.ingest(d.items);
            this.retries = 0;
            this.interval = Math.max(1000, Number(d.pollingIntervalMillis) || 5000);
            this.status = d.offlineAt ? 'live encerrada' : 'ao vivo';
            this.send();
            if (!d.offlineAt) this.timer = this.schedule(() => this.poll(gen), this.interval)
        } catch (e) {
            if (gen !== this.generation) return;
            this.status = classify(e);
            this.send();
            if (this.status === 'reconectando') this.timer = this.schedule(() => this.poll(gen), Math.max(this.interval || 5000, Math.min(60000, 2000 * 2 ** this.retries++)))
        }
    }

    demo(text, author = 'SouJava Demo') {
        if (this.mode !== 'demo') {
            this.disconnect();
            this.mode = 'demo';
            this.status = 'Demo offline'
        }
        this.ingest([{
            id: crypto.randomUUID(),
            snippet: {type: 'textMessageEvent', displayMessage: text || 'Olá, comunidade! Vamos aprender Java juntos.'},
            authorDetails: {displayName: author}
        }])
    }

    feature(id, seconds = 0) {
        this.cancel(this.highlightTimer);
        this.highlight = id ? this.messages.find(m => m.id === id) || null : null;
        this.send();
        if (this.highlight && seconds > 0) this.highlightTimer = this.schedule(() => this.feature(null), Math.min(30, Math.max(1, seconds)) * 1000)
    }
}

module.exports = {Chat, videoId, classify, avatar};
