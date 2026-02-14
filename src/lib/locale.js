const fs = require('fs');
const path = require('path');

const SUPPORTED_LANGUAGES = ['tr', 'en', 'de'];
const DEFAULT_LANGUAGE = 'en';
const localeCache = new Map();

function getLanguageOrDefault(language) {
  if (SUPPORTED_LANGUAGES.includes(language)) {
    return language;
  }

  return DEFAULT_LANGUAGE;
}

function loadLocale(language) {
  if (!localeCache.has(language)) {
    const filePath = path.join(__dirname, '../../locales', `${language}.json`);
    const raw = fs.readFileSync(filePath, 'utf-8');
    localeCache.set(language, JSON.parse(raw));
  }

  return localeCache.get(language);
}

function getLocaleWithFallback(language) {
  const resolvedLanguage = getLanguageOrDefault(language);
  const locale = loadLocale(resolvedLanguage);
  const fallbackLocale = resolvedLanguage === DEFAULT_LANGUAGE ? locale : loadLocale(DEFAULT_LANGUAGE);

  return { locale, fallbackLocale };
}

function getArchetypeCopy(archetypeKey, language) {
  const { locale, fallbackLocale } = getLocaleWithFallback(language);
  const copy = locale.archetypes?.[archetypeKey] || fallbackLocale.archetypes?.[archetypeKey];

  if (!copy) {
    throw new Error(`Missing archetype copy for key: ${archetypeKey}`);
  }

  return copy;
}

function getMatchTemplate({ language, archetype1, archetype2, score }) {
  const { locale, fallbackLocale } = getLocaleWithFallback(language);
  const template = locale.matchTemplate || fallbackLocale.matchTemplate || '{a1} and {a2} show balanced compatibility.';

  return template
    .replace('{a1}', archetype1)
    .replace('{a2}', archetype2)
    .replace('{score}', String(score));
}

module.exports = {
  DEFAULT_LANGUAGE,
  SUPPORTED_LANGUAGES,
  getLanguageOrDefault,
  getArchetypeCopy,
  getMatchTemplate
};
