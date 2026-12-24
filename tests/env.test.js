'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const loadEnv = require('../lib/env');
const {Chat} = require('../lib/chat');
const oauth = require('../lib/oauth');

function restoreKey(t) {
    const before = process.env.YOUTUBE_API_KEY;
    t.after(() => { if (before === undefined) delete process.env.YOUTUBE_API_KEY; else process.env.YOUTUBE_API_KEY = before; });
    delete process.env.YOUTUBE_API_KEY;
}

test('.env: carga, ausência, vazio e precedência do ambiente sem logs de segredos', t => {
    restoreKey(t);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'soujava-env-'));
    t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
    const file = path.join(dir, '.env');
    loadEnv(file);
    assert.equal(process.env.YOUTUBE_API_KEY, undefined);
    fs.writeFileSync(file, 'YOUTUBE_API_KEY=\n');
    loadEnv(file);
    assert.equal(process.env.YOUTUBE_API_KEY, '');
    delete process.env.YOUTUBE_API_KEY;
    fs.writeFileSync(file, 'YOUTUBE_API_KEY="fake-file-key"\n');
    loadEnv(file);
    assert.equal(process.env.YOUTUBE_API_KEY, 'fake-file-key');
    process.env.YOUTUBE_API_KEY = 'fake-system-key';
    loadEnv(file);
    assert.equal(process.env.YOUTUBE_API_KEY, 'fake-system-key');
    const result = spawnSync(process.execPath, ['-e', 'require('+JSON.stringify(require.resolve('../lib/env'))+')('+JSON.stringify(file)+')'], {encoding: 'utf8'});
    assert.equal(result.status, 0);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, '');
});

test('.env da raiz é localizado mesmo iniciando de outro diretório', t => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'soujava-env-root-'));
    t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
    fs.mkdirSync(path.join(dir, 'lib'));
    fs.copyFileSync(require.resolve('../lib/env'), path.join(dir, 'lib/env.js'));
    fs.writeFileSync(path.join(dir, '.env'), 'YOUTUBE_API_KEY=fake-root-key\n');
    const env = {...process.env, NODE_PATH: path.dirname(path.dirname(require.resolve('dotenv/package.json')))};
    delete env.YOUTUBE_API_KEY;
    const result = spawnSync(process.execPath, ['-e', 'require('+JSON.stringify(path.join(dir, 'lib/env.js'))+')();require("node:assert/strict").equal(process.env.YOUTUBE_API_KEY,"fake-root-key")'], {cwd: os.tmpdir(), env, encoding: 'utf8'});
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, '');
});

test('conexão: chave do servidor automática, entrada manual e OAuth isolado', async t => {
    restoreKey(t);
    const frames = [], calls = [];
    const chat = new Chat(data => frames.push(data), {fetcher: async (url, options) => {
        calls.push({url: new URL(url), headers: options.headers});
        return {ok: true, json: async () => ({items: []})};
    }});
    process.env.YOUTUBE_API_KEY = 'fake-server-key';
    await chat.connect({video: 'abcdefghijk', key: 'fake-manual-key'});
    assert.equal(calls.at(-1).url.searchParams.get('key'), 'fake-server-key');
    await chat.connect({video: 'abcdefghijk'});
    assert.equal(calls.at(-1).url.searchParams.get('key'), 'fake-server-key');
    await chat.connect({video: 'abcdefghijk', token: 'fake-oauth-token'});
    assert.equal(calls.at(-1).url.searchParams.has('key'), false);
    assert.equal(calls.at(-1).headers.Authorization, 'Bearer fake-oauth-token');
    delete process.env.YOUTUBE_API_KEY;
    await chat.connect({video: 'abcdefghijk', key: 'fake-manual-key'});
    assert.equal(calls.at(-1).url.searchParams.get('key'), 'fake-manual-key');
    await assert.rejects(chat.connect({video: 'abcdefghijk'}), /Informe uma API Key/);
    assert.doesNotMatch(JSON.stringify(frames), /fake-(server-key|manual-key|oauth-token)/);
    chat.disconnect();
});

test('configuração pública retorna somente booleano da chave', t => {
    restoreKey(t);
    const routes = {};
    oauth({get: (route, handler) => routes[route] = handler, post: () => {}}, {}, 3030);
    let data;
    const response = {json: value => data = value};
    routes['/api/youtube/config']({}, response);
    assert.equal(data.apiKeyConfigured, false);
    process.env.YOUTUBE_API_KEY = 'fake-private-key';
    routes['/api/youtube/config']({}, response);
    assert.equal(data.apiKeyConfigured, true);
    assert.doesNotMatch(JSON.stringify(data), /fake-private-key/);
});
