# Kangaroo, The Babysitting Crew — sitio web

Sitio estático, mobile-first, bilingüe (ES `/` · EN `/en/`). Sin frameworks ni dependencias: se sube tal cual a Vercel o Hostinger.

## Editar contenido
| Qué | Dónde |
|---|---|
| Textos en español / inglés | `src/i18n/es.json`, `src/i18n/en.json` |
| WhatsApp, email, redes, **links de App Store / Google Play** | `src/config.mjs` |
| Términos y privacidad | `src/legal/terms.html` |
| Diseño / animaciones | `assets/css/styles.css`, `assets/js/main.js` |

Después de editar: `node build.mjs` (regenera `index.html`, `en/`, `terms/`, `sitemap.xml`) y haz commit.

**Apps:** mientras `appStoreUrl` y `playStoreUrl` estén vacíos, los botones muestran "Muy pronto". Pega los links y corre `node build.mjs`.

**Agregar un idioma:** copia `src/i18n/en.json` a `fr.json`, tradúcelo y añade `'fr'` a `LANGS` y `PATH` en `build.mjs`.

## Deploy
**Vercel (recomendado):** vercel.com → Add New → Project → importar `babysitting-kangaroo` → Framework: *Other*, sin build command, output `.` → Deploy. Cada push a `main` publica solo. Dominio: Settings → Domains → `babysitting.com.mx`.

**Hostinger:** hPanel → Sitios web → Git → conectar este repo (rama `main`, carpeta `public_html`), o subir todos los archivos a `public_html`. El `.htaccess` incluye las redirecciones de las URLs del WordPress anterior.
