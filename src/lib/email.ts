import nodemailer from 'nodemailer';

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: SendEmailParams) {
  const apiKey = process.env.RESEND_API_KEY;

  console.log(`[Email Service] Attempting to send email to ${to}...`);
  console.log(`[Email Service] Subject: ${subject}`);

  if (apiKey && apiKey !== 'mock' && apiKey.startsWith('re_')) {
    // Integrate with Resend API
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || 'academy@flowforge-automation.com',
          to,
          subject,
          html,
        }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Resend API error: ${errorText}`);
      }

      console.log(`[Email Service] Email sent successfully via Resend to ${to}`);
      return { success: true, service: 'Resend' };
    } catch (error: any) {
      console.error('[Email Service] Resend failed, falling back to mock logger:', error.message);
      throw error;
    }
  }

  // Fallback / Development: Simulation
  // We can write to console and return success
  console.log('----------------- MOCK EMAIL START -----------------');
  console.log(`To: ${to}`);
  console.log(`Subject: ${subject}`);
  console.log(`Content: ${html.replace(/<[^>]*>/g, '')}`); // plain text version
  console.log('------------------ MOCK EMAIL END ------------------');

  // Let's simulate a slight delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  return { success: true, service: 'Simulation' };
}
