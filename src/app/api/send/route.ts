import { Resend } from 'resend';
import { NextResponse } from 'next/server';
import { sendTelegramMessage } from '@/utils/telegram';
import { sendConfirmationEmail } from '../_lib/confirmationEmail';

const resend = new Resend(process.env.RESEND_API_KEY);
const recipientEmail = process.env.RECIPIENT_EMAIL;

if (!recipientEmail) {
  throw new Error('RECIPIENT_EMAIL environment variable is not set');
}

export async function POST(request: Request) {
  try {
    const { fullName, email, phoneNumber, subject, body, timezone, languages, utm_source, utm_medium, utm_campaign, utm_term, utm_content, locale } = await request.json();

    // Send email
    const data = await resend.emails.send({
      from: 'Contact Form <noreply@streetbarbell.com>',
      to: [recipientEmail as string],
      subject: 'New Request from streetbarbell.com',
      html: `
        <h2>New Request from streetbarbell.com</h2>
        <p><strong>Name:</strong> ${fullName}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phoneNumber}</p>
        <p><strong>Theme:</strong> ${subject}</p>
        <p><strong>Question:</strong> ${body}</p>
      `,
    });

    // Auto-reply to the visitor, only once the team actually has the request.
    // Awaited so the serverless function is not frozen mid-send; a failure is
    // logged and does not fail the submission the team already received.
    if (!data.error) {
      await sendConfirmationEmail({
        resend,
        to: email,
        name: fullName,
        locale,
        replyTo: recipientEmail as string,
      }).catch((error) => {
        console.error('Failed to send confirmation email:', error);
      });
    }

    // Send to Telegram bot (non-blocking - don't fail if Telegram fails)
    sendTelegramMessage({
      fullName,
      email,
      phoneNumber,
      subject,
      body,
      timezone,
      languages,
      utm_source,
      utm_medium,
      utm_campaign,
      utm_term,
      utm_content,
    }).catch((error) => {
      console.error('Failed to send Telegram message:', error);
    });

    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to send email' }, { status: 500 });
  }
} 