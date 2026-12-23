import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { locales } from '../i18n/catalog';
import { renderReadme } from './readme-content';
import project from '../package.json';

const version = process.env.SCRIPT_VERSION || project.version;

for (const locale of locales) {
   writeFileSync(join('projects/twitter-ninja', `README.${locale}.html`), renderReadme(locale, version));
}
