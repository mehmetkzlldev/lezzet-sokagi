// Metro ayarı: oyunun tek dosyalık yapısı (assets/game.html) bir varlık olarak paketlenir.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('html');

module.exports = config;
