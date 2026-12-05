import { z } from 'astro/zod';
import type { Locale } from './i18n';

/**
 * Newsletter sign-up (A9, P24): one monthly newsletter — new models, yachts
 * available now, blog posts — in Brevo with double opt-in. Shared by the
 * form island and `/api/newsletter`; isomorphic.
 */
export const NEWSLETTER_SOURCES = ['footer', 'stock'] as const;

export const newsletterSchema = z.object({
  email: z.email('email').max(200),
  lang: z.enum(['en', 'pl', 'es', 'it']),
  source: z.enum(NEWSLETTER_SOURCES),
  consent: z.literal(true, 'consent'),
  consentText: z.string().trim().min(1).max(600),
  turnstileToken: z.string().max(4000).optional(),
});

export type NewsletterInput = z.input<typeof newsletterSchema>;

export interface NewsletterStrings {
  heading: string;
  body: string;
  email: string;
  consent: string;
  cta: string;
  sending: string;
  success: string;
  error: string;
  errorEmail: string;
  errorConsent: string;
  /** Invitation on the available-now pages. */
  stockHeading: string;
  stockBody: string;
  /** Page the confirmation link lands on. */
  confirmedHeading: string;
  confirmedBody: string;
  confirmedBack: string;
}

export const newsletterStrings: Record<Locale, NewsletterStrings> = {
  en: {
    heading: 'The Herev letter',
    body: 'New models, yachts available now and new articles — at most once a month.',
    email: 'Your e-mail address',
    consent: 'I agree to receive the Herev newsletter by e-mail. I can unsubscribe at any time. I accept the privacy policy.',
    cta: 'Subscribe',
    sending: 'Sending…',
    success: 'Almost there — please confirm with the link we have just sent to your inbox.',
    error: 'Something went wrong. Please try again in a moment.',
    errorEmail: 'Please check the e-mail address.',
    errorConsent: 'Please tick the consent to subscribe.',
    stockHeading: 'New yachts available now, first.',
    stockBody: 'Units like these come and go. Our monthly letter brings the new ones — along with new models and articles.',
    confirmedHeading: 'You are subscribed.',
    confirmedBody: 'Thank you for confirming. The next Herev letter will reach your inbox — at most once a month, and you can unsubscribe with one click.',
    confirmedBack: 'Back to the homepage →',
  },
  pl: {
    heading: 'Newsletter Herev',
    body: 'Nowe modele, jachty dostępne od ręki i nowe artykuły — najwyżej raz w miesiącu.',
    email: 'Twój adres e-mail',
    consent: 'Zgadzam się na otrzymywanie newslettera Herev e-mailem. Mogę zrezygnować w każdej chwili. Akceptuję politykę prywatności.',
    cta: 'Zapisz się',
    sending: 'Wysyłanie…',
    success: 'Jeszcze krok — potwierdź zapis linkiem, który właśnie wysłaliśmy na Twój adres.',
    error: 'Coś poszło nie tak. Spróbuj ponownie za chwilę.',
    errorEmail: 'Sprawdź adres e-mail.',
    errorConsent: 'Zaznacz zgodę, żeby się zapisać.',
    stockHeading: 'Nowe jachty od ręki — w pierwszej kolejności.',
    stockBody: 'Takie egzemplarze szybko znikają. Nasz miesięczny newsletter przynosi nowe — razem z nowymi modelami i artykułami.',
    confirmedHeading: 'Zapis potwierdzony.',
    confirmedBody: 'Dziękujemy. Kolejny newsletter Herev trafi do Twojej skrzynki — najwyżej raz w miesiącu, a wypisać się możesz jednym kliknięciem.',
    confirmedBack: 'Wróć na stronę główną →',
  },
  es: {
    heading: 'La carta de Herev',
    body: 'Nuevos modelos, yates disponibles ya y nuevos artículos, como máximo una vez al mes.',
    email: 'Su correo electrónico',
    consent: 'Acepto recibir el boletín de Herev por correo electrónico. Puedo darme de baja en cualquier momento. Acepto la política de privacidad.',
    cta: 'Suscribirme',
    sending: 'Enviando…',
    success: 'Ya casi está: confirme con el enlace que acabamos de enviar a su correo.',
    error: 'Algo ha fallado. Inténtelo de nuevo en un momento.',
    errorEmail: 'Revise la dirección de correo.',
    errorConsent: 'Marque el consentimiento para suscribirse.',
    stockHeading: 'Los nuevos yates disponibles, antes que nadie.',
    stockBody: 'Unidades como estas van y vienen. Nuestra carta mensual trae las nuevas, junto con nuevos modelos y artículos.',
    confirmedHeading: 'Suscripción confirmada.',
    confirmedBody: 'Gracias por confirmar. La próxima carta de Herev llegará a su correo, como máximo una vez al mes, y puede darse de baja con un clic.',
    confirmedBack: 'Volver a la página de inicio →',
  },
  it: {
    heading: 'La lettera di Herev',
    body: 'Nuovi modelli, yacht disponibili subito e nuovi articoli, al massimo una volta al mese.',
    email: 'Il tuo indirizzo e-mail',
    consent: 'Accetto di ricevere la newsletter di Herev via e-mail. Posso annullare l’iscrizione in qualsiasi momento. Accetto l’informativa sulla privacy.',
    cta: 'Iscriviti',
    sending: 'Invio in corso…',
    success: 'Ci siamo quasi: conferma con il link che ti abbiamo appena inviato.',
    error: 'Qualcosa è andato storto. Riprova tra poco.',
    errorEmail: 'Controlla l’indirizzo e-mail.',
    errorConsent: 'Seleziona il consenso per iscriverti.',
    stockHeading: 'I nuovi yacht disponibili, per primo tu.',
    stockBody: 'Unità come queste vanno e vengono. La nostra lettera mensile porta le nuove, insieme a nuovi modelli e articoli.',
    confirmedHeading: 'Iscrizione confermata.',
    confirmedBody: 'Grazie per la conferma. La prossima lettera di Herev arriverà nella tua casella, al massimo una volta al mese, e puoi annullare l’iscrizione con un clic.',
    confirmedBack: 'Torna alla home page →',
  },
};

/** Path of the page the Brevo confirmation link redirects to. */
export const newsletterConfirmedPath = (lang: Locale) => `/${lang}/newsletter/confirmed/`;
