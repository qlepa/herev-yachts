import type { Locale } from './i18n';

/**
 * "About Herev" page (A10). Code-only like the other stage-A texts.
 * [■ …] = facts only Tomasz / the client can give — listed in
 * docs/launch-checklist.md; the page must not go public with them.
 */
export interface AboutStrings {
  title: string;
  description: string;
  eyebrow: string;
  heading: string;
  intro: string;
  independence: { eyebrow: string; heading: string; points: Array<{ title: string; body: string }> };
  network: { eyebrow: string; heading: string; body: string; link: string };
  data: { eyebrow: string; heading: string; body: string; link: string };
  company: { eyebrow: string; heading: string; body: string; contact: string };
}

export const aboutStrings: Record<Locale, AboutStrings> = {
  en: {
    title: 'About Herev',
    description: 'Herev is an independent portal for five premium yacht brands: compare them side by side, ask an advisor, meet the official dealer.',
    eyebrow: 'ABOUT HEREV',
    heading: 'Five premium brands. One independent place to choose.',
    intro: 'Herev brings Galeon, Parker, Saxdor, De Antonio and Chris-Craft together so you can compare them honestly, talk to an advisor who knows every model, and meet the official dealer when you are ready.',
    independence: {
      eyebrow: 'INDEPENDENT BY DESIGN',
      heading: 'How we stay on your side.',
      points: [
        { title: 'Every brand side by side', body: 'The comparison tool, the boat finder and our articles treat all five brands the same way — the numbers decide, not the brand.' },
        { title: 'Free for buyers', body: 'Our advice costs you nothing and does not oblige you to anything. [■ How Herev is paid — e.g. by the shipyards or dealers when a sale is made — to be stated here.]' },
        { title: 'Official dealers only', body: 'When you are ready, we introduce you to the official dealer of the brand you choose — the one who sells, delivers and services the yacht.' },
      ],
    },
    network: {
      eyebrow: 'THE NETWORK',
      heading: 'Official dealers wherever you sail.',
      body: '{locations} dealer locations in {countries} countries, listed by the shipyards themselves.',
      link: 'See the dealer network →',
    },
    data: {
      eyebrow: 'YOUR DATA',
      heading: 'Your enquiry, in good hands.',
      body: 'A Herev advisor answers your enquiry. Your details go to a dealer only with the consent you give in the form, and you can withdraw it at any time.',
      link: 'Privacy policy →',
    },
    company: {
      eyebrow: 'WHO WE ARE',
      heading: 'The company behind Herev.',
      body: '[■ Company name, registered address, registration number — and a few words about the people behind Herev.]',
      contact: 'Write to us:',
    },
  },
  pl: {
    title: 'O Herev',
    description: 'Herev to niezależny portal pięciu marek jachtów premium: porównaj je obok siebie, zapytaj doradcę, poznaj oficjalnego dealera.',
    eyebrow: 'O HEREV',
    heading: 'Pięć marek premium. Jedno niezależne miejsce wyboru.',
    intro: 'Herev zbiera Galeona, Parkera, Saxdora, De Antonio i Chris-Crafta w jednym miejscu, żebyś mógł je uczciwie porównać, porozmawiać z doradcą, który zna każdy model, i poznać oficjalnego dealera, gdy będziesz gotów.',
    independence: {
      eyebrow: 'NIEZALEŻNOŚĆ W ZAŁOŻENIU',
      heading: 'Jak pozostajemy po Twojej stronie.',
      points: [
        { title: 'Wszystkie marki obok siebie', body: 'Porównywarka, quiz doboru łodzi i nasze artykuły traktują pięć marek tak samo — decydują liczby, nie marka.' },
        { title: 'Bezpłatnie dla kupujących', body: 'Nasza porada nic Cię nie kosztuje i do niczego nie zobowiązuje. [■ Skąd Herev ma przychody — np. od stoczni lub dealerów przy sprzedaży — do opisania tutaj.]' },
        { title: 'Tylko oficjalni dealerzy', body: 'Gdy będziesz gotów, przedstawimy Cię oficjalnemu dealerowi wybranej marki — temu, który sprzedaje, przekazuje i serwisuje jacht.' },
      ],
    },
    network: {
      eyebrow: 'SIEĆ',
      heading: 'Oficjalni dealerzy tam, gdzie pływasz.',
      body: 'Lokalizacje dealerów: {locations}, kraje: {countries} — z list samych stoczni.',
      link: 'Zobacz sieć dealerów →',
    },
    data: {
      eyebrow: 'TWOJE DANE',
      heading: 'Twoje zapytanie w dobrych rękach.',
      body: 'Na zapytanie odpowiada doradca Herev. Twoje dane trafiają do dealera tylko za zgodą wyrażoną w formularzu, którą możesz w każdej chwili wycofać.',
      link: 'Polityka prywatności →',
    },
    company: {
      eyebrow: 'KIM JESTEŚMY',
      heading: 'Firma, która stoi za Herev.',
      body: '[■ Nazwa firmy, adres siedziby, KRS/NIP — i kilka słów o ludziach stojących za Herev.]',
      contact: 'Napisz do nas:',
    },
  },
  es: {
    title: 'Sobre Herev',
    description: 'Herev es un portal independiente de cinco marcas de yates premium: compáralas lado a lado, pregunta a un asesor y conoce al concesionario oficial.',
    eyebrow: 'SOBRE HEREV',
    heading: 'Cinco marcas premium. Un lugar independiente para elegir.',
    intro: 'Herev reúne Galeon, Parker, Saxdor, De Antonio y Chris-Craft para que puedas compararlas con honestidad, hablar con un asesor que conoce cada modelo y conocer al concesionario oficial cuando estés listo.',
    independence: {
      eyebrow: 'INDEPENDIENTES POR DISEÑO',
      heading: 'Cómo seguimos de tu lado.',
      points: [
        { title: 'Todas las marcas lado a lado', body: 'El comparador, el buscador de barcos y nuestros artículos tratan igual a las cinco marcas: deciden los números, no la marca.' },
        { title: 'Gratis para los compradores', body: 'Nuestro asesoramiento no te cuesta nada ni te compromete a nada. [■ Cómo se financia Herev — por ejemplo, por los astilleros o concesionarios cuando se produce una venta — a indicar aquí.]' },
        { title: 'Solo concesionarios oficiales', body: 'Cuando estés listo, te presentamos al concesionario oficial de la marca que elijas: el que vende, entrega y mantiene el yate.' },
      ],
    },
    network: {
      eyebrow: 'LA RED',
      heading: 'Concesionarios oficiales allí donde navegues.',
      body: 'Ubicaciones de concesionarios: {locations}; países: {countries}, según las listas de los propios astilleros.',
      link: 'Ver la red de concesionarios →',
    },
    data: {
      eyebrow: 'TUS DATOS',
      heading: 'Tu consulta, en buenas manos.',
      body: 'Un asesor de Herev responde a tu consulta. Tus datos llegan a un concesionario solo con el consentimiento que das en el formulario, y puedes retirarlo en cualquier momento.',
      link: 'Política de privacidad →',
    },
    company: {
      eyebrow: 'QUIÉNES SOMOS',
      heading: 'La empresa detrás de Herev.',
      body: '[■ Denominación social, domicilio, número de registro y unas palabras sobre las personas detrás de Herev.]',
      contact: 'Escríbenos:',
    },
  },
  it: {
    title: 'Chi è Herev',
    description: 'Herev è un portale indipendente di cinque marchi di yacht premium: confrontali fianco a fianco, chiedi a un consulente, incontra il concessionario ufficiale.',
    eyebrow: 'CHI È HEREV',
    heading: 'Cinque marchi premium. Un luogo indipendente per scegliere.',
    intro: 'Herev riunisce Galeon, Parker, Saxdor, De Antonio e Chris-Craft perché tu possa confrontarli onestamente, parlare con un consulente che conosce ogni modello e incontrare il concessionario ufficiale quando sei pronto.',
    independence: {
      eyebrow: 'INDIPENDENTI PER SCELTA',
      heading: 'Come restiamo dalla tua parte.',
      points: [
        { title: 'Tutti i marchi a confronto', body: 'Lo strumento di confronto, il quiz e i nostri articoli trattano allo stesso modo i cinque marchi: decidono i numeri, non il marchio.' },
        { title: 'Gratis per chi acquista', body: 'La nostra consulenza non ti costa nulla e non ti impegna a nulla. [■ Come si finanzia Herev — ad esempio dai cantieri o dai concessionari a vendita conclusa — da indicare qui.]' },
        { title: 'Solo concessionari ufficiali', body: 'Quando sei pronto, ti presentiamo il concessionario ufficiale del marchio scelto: quello che vende, consegna e assiste lo yacht.' },
      ],
    },
    network: {
      eyebrow: 'LA RETE',
      heading: 'Concessionari ufficiali ovunque navighi.',
      body: 'Sedi di concessionari: {locations}; paesi: {countries}, secondo gli elenchi dei cantieri stessi.',
      link: 'Vedi la rete di concessionari →',
    },
    data: {
      eyebrow: 'I TUOI DATI',
      heading: 'La tua richiesta, in buone mani.',
      body: 'Un consulente Herev risponde alla tua richiesta. I tuoi dati arrivano a un concessionario solo con il consenso che dai nel modulo, revocabile in qualsiasi momento.',
      link: 'Informativa sulla privacy →',
    },
    company: {
      eyebrow: 'CHI SIAMO',
      heading: "L'azienda dietro Herev.",
      body: '[■ Ragione sociale, sede legale, numero di registrazione e qualche parola sulle persone dietro Herev.]',
      contact: 'Scrivici:',
    },
  },
};
