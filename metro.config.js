const { getDefaultConfig } = require('expo/metro-config');

const { getEdition, withEditionPictures } = require('./edition');

module.exports = withEditionPictures(getDefaultConfig(__dirname), getEdition());
