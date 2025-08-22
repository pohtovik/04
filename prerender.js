
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const toAbsolute = (p) => path.resolve(__dirname, p);

// This list must be kept in sync with src/constants.ts
const AVAILABLE_LANGUAGES = [
    { name: 'English', code: 'EN', path: '/', hreflang: 'en', isDefault: true },
    { name: 'Русский', code: 'RU', path: '/ru/', hreflang: 'ru' },
    { name: 'Deutsch', code: 'DE', path: '/de/', hreflang: 'de' },
    { name: 'Français', code: 'FR', path: '/fr/', hreflang: 'fr' },
    { name: 'Italiano', code: 'IT', path: '/it/', hreflang: 'it' },
    { name: 'Español', code: 'ES', path: '/es/', hreflang: 'es' },
    { name: 'Português', code: 'PT', path: '/pt/', hreflang: 'pt' },
    { name: 'Nederlands', code: 'NL', path: '/nl/', hreflang: 'nl' },
    { name: 'Svenska', code: 'SV', path: '/se/', hreflang: 'sv' },
    { name: '中文', code: 'ZH', path: '/cn/', hreflang: 'zh-Hans' },
    { name: 'Bahasa Indonesia', code: 'ID', path: '/id/', hreflang: 'id' },
    { name: 'Tiếng Việt', code: 'VI', path: '/vn/', hreflang: 'vi' },
    { name: 'Türkçe', code: 'TR', path: '/tr/', hreflang: 'tr' },
    { name: 'Українська', code: 'UK', path: '/ua/', hreflang: 'uk' },
    { name: '日本語', code: 'JA', path: '/jp/', hreflang: 'ja' },
    { name: 'ไทย', code: 'TH', path: '/th/', hreflang: 'th' },
    { name: 'العربية', code: 'AR', path: '/ar/', hreflang: 'ar' },
    { name: 'Polski', code: 'PL', path: '/pl/', hreflang: 'pl' },
    { name: '한국어', code: 'KO', path: '/ko/', hreflang: 'ko' }
];

(async () => {
    try {
        console.log('Starting pre-rendering process...');
        
        const templatePath = toAbsolute('dist/client/index.html');
        if (!fs.existsSync(templatePath)) {
            console.error(`Error: Template file not found at ${templatePath}. Make sure the client build has run successfully.`);
            process.exit(1);
        }
        const template = fs.readFileSync(templatePath, 'utf-8');
        
        const { render } = await import('./dist/server/entry-server.js');

        for (const lang of AVAILABLE_LANGUAGES) {
            console.log(`Rendering page for language: ${lang.name} (${lang.code})`);
            
            const { appHtml, initialData, seo } = render(lang.code);

            let html = template.replace(`<!--app-html-->`, appHtml);
            html = html.replace(
              '<!--initial-data-->',
              `<script>window.__INITIAL_DATA__ = ${JSON.stringify(initialData)}</script>`
            );
            
            // Inject SEO metadata
            html = html.replace('<!--seo-title-->', seo.title);
            html = html.replace('<!--seo-description-->', `<meta name="description" content="${seo.description.replace(/"/g, '&quot;')}">`);

            const hreflangLinks = AVAILABLE_LANGUAGES
              .map(l => `<link rel="alternate" hreflang="${l.hreflang}" href="${l.path}" />`)
              .join('\n    ');
            
            html = html.replace('<!--hreflang-tags-->', hreflangLinks);
            
            const outputDir = toAbsolute(path.join('dist/client', lang.path));
            fs.mkdirSync(outputDir, { recursive: true });
            const filePath = path.join(outputDir, 'index.html');
            
            fs.writeFileSync(filePath, html);
            console.log('  > Pre-rendered:', path.relative(toAbsolute('.'), filePath));
        }

        console.log('\nPre-rendering complete! The "dist/client" directory is ready for deployment.');

    } catch (error) {
        console.error('An error occurred during prerendering:', error);
        process.exit(1);
    }
})();