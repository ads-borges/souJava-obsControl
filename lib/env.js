'use strict';
const path = require('path');

module.exports = function loadEnv(file = path.join(__dirname, '..', '.env')) {
    const result = require('dotenv').config({path: file, quiet: true});
    if (result.error && result.error.code !== 'ENOENT') {
        throw new Error('Não foi possível ler o arquivo .env. Verifique as permissões.');
    }
};
