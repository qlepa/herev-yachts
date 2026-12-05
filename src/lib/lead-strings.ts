import type { Locale } from './i18n';
import type { Translations } from './i18n-strings';
import type { LeadFormStrings } from '../islands/LeadForm';
import { textPageHref, type TextPageLink } from './textPages';

/**
 * Texts for the enquiry form island, picked from the page translations at build time.
 * `privacyPage`: the published privacy policy in the page's language — linked under the consent checkbox.
 */
export function leadFormStrings(t: Translations, cta = t.lead.cta, privacyPage?: TextPageLink): LeadFormStrings {
  return {
    name: t.lead.namePlaceholder,
    contact: t.lead.contactPlaceholder,
    email: t.yachtPage.emailPlaceholder,
    phone: t.yachtPage.phonePlaceholder,
    model: t.lead.modelPlaceholder,
    message: t.lead.messagePlaceholder,
    cta,
    sending: t.leadForm.sending,
    successHeading: t.leadForm.successHeading,
    successBody: t.leadForm.successBody,
    error: t.leadForm.error,
    privacy: t.yachtPage.privacyCheckbox,
    ...(privacyPage && { privacyLink: { href: textPageHref(privacyPage), text: privacyPage.title } }),
    financing: t.yachtPage.financingCheckbox,
    stockInterest: t.stock.modelOffer.interestCheckbox,
    errors: t.leadForm.errors,
  };
}

/** After a buyer's guide request. Code-only until the guide section's texts get these fields in the CMS. */
export const guideSuccess: Record<Locale, { heading: string; body: string }> = {
  en: { heading: 'Check your inbox.', body: 'We have sent the guide to your e-mail address — it should arrive within a few minutes.' },
  pl: { heading: 'Sprawdź skrzynkę.', body: 'Wysłaliśmy poradnik na Twój adres e-mail — powinien dotrzeć w ciągu kilku minut.' },
  es: { heading: 'Revise su bandeja de entrada.', body: 'Le hemos enviado la guía por correo electrónico; debería llegar en unos minutos.' },
  it: { heading: 'Controlla la tua casella di posta.', body: 'Ti abbiamo inviato la guida via e-mail: dovrebbe arrivare entro pochi minuti.' },
};

/**
 * Consent of the buyer's guide form (A3): nothing goes to a dealer there, so
 * it must not ask for that — narrower than the enquiry consent in uiStrings.
 */
export const guideConsent: Record<Locale, string> = {
  en: 'I agree to Herev sending me the guide by e-mail and contacting me about it. I accept the privacy policy.',
  pl: 'Zgadzam się, żeby Herev wysłał mi poradnik e-mailem i skontaktował się ze mną w jego sprawie. Akceptuję politykę prywatności.',
  es: 'Acepto que Herev me envíe la guía por correo electrónico y me contacte en relación con ella. Acepto la política de privacidad.',
  it: 'Accetto che Herev mi invii la guida via e-mail e mi contatti in merito. Accetto l’informativa sulla privacy.',
};

/**
 * Intent choice, viewed yachts and step 2 (P17). Code-only, like the guide
 * texts above. `{name}` in `viewed.remove` = the yacht's name.
 */
export interface LeadFormMoreStrings {
  intent: { legend: string; offer: string; viewing: string; financing: string };
  viewed: { label: string; hint: string; remove: string };
  step2: {
    heading: string;
    body: string;
    country: string;
    countryNone: string;
    timeline: string;
    timelines: Record<'lt3m' | '3to12m' | 'gt12m' | 'researching', string>;
    budget: string;
    budgets: Record<'lt250k' | '250to500k' | '500kto1m' | '1to3m' | 'gt3m', string>;
    choose: string;
    tradeIn: string;
    yes: string;
    no: string;
    tradeInBoat: string;
    submit: string;
    sending: string;
    thanks: string;
    error: string;
  };
}

export const leadFormMore: Record<Locale, LeadFormMoreStrings> = {
  en: {
    intent: { legend: 'I would like', offer: 'An offer', viewing: 'A viewing or sea trial', financing: 'Financing options' },
    viewed: { label: 'Yachts you viewed', hint: 'Your advisor will see these — remove any you are not interested in.', remove: 'Remove {name}' },
    step2: {
      heading: 'Help your advisor prepare',
      body: 'Optional — a few answers mean a better first conversation.',
      country: 'Where will you keep the yacht?',
      countryNone: 'Country',
      timeline: 'When are you planning to buy?',
      timelines: { lt3m: 'Within 3 months', '3to12m': 'In 3–12 months', gt12m: 'In more than a year', researching: 'Just researching' },
      budget: 'Budget',
      budgets: { lt250k: 'Up to €250,000', '250to500k': '€250,000–500,000', '500kto1m': '€500,000–1 million', '1to3m': '€1–3 million', gt3m: 'Over €3 million' },
      choose: 'Choose',
      tradeIn: 'A boat to trade in?',
      yes: 'Yes',
      no: 'No',
      tradeInBoat: 'Make and model (optional)',
      submit: 'Send',
      sending: 'Sending…',
      thanks: 'Thank you — your advisor will have this before the call.',
      error: 'This did not go through, but your enquiry has. Your advisor can ask on the call.',
    },
  },
  pl: {
    intent: { legend: 'Chcę', offer: 'Otrzymać ofertę', viewing: 'Obejrzeć jacht lub popłynąć próbnie', financing: 'Poznać opcje finansowania' },
    viewed: { label: 'Oglądane jachty', hint: 'Zobaczy je Twój doradca — usuń te, które Cię nie interesują.', remove: 'Usuń {name}' },
    step2: {
      heading: 'Pomóż doradcy się przygotować',
      body: 'Nieobowiązkowe — kilka odpowiedzi to lepsza pierwsza rozmowa.',
      country: 'Gdzie jacht będzie stacjonował?',
      countryNone: 'Kraj',
      timeline: 'Kiedy planujesz zakup?',
      timelines: { lt3m: 'W ciągu 3 miesięcy', '3to12m': 'Za 3–12 miesięcy', gt12m: 'Za ponad rok', researching: 'Na razie się rozglądam' },
      budget: 'Budżet',
      budgets: { lt250k: 'Do 250 000 €', '250to500k': '250 000–500 000 €', '500kto1m': '500 000 € – 1 mln €', '1to3m': '1–3 mln €', gt3m: 'Ponad 3 mln €' },
      choose: 'Wybierz',
      tradeIn: 'Łódź w rozliczeniu?',
      yes: 'Tak',
      no: 'Nie',
      tradeInBoat: 'Marka i model (opcjonalnie)',
      submit: 'Wyślij',
      sending: 'Wysyłanie…',
      thanks: 'Dziękujemy — doradca będzie to wiedział przed rozmową.',
      error: 'Nie udało się tego wysłać, ale Twoje zapytanie dotarło. Doradca zapyta o to w rozmowie.',
    },
  },
  es: {
    intent: { legend: 'Quiero', offer: 'Recibir una oferta', viewing: 'Ver el yate o hacer una prueba de navegación', financing: 'Conocer las opciones de financiación' },
    viewed: { label: 'Yates que ha consultado', hint: 'Su asesor los verá: elimine los que no le interesen.', remove: 'Eliminar {name}' },
    step2: {
      heading: 'Ayude a su asesor a prepararse',
      body: 'Opcional: unas pocas respuestas hacen la primera conversación más útil.',
      country: '¿Dónde tendrá el yate?',
      countryNone: 'País',
      timeline: '¿Cuándo piensa comprar?',
      timelines: { lt3m: 'En los próximos 3 meses', '3to12m': 'En 3–12 meses', gt12m: 'En más de un año', researching: 'Solo me estoy informando' },
      budget: 'Presupuesto',
      budgets: { lt250k: 'Hasta 250.000 €', '250to500k': '250.000–500.000 €', '500kto1m': '500.000 € – 1 millón €', '1to3m': '1–3 millones €', gt3m: 'Más de 3 millones €' },
      choose: 'Elija',
      tradeIn: '¿Entrega una embarcación a cambio?',
      yes: 'Sí',
      no: 'No',
      tradeInBoat: 'Marca y modelo (opcional)',
      submit: 'Enviar',
      sending: 'Enviando…',
      thanks: 'Gracias: su asesor lo sabrá antes de la llamada.',
      error: 'No se ha podido enviar, pero su consulta sí ha llegado. Su asesor se lo preguntará en la llamada.',
    },
  },
  it: {
    intent: { legend: 'Vorrei', offer: 'Ricevere un’offerta', viewing: 'Vedere lo yacht o fare una prova in mare', financing: 'Conoscere le opzioni di finanziamento' },
    viewed: { label: 'Yacht che hai visto', hint: 'Il tuo consulente li vedrà: rimuovi quelli che non ti interessano.', remove: 'Rimuovi {name}' },
    step2: {
      heading: 'Aiuta il tuo consulente a prepararsi',
      body: 'Facoltativo: poche risposte rendono più utile la prima conversazione.',
      country: 'Dove terrai lo yacht?',
      countryNone: 'Paese',
      timeline: 'Quando pensi di acquistare?',
      timelines: { lt3m: 'Entro 3 mesi', '3to12m': 'Tra 3 e 12 mesi', gt12m: 'Tra più di un anno', researching: 'Mi sto solo informando' },
      budget: 'Budget',
      budgets: { lt250k: 'Fino a 250.000 €', '250to500k': '250.000–500.000 €', '500kto1m': '500.000 € – 1 milione €', '1to3m': '1–3 milioni €', gt3m: 'Oltre 3 milioni €' },
      choose: 'Scegli',
      tradeIn: 'Una barca in permuta?',
      yes: 'Sì',
      no: 'No',
      tradeInBoat: 'Marca e modello (facoltativo)',
      submit: 'Invia',
      sending: 'Invio in corso…',
      thanks: 'Grazie: il tuo consulente lo saprà prima della chiamata.',
      error: 'Non è stato possibile inviarlo, ma la tua richiesta è arrivata. Il consulente te lo chiederà durante la chiamata.',
    },
  },
};
