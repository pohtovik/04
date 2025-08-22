import React from 'react';
import ReactDOMServer from 'react-dom/server';
import App from './App';
import { LangCode, Translations } from './types';
import { DEFAULT_LANG_CODE } from './constants';
import fs from 'fs';
import path from 'path';
import process from 'process';

const getTranslations = (langCode: LangCode): { translations: Translations, finalLangCode: LangCode } => {
    const translationsPath = path.resolve(process.cwd(), `public/locales/${langCode.toLowerCase()}.json`);
    try {
        const translationsJson = fs.readFileSync(translationsPath, 'utf-8');
        return { translations: JSON.parse(translationsJson), finalLangCode: langCode };
    } catch (e) {
        console.error(`Could not read translations for ${langCode}, falling back to EN.`);
        const fallbackJson = fs.readFileSync(path.resolve(process.cwd(), 'public/locales/en.json'), 'utf-8');
        return { translations: JSON.parse(fallbackJson), finalLangCode: 'EN' };
    }
}

export function render(langCode: LangCode = DEFAULT_LANG_CODE) {
    const { translations, finalLangCode } = getTranslations(langCode);

    const appHtml = ReactDOMServer.renderToString(
        <React.StrictMode>
            <App 
                initialLangCode={finalLangCode} 
                initialTranslations={translations} 
            />
        </React.StrictMode>
    );

    const initialData = {
        initialLangCode: finalLangCode,
        initialTranslations: translations,
    };

    const seo = {
        title: translations.pageTitle,
        description: translations.pageDescription,
    };

    return { appHtml, initialData, seo };
}