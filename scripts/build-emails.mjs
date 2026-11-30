/*
 * Compile les gabarits emails/*.mjml en HTML compatible clients mail.
 * Résultat : server/emails/templates.generated.ts (non versionné), lu par server/utils/emails.ts.
 * Lancé avant `nuxt dev`, `nuxt build` et après `npm install`.
 * Variables : %%cle%% (texte échappé), %%%cle%%% (HTML déjà prêt).
 */
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import mjml from 'mjml';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'emails');
const target = join(root, 'server', 'emails', 'templates.generated.ts');

const files = (await readdir(source)).filter((file) => file.endsWith('.mjml')).sort();
const templates = {};

for (const file of files) {
    const path = join(source, file);
    const { html, errors } = await mjml(await readFile(path, 'utf8'), {
        filePath: path,
        // MJML 5 ignore les mj-include par défaut : on les autorise dans emails/ seulement
        ignoreIncludes: false,
        includePath: source,
        validationLevel: 'strict',
        minify: false,
        keepComments: false,
    });
    if (errors.length) {
        throw new Error(`${file} :\n${errors.map((error) => `  ligne ${error.line} : ${error.message}`).join('\n')}`);
    }
    templates[file.replace(/\.mjml$/, '')] = html;
}

await mkdir(dirname(target), { recursive: true });
await writeFile(target, `/* Généré par scripts/build-emails.mjs — ne pas modifier */\nexport const templates = ${JSON.stringify(templates, null, 4)} as const;\n`);
console.log(`E-mails compilés : ${Object.keys(templates).join(', ')}`);
