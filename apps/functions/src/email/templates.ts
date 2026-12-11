export type EmailContent = { subject: string; html: string; text: string }

export type EmailAssets = { logoUrl: string; backgroundUrl: string }

type EmailCopy = {
  eyebrow: string
  title: string
  intro: string
  buttonLabel: string
  link: string
  note: string
}

const BRAND_NAME = 'FulbitoApp'

const COLORS = {
  page: '#f4f4f7',
  card: '#ffffff',
  gradientStart: '#381870',
  gradientEnd: '#1f1043',
  eyebrow: '#c4b5fd',
  onGradient: '#ffffff',
  text: '#374151',
  heading: '#111827',
  muted: '#6b7280',
  border: '#e5e7eb',
  footer: '#f9fafb',
  link: '#4c1d95',
  secondary: '#f97316',
  onSecondary: '#0b0b1a',
}

const FONT_STACK = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"

const STYLE = {
  body: `margin:0;padding:0;background-color:${COLORS.page};`,
  pageTable: `background-color:${COLORS.page};`,
  pageCell: 'padding:32px 12px;',
  card: `max-width:600px;border:1px solid ${COLORS.border};border-radius:16px;overflow:hidden;background-color:${COLORS.card};`,
  hero: (backgroundUrl: string) =>
    `background-color:${COLORS.gradientStart};background-image:url('${backgroundUrl}');background-size:cover;background-position:right center;`,
  tint: `background-color:rgba(31,16,67,0.6);background-image:linear-gradient(100deg,rgba(31,16,67,0.94) 0%,rgba(40,18,84,0.62) 55%,rgba(56,24,112,0.18) 100%);padding:28px 32px 36px;font-family:${FONT_STACK};`,
  logo: 'display:block;border:0;border-radius:20px;',
  brand: `padding-left:12px;font-family:${FONT_STACK};font-size:22px;font-weight:800;color:${COLORS.onGradient};`,
  eyebrow: `margin:32px 0 8px;font-size:12px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:${COLORS.eyebrow};`,
  title: `margin:0;font-size:28px;line-height:1.25;font-weight:800;color:${COLORS.onGradient};`,
  content: `padding:32px;font-family:${FONT_STACK};color:${COLORS.text};`,
  intro: 'margin:0 0 28px;font-size:16px;line-height:1.65;',
  buttonTable: 'margin:0;',
  buttonCell: `border-radius:12px;background-color:${COLORS.secondary};`,
  buttonLink: `display:inline-block;padding:15px 32px;font-family:${FONT_STACK};font-size:16px;font-weight:800;color:${COLORS.onSecondary};text-decoration:none;border-radius:12px;box-shadow:0 10px 15px -3px rgba(249,115,22,0.35),0 4px 6px -4px rgba(249,115,22,0.35);`,
  fine: `padding:24px 32px 28px;background-color:${COLORS.footer};border-top:1px solid ${COLORS.border};font-family:${FONT_STACK};`,
  note: `margin:0 0 20px;font-size:14px;line-height:1.55;color:${COLORS.text};`,
  fallbackHint: `margin:0 0 6px;font-size:12px;line-height:1.5;color:${COLORS.muted};`,
  fallbackLinkParagraph: 'margin:0;font-size:12px;line-height:1.5;word-break:break-all;',
  fallbackLink: `color:${COLORS.link};`,
  signature: `margin:20px 0 0;font-family:${FONT_STACK};font-size:12px;line-height:1.5;color:${COLORS.muted};`,
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function renderBrandHeader(logoUrl: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td><img src="${escapeHtml(logoUrl)}" width="40" height="40" alt="" style="${STYLE.logo}" /></td>
                    <td style="${STYLE.brand}">${BRAND_NAME}</td>
                  </tr>
                </table>`
}

function renderButton(label: string, link: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="${STYLE.buttonTable}">
                  <tr>
                    <td align="center" bgcolor="${COLORS.secondary}" style="${STYLE.buttonCell}">
                      <a href="${link}" target="_blank" style="${STYLE.buttonLink}">${escapeHtml(label)}</a>
                    </td>
                  </tr>
                </table>`
}

function renderLinkFallback(link: string): string {
  return `<p style="${STYLE.fallbackHint}">Si el botón no funciona, copiá y pegá este enlace en tu navegador:</p>
                <p style="${STYLE.fallbackLinkParagraph}"><a href="${link}" target="_blank" style="${STYLE.fallbackLink}">${link}</a></p>`
}

function renderPage({ eyebrow, title, intro, buttonLabel, link, note }: EmailCopy, assets: EmailAssets): string {
  const safeLink = escapeHtml(link)

  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="${STYLE.body}">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="${STYLE.pageTable}">
      <tr>
        <td align="center" style="${STYLE.pageCell}">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="${STYLE.card}">
            <tr>
              <td bgcolor="${COLORS.gradientStart}" style="${STYLE.hero(escapeHtml(assets.backgroundUrl))}">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td style="${STYLE.tint}">
                      ${renderBrandHeader(assets.logoUrl)}
                      <p style="${STYLE.eyebrow}">${escapeHtml(eyebrow)}</p>
                      <h1 style="${STYLE.title}">${escapeHtml(title)}</h1>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="${STYLE.content}">
                <p style="${STYLE.intro}">${escapeHtml(intro)}</p>
                ${renderButton(buttonLabel, safeLink)}
              </td>
            </tr>
            <tr>
              <td style="${STYLE.fine}">
                <p style="${STYLE.note}">${escapeHtml(note)}</p>
                ${renderLinkFallback(safeLink)}
              </td>
            </tr>
          </table>
          <p style="${STYLE.signature}">${BRAND_NAME}<br />Recibiste este correo porque alguien lo pidió con tu dirección.</p>
        </td>
      </tr>
    </table>
  </body>
</html>`
}

function renderPlainText({ title, intro, link, note }: EmailCopy): string {
  return [title, '', intro, '', link, '', note, '', BRAND_NAME].join('\n')
}

function buildEmail(subject: string, copy: EmailCopy, assets: EmailAssets): EmailContent {
  return { subject, html: renderPage(copy, assets), text: renderPlainText(copy) }
}

export function verificationEmail(link: string, assets: EmailAssets): EmailContent {
  return buildEmail(
    'Confirmá tu email en Fulbito GM',
    {
      eyebrow: 'Verificación',
      title: 'Confirmá tu email',
      intro: 'Gracias por sumarte a Fulbito GM. Confirmá tu dirección de email para terminar de activar tu cuenta.',
      buttonLabel: 'Confirmar email',
      link,
      note: 'Si no creaste una cuenta en Fulbito GM, ignorá este correo.',
    },
    assets,
  )
}

export function passwordResetEmail(link: string, assets: EmailAssets): EmailContent {
  return buildEmail(
    'Restablecé tu contraseña de Fulbito GM',
    {
      eyebrow: 'Seguridad',
      title: 'Restablecé tu contraseña',
      intro: 'Recibimos un pedido para cambiar la contraseña de tu cuenta de Fulbito GM.',
      buttonLabel: 'Restablecer contraseña',
      link,
      note: 'Este enlace vence en 1 hora. Si no lo pediste, ignorá este correo: tu contraseña no cambia.',
    },
    assets,
  )
}
