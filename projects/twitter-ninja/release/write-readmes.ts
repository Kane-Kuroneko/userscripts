import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { locales } from '../i18n/catalog';
import { renderReadme } from './readme-content';
for (const locale of locales) {
   writeFileSync(join('projects/twitter-ninja', `README.${locale}.html`), renderReadme(locale));
}
