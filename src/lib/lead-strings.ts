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
