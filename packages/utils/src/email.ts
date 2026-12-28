const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim())
}

export type MailboxLink = { providerName: string; url: string }

const MAILBOXES: { domains: string[]; link: MailboxLink }[] = [
  { domains: ['gmail.com', 'googlemail.com'], link: { providerName: 'Gmail', url: 'https://mail.google.com' } },
  {
    domains: ['outlook.com', 'hotmail.com', 'live.com', 'msn.com'],
    link: { providerName: 'Outlook', url: 'https://outlook.live.com/mail' },
  },
  {
    domains: ['yahoo.com', 'yahoo.com.ar', 'ymail.com'],
    link: { providerName: 'Yahoo Mail', url: 'https://mail.yahoo.com' },
  },
  { domains: ['icloud.com', 'me.com'], link: { providerName: 'iCloud Mail', url: 'https://www.icloud.com/mail' } },
  { domains: ['proton.me', 'protonmail.com'], link: { providerName: 'Proton Mail', url: 'https://mail.proton.me' } },
]

export function getMailboxLink(email: string): MailboxLink | null {
  const domain = email.trim().toLowerCase().split('@')[1]
  return MAILBOXES.find(({ domains }) => domains.includes(domain))?.link ?? null
}
