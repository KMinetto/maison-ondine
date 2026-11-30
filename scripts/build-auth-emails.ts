/*
 * Gabarits des e-mails de Supabase Auth, dans le style de la maison (gabarit emails/notice.mjml).
 * `npm run emails && node scripts/build-auth-emails.ts` → emails/supabase/*.html, à coller dans
 * Supabase > Authentication > Emails > Templates (voir docs/supabase.md).
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { templates } from '../server/emails/templates.generated.ts';
import { authTexts, salon } from '../server/emails/texts.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const target = join(root, 'emails', 'supabase');
const escapeHtml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

await mkdir(target, { recursive: true });
for (const [name, t] of Object.entries(authTexts)) {
    const values: Record<string, string> = {
        ...t,
        overlineColor: '#1D5B63',
        // Variables Go de Supabase, laissées telles quelles
        actionUrl: '{{ .ConfirmationURL }}',
        privacyUrl: '{{ .SiteURL }}/mentions-legales#confidentialite',
        address: salon.address,
        phone: salon.phone,
    };
    const html = templates.notice
        .replace(/%%%(\w+)%%%/g, (_, key: string) => values[key] ?? '')
        .replace(/%%(\w+)%%/g, (_, key: string) => (key === 'actionUrl' || key === 'privacyUrl' ? values[key]! : escapeHtml(values[key] ?? '')));
    await writeFile(join(target, `${name}.html`), html);
    console.log(`${name}.html — objet : ${t.subject}`);
}
