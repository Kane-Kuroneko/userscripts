import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { locales } from '../i18n/catalog';
import { renderReadme } from './readme-content';

const version = process.env.SCRIPT_VERSION ?? '1.4.0';

for (const locale of locales) {
   writeFileSync(join('projects/twitter-ninja', `README.${locale}.html`), renderReadme(locale, version));
}
