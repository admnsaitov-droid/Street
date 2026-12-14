import type { Resend } from 'resend';
import { supportedLocales, defaultLocale, type SupportedLocale } from '@/config/locales';

// Auto-reply sent to the visitor after a contact-form submission: confirms the
// request was received and that the team answers within 24 hours.

interface ConfirmationCopy {
  subject: string
  greeting: (name: string) => string
  greetingNoName: string
  received: string
  followUp: string
  signature: string
}

const copy: Record<SupportedLocale, ConfirmationCopy> = {
  en: {
    subject: 'We have received your request — Street Barbell',
    greeting: (name) => `Hello, ${name}!`,
    greetingNoName: 'Hello!',
    received: 'Thank you for contacting Street Barbell. Your request has been sent and successfully received.',
    followUp: 'Our team will contact you within 24 hours.',
    signature: 'Best regards,<br>The Street Barbell team',
  },
  es: {
    subject: 'Hemos recibido tu solicitud — Street Barbell',
    greeting: (name) => `¡Hola, ${name}!`,
    greetingNoName: '¡Hola!',
    received: 'Gracias por contactar con Street Barbell. Tu solicitud ha sido enviada y recibida correctamente.',
    followUp: 'Nuestro equipo se pondrá en contacto contigo en un plazo de 24 horas.',
    signature: 'Saludos cordiales,<br>El equipo de Street Barbell',
  },
  fr: {
    subject: 'Nous avons bien reçu votre demande — Street Barbell',
    greeting: (name) => `Bonjour ${name},`,
    greetingNoName: 'Bonjour,',
    received: 'Merci d’avoir contacté Street Barbell. Votre demande a bien été envoyée et reçue.',
    followUp: 'Notre équipe vous contactera dans les 24 heures.',
    signature: 'Cordialement,<br>L’équipe Street Barbell',
  },
  de: {
    subject: 'Wir haben Ihre Anfrage erhalten — Street Barbell',
    greeting: (name) => `Hallo ${name},`,
    greetingNoName: 'Hallo,',
    received: 'Vielen Dank für Ihre Nachricht an Street Barbell. Ihre Anfrage wurde gesendet und ist bei uns eingegangen.',
    followUp: 'Unser Team meldet sich innerhalb von 24 Stunden bei Ihnen.',
    signature: 'Mit freundlichen Grüßen<br>Ihr Street Barbell Team',
  },
  fi: {
    subject: 'Olemme vastaanottaneet pyyntösi — Street Barbell',
    greeting: (name) => `Hei ${name}!`,
    greetingNoName: 'Hei!',
    received: 'Kiitos yhteydenotostasi Street Barbelliin. Pyyntösi on lähetetty ja vastaanotettu.',
    followUp: 'Tiimimme ottaa sinuun yhteyttä 24 tunnin kuluessa.',
    signature: 'Ystävällisin terveisin,<br>Street Barbell -tiimi',
  },
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// The name comes from an anonymous form and lands in a mail we send to any
// address, so it is escaped and capped to keep this from being a spam relay.
const MAX_NAME_LENGTH = 50;

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const resolveLocale = (locale: unknown): SupportedLocale =>
  supportedLocales.find((l) => l === locale) ?? defaultLocale;

interface SendConfirmationEmailParams {
  resend: Resend
  to: unknown
  name: unknown
  locale: unknown
  replyTo: string
}

export async function sendConfirmationEmail({ resend, to, name, locale, replyTo }: SendConfirmationEmailParams) {
  if (typeof to !== 'string' || !EMAIL_PATTERN.test(to.trim())) return;

  const t = copy[resolveLocale(locale)];
  const cleanName = typeof name === 'string' ? name.trim().slice(0, MAX_NAME_LENGTH) : '';
  const greeting = cleanName ? t.greeting(escapeHtml(cleanName)) : t.greetingNoName;

  const { error } = await resend.emails.send({
    from: 'Street Barbell <noreply@streetbarbell.com>',
    to: [to.trim()],
    replyTo,
    subject: t.subject,
    html: `
      <p>${greeting}</p>
      <p>${t.received}</p>
      <p><strong>${t.followUp}</strong></p>
      <p>${t.signature}</p>
    `,
  });

  if (error) throw new Error(error.message);
}
