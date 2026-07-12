/**
 * E-posta gönderim sağlayıcısı için ortak arayüz. OCR sağlayıcısındaki
 * (OcrProvider) desenle aynı fikir: sağlayıcıya özel kod burada izole
 * edilir, çağıran kod (index.ts) sağlayıcıdan habersizdir.
 */
export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
}

export interface EmailProvider {
  send(message: EmailMessage): Promise<void>;
}

/** Resend API ile gönderim yapan varsayılan sağlayıcı. */
export class ResendEmailProvider implements EmailProvider {
  constructor(
    private readonly apiKey: string,
    private readonly fromAddress: string = "Garanti Takip <bildirim@garantitakip.app>",
  ) {}

  async send(message: EmailMessage): Promise<void> {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: this.fromAddress,
        to: [message.to],
        subject: message.subject,
        html: message.html,
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`E-posta gönderilemedi (${response.status}): ${body}`);
    }
  }
}

/** EMAIL_PROVIDER_API_KEY tanımlı değilse (yerel geliştirme) gönderimi loglayan sahte sağlayıcı. */
export class NoopEmailProvider implements EmailProvider {
  async send(message: EmailMessage): Promise<void> {
    console.log(`[email:noop] ${message.to} <- ${message.subject}`);
  }
}

export function getEmailProvider(): EmailProvider {
  const apiKey = Deno.env.get("EMAIL_PROVIDER_API_KEY");
  return apiKey ? new ResendEmailProvider(apiKey) : new NoopEmailProvider();
}
