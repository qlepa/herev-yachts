import type { Locale } from './i18n';

/**
 * Homepage "How it works" (A1): the three steps of the P15 model — compare,
 * ask an advisor, meet the official dealer. Code-only until the homepage
 * document in the CMS gets this section (docs/cms-plan.md inventory).
 */
export interface HowItWorksStrings {
  eyebrow: string;
  heading: string;
  steps: Array<{ title: string; body: string; link: string }>;
}

export const howItWorks: Record<Locale, HowItWorksStrings> = {
  en: {
    eyebrow: 'HOW IT WORKS',
    heading: 'From first idea to the right dealer, in three steps.',
    steps: [
      { title: 'Choose and compare', body: 'Five brands, every model side by side.', link: 'Compare yachts →' },
      { title: 'Ask an advisor', body: 'Free and without obligation — we reply within one working day.', link: 'Send an enquiry →' },
      { title: 'Meet the official dealer', body: 'An offer, a viewing or a sea trial near you.', link: 'See the dealer network →' },
    ],
  },
  pl: {
    eyebrow: 'JAK TO DZIAŁA',
    heading: 'Od pierwszego pomysłu do właściwego dealera — w trzech krokach.',
    steps: [
      { title: 'Wybierz i porównaj', body: 'Pięć marek, każdy model obok siebie.', link: 'Porównaj jachty →' },
      { title: 'Zapytaj doradcę', body: 'Bezpłatnie i bez zobowiązań — odpowiadamy w ciągu dnia roboczego.', link: 'Wyślij zapytanie →' },
      { title: 'Poznaj oficjalnego dealera', body: 'Oferta, oglądanie albo próbne pływanie w pobliżu.', link: 'Zobacz sieć dealerów →' },
    ],
  },
  es: {
    eyebrow: 'CÓMO FUNCIONA',
    heading: 'De la primera idea al concesionario adecuado, en tres pasos.',
    steps: [
      { title: 'Elige y compara', body: 'Cinco marcas, cada modelo lado a lado.', link: 'Comparar yates →' },
      { title: 'Pregunta a un asesor', body: 'Gratis y sin compromiso: respondemos en un día laborable.', link: 'Enviar una consulta →' },
      { title: 'Conoce al concesionario oficial', body: 'Una oferta, una visita o una prueba de mar cerca de ti.', link: 'Ver la red de concesionarios →' },
    ],
  },
  it: {
    eyebrow: 'COME FUNZIONA',
    heading: "Dalla prima idea al concessionario giusto, in tre passi.",
    steps: [
      { title: 'Scegli e confronta', body: 'Cinque marchi, ogni modello a confronto.', link: 'Confronta gli yacht →' },
      { title: 'Chiedi a un consulente', body: 'Gratis e senza impegno: rispondiamo entro un giorno lavorativo.', link: 'Invia una richiesta →' },
      { title: 'Incontra il concessionario ufficiale', body: 'Un’offerta, una visita o una prova in mare vicino a te.', link: 'Vedi la rete di concessionari →' },
    ],
  },
};
