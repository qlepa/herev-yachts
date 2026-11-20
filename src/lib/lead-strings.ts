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
  en: { heading: 'The guide is on its way.', body: 'An advisor will send it to your inbox within one working day.' },
  pl: { heading: 'Poradnik jest w drodze.', body: 'Doradca prześle go na Twój adres e-mail w ciągu jednego dnia roboczego.' },
  es: { heading: 'La guía está en camino.', body: 'Un asesor se la enviará por correo electrónico en el plazo de un día laborable.' },
  it: { heading: 'La guida è in arrivo.', body: 'Un consulente te la invierà via e-mail entro un giorno lavorativo.' },
};
