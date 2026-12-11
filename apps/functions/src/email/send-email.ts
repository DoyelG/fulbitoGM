import { defineSecret, defineString } from 'firebase-functions/params'
import nodemailer from 'nodemailer'

export const GMAIL_APP_PASSWORD = defineSecret('GMAIL_APP_PASSWORD')
const GMAIL_USER = defineString('GMAIL_USER')

export type EmailMessage = { to: string; subject: string; html: string; text: string }

export async function sendEmail(message: EmailMessage): Promise<void> {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: GMAIL_USER.value(), pass: GMAIL_APP_PASSWORD.value() },
  })
  await transporter.sendMail({
    from: `Fulbito GM <${GMAIL_USER.value()}>`,
    to: message.to,
    subject: message.subject,
    html: message.html,
    text: message.text,
  })
}
