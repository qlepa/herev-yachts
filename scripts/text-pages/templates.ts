// Privacy and cookie policy TEMPLATES for scripts/seed-text-pages.ts.
// They describe how this site actually processes data (enquiry form →
// Pipedrive + e-mail via Resend → a Herev advisor → with consent, the official
// dealer of the brand; optional step 2; viewed yachts and GA4 only after
// consent — src/lib/consent.ts, src/lib/viewed.ts; Turnstile; Vercel). Not legal advice: [■ …]
// marks what the client and their lawyer must fill in or confirm before
// publishing. Keep the four languages in step when editing.

import type { Locale } from '../../src/lib/i18n';

export type Block =
  | { type: 'h2' | 'h3' | 'p'; text: string }
  | { type: 'list'; items: string[] };

interface Template {
  title: string;
  slug: string;
  body: Block[];
}

const h2 = (text: string): Block => ({ type: 'h2', text });
const p = (text: string): Block => ({ type: 'p', text });
const list = (...items: string[]): Block => ({ type: 'list', items });

const privacy: Record<Locale, Template> = {
  en: {
    title: 'Privacy policy',
    slug: 'privacy-policy',
    body: [
      p('This policy explains how Herev handles personal data when you visit herev.com and when you send us an enquiry. We collect only what we need for our advisor to answer you and, with your consent, to put you in touch with the right official dealer.'),
      h2('Who is responsible for your data'),
      p('The controller of your personal data is [■ full company name, registered address, company registration number]. You can reach us about anything related to your data at [■ privacy e-mail address].'),
      h2('What data we process'),
      list(
        'Enquiry form: your name, e-mail address and/or phone number, your message, the brand or yacht you are interested in, what you are asking for (an offer, a viewing or sea trial, financing), whether you are interested in a unit available now, and the yachts you compared.',
        'Optional answers after sending (only if you give them): the country where you would keep the yacht, when you plan to buy, your budget range and a boat you would trade in.',
        'Yachts you viewed (only with your consent to remember them): the list shown in the form, from which you can remove any yacht before sending.',
        'Newsletter (only if you subscribe and confirm): your e-mail address, the language and the date of your consent.',
        'Context of the enquiry: the page and language you sent it from and, if you arrived from a campaign, its source, medium and name (utm parameters).',
        'Your consent: the wording of the consent you ticked and when you gave it.',
        'Technical data: your IP address and browser details, processed by our hosting provider and by the anti-spam check on the form.',
        'Analytics data (only with your consent): how you use the site, collected by Google Analytics — see our cookie policy.',
      ),
      h2('Why we process it and on what legal basis'),
      list(
        'For a Herev advisor to answer your enquiry and help you choose — steps taken at your request before entering into a contract (Art. 6(1)(b) GDPR).',
        'To pass your enquiry to the official dealer of the brand concerned, so that they can prepare an offer, a viewing or a sea trial — your consent given in the form (Art. 6(1)(a) GDPR), which you can withdraw at any time.',
        'To show our advisor the yachts you viewed — your consent to remember them (Art. 6(1)(a) GDPR), given in the cookie settings and withdrawable there at any time.',
        'To send you the newsletter (new models, yachts available now, new articles; at most once a month) — your consent (Art. 6(1)(a) GDPR), confirmed by e-mail and withdrawable with the link in every issue.',
        'To protect the site and the form against spam and abuse — our legitimate interest (Art. 6(1)(f) GDPR).',
        'To measure and improve the site with Google Analytics — your consent (Art. 6(1)(a) GDPR), which you can withdraw at any time.',
        'To establish, exercise or defend legal claims — our legitimate interest (Art. 6(1)(f) GDPR).',
      ),
      h2('Who receives your data'),
      p('With your consent, our advisor passes your enquiry to the official dealer of the brand concerned (Galeon, Parker, Saxdor, De Antonio or Chris-Craft) — the dealers are listed on our dealer network page [■ confirm: each dealer is a separate controller]. We also use service providers who process data on our behalf and under our instructions:'),
      list(
        'Vercel Inc. — website hosting.',
        'Pipedrive OÜ — customer relationship management (where enquiries are recorded).',
        'Resend (Plus Five Five, Inc.) — sending the enquiry notification and your confirmation e-mail.',
        'Brevo (Sendinblue SAS, France) — newsletter sign-up confirmation and sending, only if you subscribe.',
        'Cloudflare, Inc. — Turnstile anti-spam check on the form.',
        'Google Ireland Ltd — Google Analytics, only if you consent.',
      ),
      h2('Transfers outside the European Economic Area'),
      p('Some of these providers are based in the United States or use sub-processors there. Such transfers rely on the EU–US Data Privacy Framework or on the European Commission’s standard contractual clauses. [■ confirm for each provider]'),
      h2('How long we keep it'),
      p('We keep enquiry data for [■ 24 months] after our last contact with you, unless it becomes part of a contract, in which case we keep it for as long as the law requires. Google Analytics data is kept for [■ 14 months].'),
      h2('Your rights'),
      p('You have the right to access your data, to have it corrected or erased, to restrict its processing, to data portability and to object to processing based on our legitimate interest. Where we rely on your consent, you can withdraw it at any time without affecting what was done before. To exercise any of these rights, write to [■ privacy e-mail address]. You also have the right to lodge a complaint with a data protection authority — in Poland, the President of the Personal Data Protection Office (UODO), ul. Stawki 2, 00-193 Warsaw [■ adjust to the controller’s country].'),
      h2('Is providing data required'),
      p('No. Sending an enquiry is voluntary, but without contact details we cannot answer it. We do not make decisions about you by automated means, including profiling.'),
      h2('Changes to this policy'),
      p('We will update this page when the way we process data changes. The date of the latest version is shown at the top.'),
    ],
  },
  pl: {
    title: 'Polityka prywatności',
    slug: 'polityka-prywatnosci',
    body: [
      p('Ta polityka wyjaśnia, jak Herev przetwarza dane osobowe podczas wizyty na herev.com i po wysłaniu zapytania. Zbieramy tylko to, czego potrzebuje nasz doradca, żeby Ci odpowiedzieć, i — za Twoją zgodą — skontaktować Cię z właściwym oficjalnym dealerem.'),
      h2('Kto odpowiada za Twoje dane'),
      p('Administratorem Twoich danych osobowych jest [■ pełna nazwa firmy, adres siedziby, KRS/NIP]. We wszystkich sprawach dotyczących danych możesz pisać na adres [■ e-mail w sprawach prywatności].'),
      h2('Jakie dane przetwarzamy'),
      list(
        'Formularz zapytania: imię i nazwisko, adres e-mail i/lub numer telefonu, treść wiadomości, marka lub jacht, którym się interesujesz, o co pytasz (oferta, oglądanie lub próbne pływanie, finansowanie), zainteresowanie egzemplarzem dostępnym od ręki oraz porównywane jachty.',
        'Odpowiedzi po wysłaniu zapytania (tylko jeśli je podasz): kraj, w którym jacht będzie stacjonował, planowany termin zakupu, przedział budżetu i łódź w rozliczeniu.',
        'Oglądane jachty (tylko za zgodą na ich zapamiętywanie): lista pokazana w formularzu, z której przed wysłaniem możesz usunąć dowolny jacht.',
        'Newsletter (tylko jeśli się zapiszesz i potwierdzisz zapis): adres e-mail, język i data wyrażenia zgody.',
        'Kontekst zapytania: strona i język, z których je wysłano, a jeśli trafiłeś do nas z kampanii — jej źródło, medium i nazwa (parametry utm).',
        'Twoja zgoda: treść zaznaczonej zgody i moment jej wyrażenia.',
        'Dane techniczne: adres IP i informacje o przeglądarce, przetwarzane przez dostawcę hostingu i przez zabezpieczenie formularza przed spamem.',
        'Dane analityczne (tylko za Twoją zgodą): sposób korzystania ze strony, zbierany przez Google Analytics — szczegóły w polityce cookies.',
      ),
      h2('Po co przetwarzamy dane i na jakiej podstawie'),
      list(
        'Żeby doradca Herev odpowiedział na zapytanie i pomógł w wyborze — działania podejmowane na Twoje żądanie przed zawarciem umowy (art. 6 ust. 1 lit. b RODO).',
        'Żeby przekazać zapytanie oficjalnemu dealerowi danej marki, który przygotuje ofertę, oglądanie lub próbne pływanie — Twoja zgoda wyrażona w formularzu (art. 6 ust. 1 lit. a RODO), którą możesz w każdej chwili wycofać.',
        'Żeby pokazać doradcy jachty, które oglądałeś — Twoja zgoda na ich zapamiętywanie (art. 6 ust. 1 lit. a RODO), wyrażona w ustawieniach cookies i tam w każdej chwili do wycofania.',
        'Żeby wysyłać Ci newsletter (nowe modele, jachty od ręki, nowe artykuły; najwyżej raz w miesiącu) — Twoja zgoda (art. 6 ust. 1 lit. a RODO), potwierdzona e-mailem, którą wycofasz linkiem w każdym wydaniu.',
        'Żeby chronić stronę i formularz przed spamem i nadużyciami — nasz prawnie uzasadniony interes (art. 6 ust. 1 lit. f RODO).',
        'Żeby mierzyć i ulepszać stronę za pomocą Google Analytics — Twoja zgoda (art. 6 ust. 1 lit. a RODO), którą możesz w każdej chwili wycofać.',
        'Żeby ustalić, dochodzić lub bronić roszczeń — nasz prawnie uzasadniony interes (art. 6 ust. 1 lit. f RODO).',
      ),
      h2('Komu przekazujemy dane'),
      p('Za Twoją zgodą doradca przekazuje zapytanie oficjalnemu dealerowi danej marki (Galeon, Parker, Saxdor, De Antonio lub Chris-Craft) — listę dealerów znajdziesz na stronie sieci dealerskiej [■ potwierdzić: każdy dealer jest odrębnym administratorem]. Korzystamy też z usługodawców, którzy przetwarzają dane w naszym imieniu i na nasze polecenie:'),
      list(
        'Vercel Inc. — hosting strony.',
        'Pipedrive OÜ — system CRM, w którym rejestrujemy zapytania.',
        'Resend (Plus Five Five, Inc.) — wysyłka powiadomienia o zapytaniu i potwierdzenia do Ciebie.',
        'Brevo (Sendinblue SAS, Francja) — potwierdzenie zapisu i wysyłka newslettera, tylko jeśli się zapiszesz.',
        'Cloudflare, Inc. — zabezpieczenie formularza przed spamem (Turnstile).',
        'Google Ireland Ltd — Google Analytics, tylko jeśli wyrazisz zgodę.',
      ),
      h2('Przekazywanie danych poza Europejski Obszar Gospodarczy'),
      p('Część usługodawców ma siedzibę w Stanach Zjednoczonych albo korzysta tam z podwykonawców. Takie przekazanie opiera się na programie EU–US Data Privacy Framework lub na standardowych klauzulach umownych Komisji Europejskiej. [■ potwierdzić dla każdego usługodawcy]'),
      h2('Jak długo przechowujemy dane'),
      p('Dane z zapytania przechowujemy przez [■ 24 miesiące] od ostatniego kontaktu, chyba że staną się częścią umowy — wtedy tak długo, jak wymagają tego przepisy. Dane w Google Analytics przechowujemy przez [■ 14 miesięcy].'),
      h2('Twoje prawa'),
      p('Masz prawo dostępu do swoich danych, ich sprostowania, usunięcia i ograniczenia przetwarzania, prawo do przenoszenia danych oraz prawo sprzeciwu wobec przetwarzania opartego na naszym prawnie uzasadnionym interesie. Zgodę możesz wycofać w każdej chwili — nie wpływa to na zgodność z prawem wcześniejszego przetwarzania. Aby skorzystać z tych praw, napisz na [■ e-mail w sprawach prywatności]. Masz też prawo wnieść skargę do Prezesa Urzędu Ochrony Danych Osobowych, ul. Stawki 2, 00-193 Warszawa.'),
      h2('Czy podanie danych jest obowiązkowe'),
      p('Nie. Wysłanie zapytania jest dobrowolne, ale bez danych kontaktowych nie możemy na nie odpowiedzieć. Nie podejmujemy wobec Ciebie decyzji w sposób zautomatyzowany, w tym nie profilujemy.'),
      h2('Zmiany polityki'),
      p('Zaktualizujemy tę stronę, gdy zmieni się sposób przetwarzania danych. Data najnowszej wersji jest podana na górze.'),
    ],
  },
  es: {
    title: 'Política de privacidad',
    slug: 'politica-de-privacidad',
    body: [
      p('Esta política explica cómo Herev trata los datos personales cuando visita herev.com y cuando nos envía una consulta. Solo recogemos lo necesario para que nuestro asesor le responda y, con su consentimiento, ponerle en contacto con el concesionario oficial adecuado.'),
      h2('Responsable del tratamiento'),
      p('El responsable del tratamiento de sus datos personales es [■ denominación social completa, domicilio social, número de registro]. Puede escribirnos sobre cualquier cuestión relativa a sus datos a [■ correo electrónico de privacidad].'),
      h2('Qué datos tratamos'),
      list(
        'Formulario de consulta: su nombre, correo electrónico y/o teléfono, su mensaje, la marca o el yate que le interesa, lo que solicita (una oferta, una visita o prueba de mar, financiación), si le interesa una unidad disponible de inmediato, y los yates que ha comparado.',
        'Respuestas opcionales tras el envío (solo si las facilita): el país donde tendría el yate, cuándo piensa comprar, su rango de presupuesto y una embarcación que entregaría a cambio.',
        'Yates que ha consultado (solo con su consentimiento para recordarlos): la lista que se muestra en el formulario, de la que puede eliminar cualquier yate antes de enviarlo.',
        'Boletín (solo si se suscribe y lo confirma): su correo electrónico, el idioma y la fecha de su consentimiento.',
        'Contexto de la consulta: la página y el idioma desde los que la envió y, si llegó desde una campaña, su origen, medio y nombre (parámetros utm).',
        'Su consentimiento: el texto del consentimiento que marcó y el momento en que lo dio.',
        'Datos técnicos: su dirección IP y datos del navegador, tratados por nuestro proveedor de alojamiento y por la protección antispam del formulario.',
        'Datos analíticos (solo con su consentimiento): cómo utiliza el sitio, recogidos por Google Analytics — véase la política de cookies.',
      ),
      h2('Finalidades y base jurídica'),
      list(
        'Que un asesor de Herev responda a su consulta y le ayude a elegir — medidas precontractuales adoptadas a petición suya (art. 6.1.b RGPD).',
        'Transmitir su consulta al concesionario oficial de la marca correspondiente, para que prepare una oferta, una visita o una prueba de mar — su consentimiento otorgado en el formulario (art. 6.1.a RGPD), que puede retirar en cualquier momento.',
        'Mostrar a nuestro asesor los yates que ha consultado — su consentimiento para recordarlos (art. 6.1.a RGPD), otorgado en la configuración de cookies y revocable allí en cualquier momento.',
        'Enviarle el boletín (nuevos modelos, yates disponibles ya, nuevos artículos; como máximo una vez al mes) — su consentimiento (art. 6.1.a RGPD), confirmado por correo electrónico y revocable con el enlace de cada envío.',
        'Proteger el sitio y el formulario frente al spam y los abusos — nuestro interés legítimo (art. 6.1.f RGPD).',
        'Medir y mejorar el sitio con Google Analytics — su consentimiento (art. 6.1.a RGPD), que puede retirar en cualquier momento.',
        'Formular, ejercer o defender reclamaciones — nuestro interés legítimo (art. 6.1.f RGPD).',
      ),
      h2('Destinatarios'),
      p('Con su consentimiento, nuestro asesor transmite su consulta al concesionario oficial de la marca correspondiente (Galeon, Parker, Saxdor, De Antonio o Chris-Craft); los concesionarios figuran en la página de nuestra red [■ confirmar: cada concesionario es un responsable independiente]. También recurrimos a proveedores que tratan datos por nuestra cuenta y siguiendo nuestras instrucciones:'),
      list(
        'Vercel Inc. — alojamiento del sitio web.',
        'Pipedrive OÜ — gestión de clientes (CRM), donde se registran las consultas.',
        'Resend (Plus Five Five, Inc.) — envío de la notificación de la consulta y de su correo de confirmación.',
        'Brevo (Sendinblue SAS, Francia) — confirmación de la suscripción y envío del boletín, solo si se suscribe.',
        'Cloudflare, Inc. — protección antispam Turnstile del formulario.',
        'Google Ireland Ltd — Google Analytics, solo si da su consentimiento.',
      ),
      h2('Transferencias fuera del Espacio Económico Europeo'),
      p('Algunos de estos proveedores están establecidos en Estados Unidos o utilizan allí subencargados. Estas transferencias se basan en el Marco de Privacidad de Datos UE-EE. UU. o en las cláusulas contractuales tipo de la Comisión Europea. [■ confirmar para cada proveedor]'),
      h2('Plazo de conservación'),
      p('Conservamos los datos de la consulta durante [■ 24 meses] desde nuestro último contacto, salvo que pasen a formar parte de un contrato, en cuyo caso los conservamos el tiempo que exija la ley. Los datos de Google Analytics se conservan durante [■ 14 meses].'),
      h2('Sus derechos'),
      p('Tiene derecho de acceso, rectificación y supresión de sus datos, a la limitación del tratamiento, a la portabilidad y a oponerse al tratamiento basado en nuestro interés legítimo. Cuando el tratamiento se basa en su consentimiento, puede retirarlo en cualquier momento sin que ello afecte a la licitud del tratamiento anterior. Para ejercer estos derechos, escriba a [■ correo electrónico de privacidad]. También puede presentar una reclamación ante una autoridad de protección de datos — en España, la Agencia Española de Protección de Datos (www.aepd.es) [■ ajustar al país del responsable].'),
      h2('¿Es obligatorio facilitar los datos?'),
      p('No. Enviar una consulta es voluntario, pero sin datos de contacto no podemos responderle. No tomamos decisiones automatizadas sobre usted, incluida la elaboración de perfiles.'),
      h2('Cambios en esta política'),
      p('Actualizaremos esta página cuando cambie la forma en que tratamos los datos. La fecha de la última versión figura en la parte superior.'),
    ],
  },
  it: {
    title: 'Informativa sulla privacy',
    slug: 'informativa-privacy',
    body: [
      p('Questa informativa spiega come Herev tratta i dati personali quando visiti herev.com e quando ci invii una richiesta. Raccogliamo solo ciò che serve al nostro consulente per risponderti e, con il tuo consenso, per metterti in contatto con il concessionario ufficiale giusto.'),
      h2('Titolare del trattamento'),
      p('Il titolare del trattamento dei tuoi dati personali è [■ ragione sociale completa, sede legale, numero di registrazione]. Per qualsiasi questione relativa ai tuoi dati puoi scriverci a [■ e-mail privacy].'),
      h2('Quali dati trattiamo'),
      list(
        'Modulo di richiesta: nome, indirizzo e-mail e/o numero di telefono, il tuo messaggio, il marchio o lo yacht che ti interessa, cosa chiedi (un’offerta, una visita o una prova in mare, un finanziamento), l’interesse per un’unità disponibile subito e gli yacht che hai confrontato.',
        'Risposte facoltative dopo l’invio (solo se le fornisci): il paese in cui terresti lo yacht, quando pensi di acquistare, la fascia di budget e una barca da dare in permuta.',
        'Yacht che hai visto (solo con il consenso a ricordarli): l’elenco mostrato nel modulo, da cui puoi rimuovere qualsiasi yacht prima dell’invio.',
        'Newsletter (solo se ti iscrivi e confermi): indirizzo e-mail, lingua e data del consenso.',
        'Contesto della richiesta: la pagina e la lingua da cui l’hai inviata e, se sei arrivato da una campagna, la sua sorgente, il mezzo e il nome (parametri utm).',
        'Il tuo consenso: il testo del consenso che hai selezionato e il momento in cui l’hai dato.',
        'Dati tecnici: indirizzo IP e informazioni sul browser, trattati dal nostro fornitore di hosting e dalla protezione antispam del modulo.',
        'Dati analitici (solo con il tuo consenso): come utilizzi il sito, raccolti da Google Analytics — vedi la cookie policy.',
      ),
      h2('Finalità e base giuridica'),
      list(
        'Permettere a un consulente Herev di rispondere alla tua richiesta e aiutarti a scegliere — misure precontrattuali adottate su tua richiesta (art. 6, par. 1, lett. b GDPR).',
        'Trasmettere la richiesta al concessionario ufficiale del marchio interessato, perché prepari un’offerta, una visita o una prova in mare — il tuo consenso espresso nel modulo (art. 6, par. 1, lett. a GDPR), che puoi revocare in qualsiasi momento.',
        'Mostrare al nostro consulente gli yacht che hai visto — il tuo consenso a ricordarli (art. 6, par. 1, lett. a GDPR), espresso nelle impostazioni cookie e lì revocabile in qualsiasi momento.',
        'Inviarti la newsletter (nuovi modelli, yacht disponibili subito, nuovi articoli; al massimo una volta al mese) — il tuo consenso (art. 6, par. 1, lett. a GDPR), confermato via e-mail e revocabile con il link in ogni invio.',
        'Proteggere il sito e il modulo da spam e abusi — nostro legittimo interesse (art. 6, par. 1, lett. f GDPR).',
        'Misurare e migliorare il sito con Google Analytics — il tuo consenso (art. 6, par. 1, lett. a GDPR), che puoi revocare in qualsiasi momento.',
        'Accertare, esercitare o difendere un diritto in sede giudiziaria — nostro legittimo interesse (art. 6, par. 1, lett. f GDPR).',
      ),
      h2('Destinatari'),
      p('Con il tuo consenso, il nostro consulente trasmette la richiesta al concessionario ufficiale del marchio interessato (Galeon, Parker, Saxdor, De Antonio o Chris-Craft); i concessionari sono elencati nella pagina della nostra rete [■ confermare: ogni concessionario è un titolare autonomo]. Ci avvaliamo inoltre di fornitori che trattano i dati per nostro conto e secondo le nostre istruzioni:'),
      list(
        'Vercel Inc. — hosting del sito.',
        'Pipedrive OÜ — gestione clienti (CRM), dove vengono registrate le richieste.',
        'Resend (Plus Five Five, Inc.) — invio della notifica della richiesta e della tua e-mail di conferma.',
        'Brevo (Sendinblue SAS, Francia) — conferma dell’iscrizione e invio della newsletter, solo se ti iscrivi.',
        'Cloudflare, Inc. — protezione antispam Turnstile del modulo.',
        'Google Ireland Ltd — Google Analytics, solo con il tuo consenso.',
      ),
      h2('Trasferimenti al di fuori dello Spazio economico europeo'),
      p('Alcuni di questi fornitori hanno sede negli Stati Uniti o vi utilizzano sub-responsabili. Tali trasferimenti si basano sul Data Privacy Framework UE-USA o sulle clausole contrattuali tipo della Commissione europea. [■ confermare per ciascun fornitore]'),
      h2('Per quanto tempo conserviamo i dati'),
      p('Conserviamo i dati della richiesta per [■ 24 mesi] dall’ultimo contatto, salvo che diventino parte di un contratto: in tal caso li conserviamo per il tempo richiesto dalla legge. I dati di Google Analytics sono conservati per [■ 14 mesi].'),
      h2('I tuoi diritti'),
      p('Hai il diritto di accedere ai tuoi dati, di ottenerne la rettifica o la cancellazione, la limitazione del trattamento, la portabilità e di opporti al trattamento basato sul nostro legittimo interesse. Se il trattamento si basa sul consenso, puoi revocarlo in qualsiasi momento senza pregiudicare la liceità del trattamento precedente. Per esercitare questi diritti scrivi a [■ e-mail privacy]. Hai inoltre il diritto di proporre reclamo a un’autorità di controllo — in Italia, il Garante per la protezione dei dati personali (www.garanteprivacy.it) [■ adeguare al paese del titolare].'),
      h2('Il conferimento dei dati è obbligatorio?'),
      p('No. L’invio di una richiesta è facoltativo, ma senza dati di contatto non possiamo risponderti. Non adottiamo decisioni basate unicamente su trattamenti automatizzati, compresa la profilazione.'),
      h2('Modifiche all’informativa'),
      p('Aggiorneremo questa pagina quando cambierà il modo in cui trattiamo i dati. La data dell’ultima versione è indicata in alto.'),
    ],
  },
};

const cookies: Record<Locale, Template> = {
  en: {
    title: 'Cookie policy',
    slug: 'cookie-policy',
    body: [
      p('Cookies are small files a website stores in your browser; similar technologies, such as local storage, work the same way. This page lists what herev.com stores and why.'),
      h2('Strictly necessary — always on'),
      p('These make the site work and cannot be switched off. They do not identify you.'),
      list(
        'herev-consent (local storage, until you change it) — remembers your choices about the optional categories below.',
        'herev-utm (session storage, until you close the tab) — remembers the campaign you came from so it can be attached to your enquiry.',
        'Cloudflare Turnstile — the anti-spam check on the enquiry form may store technical data needed to tell people from bots.',
        'Mapbox — the map on the dealer network page may store technical data needed to display it.',
      ),
      h2('Remembering the yachts you view — only with your consent'),
      list(
        'herev-viewed (local storage, until you withdraw consent) — the last 10 yachts you viewed on herev.com. It stays in your browser unless you send an enquiry: then the list appears in the form, you can remove any yacht, and the rest goes to your advisor. Withdrawing consent deletes it.',
      ),
      h2('Analytics — only with your consent'),
      p('If you accept analytics cookies, Google Analytics 4 (Google Ireland Ltd) measures how the site is used, for example which pages are visited and whether enquiries are sent. Until you accept, nothing is loaded from Google.'),
      list(
        '_ga — distinguishes visitors; expires after 2 years.',
        '_ga_[■ measurement ID] — keeps the state of the visit; expires after 2 years.',
      ),
      h2('How to change your choice'),
      p('Use “Cookie settings” at the bottom of any page to accept or reject each optional category at any time; rejecting analytics removes the Google Analytics cookies, rejecting the list of viewed yachts deletes it. You can also delete or block cookies in your browser settings. More about how we process personal data: see our privacy policy.'),
      h2('Contact'),
      p('Questions about cookies: [■ privacy e-mail address].'),
    ],
  },
  pl: {
    title: 'Polityka cookies',
    slug: 'polityka-cookies',
    body: [
      p('Pliki cookie to małe pliki, które strona zapisuje w Twojej przeglądarce; podobnie działają inne technologie, np. pamięć lokalna przeglądarki. Ta strona wymienia, co zapisuje herev.com i po co.'),
      h2('Niezbędne — zawsze włączone'),
      p('Bez nich strona nie działa, dlatego nie można ich wyłączyć. Nie identyfikują Cię.'),
      list(
        'herev-consent (pamięć lokalna, do czasu zmiany) — zapamiętuje Twoje decyzje w sprawie opcjonalnych kategorii opisanych niżej.',
        'herev-utm (pamięć sesji, do zamknięcia karty) — zapamiętuje kampanię, z której trafiłeś na stronę, żeby dołączyć ją do zapytania.',
        'Cloudflare Turnstile — zabezpieczenie formularza przed spamem może zapisywać dane techniczne potrzebne, by odróżnić człowieka od bota.',
        'Mapbox — mapa na stronie sieci dealerskiej może zapisywać dane techniczne potrzebne do jej wyświetlenia.',
      ),
      h2('Zapamiętywanie oglądanych jachtów — tylko za Twoją zgodą'),
      list(
        'herev-viewed (pamięć lokalna, do wycofania zgody) — ostatnie 10 jachtów oglądanych na herev.com. Lista zostaje w Twojej przeglądarce, chyba że wyślesz zapytanie: wtedy pojawia się w formularzu, możesz usunąć dowolny jacht, a reszta trafia do Twojego doradcy. Wycofanie zgody usuwa listę.',
      ),
      h2('Analityczne — tylko za Twoją zgodą'),
      p('Jeśli zaakceptujesz cookies analityczne, Google Analytics 4 (Google Ireland Ltd) mierzy, jak korzystasz ze strony, np. które podstrony są odwiedzane i czy wysyłane są zapytania. Dopóki nie wyrazisz zgody, nic nie jest pobierane z serwerów Google.'),
      list(
        '_ga — odróżnia odwiedzających; wygasa po 2 latach.',
        '_ga_[■ identyfikator usługi] — przechowuje stan wizyty; wygasa po 2 latach.',
      ),
      h2('Jak zmienić decyzję'),
      p('Skorzystaj z „Ustawień cookies” na dole każdej strony, żeby w dowolnej chwili zaakceptować lub odrzucić każdą z opcjonalnych kategorii; odrzucenie analityki usuwa pliki Google Analytics, a odrzucenie listy oglądanych jachtów ją kasuje. Cookies możesz też usuwać lub blokować w ustawieniach przeglądarki. O tym, jak przetwarzamy dane osobowe, piszemy w polityce prywatności.'),
      h2('Kontakt'),
      p('Pytania o cookies: [■ e-mail w sprawach prywatności].'),
    ],
  },
  es: {
    title: 'Política de cookies',
    slug: 'politica-de-cookies',
    body: [
      p('Las cookies son pequeños archivos que un sitio web guarda en su navegador; otras tecnologías similares, como el almacenamiento local, funcionan del mismo modo. Esta página indica qué guarda herev.com y para qué.'),
      h2('Estrictamente necesarias — siempre activas'),
      p('Permiten que el sitio funcione y no pueden desactivarse. No le identifican.'),
      list(
        'herev-consent (almacenamiento local, hasta que lo cambie) — recuerda sus decisiones sobre las categorías opcionales que se describen a continuación.',
        'herev-utm (almacenamiento de sesión, hasta cerrar la pestaña) — recuerda la campaña de la que procede para adjuntarla a su consulta.',
        'Cloudflare Turnstile — la protección antispam del formulario puede guardar datos técnicos necesarios para distinguir personas de bots.',
        'Mapbox — el mapa de la página de la red de concesionarios puede guardar datos técnicos necesarios para mostrarlo.',
      ),
      h2('Recordar los yates que consulta — solo con su consentimiento'),
      list(
        'herev-viewed (almacenamiento local, hasta que retire el consentimiento) — los últimos 10 yates que ha consultado en herev.com. Permanece en su navegador salvo que envíe una consulta: entonces la lista aparece en el formulario, puede eliminar cualquier yate y el resto llega a su asesor. Retirar el consentimiento la borra.',
      ),
      h2('Analíticas — solo con su consentimiento'),
      p('Si acepta las cookies analíticas, Google Analytics 4 (Google Ireland Ltd) mide cómo se utiliza el sitio, por ejemplo qué páginas se visitan y si se envían consultas. Hasta que acepte, no se carga nada de Google.'),
      list(
        '_ga — distingue a los visitantes; caduca a los 2 años.',
        '_ga_[■ ID de medición] — conserva el estado de la visita; caduca a los 2 años.',
      ),
      h2('Cómo cambiar su decisión'),
      p('Utilice «Configuración de cookies», al pie de cualquier página, para aceptar o rechazar cada categoría opcional en cualquier momento; al rechazar la analítica se eliminan las cookies de Google Analytics y al rechazar la lista de yates consultados se borra. También puede borrarlas o bloquearlas en la configuración de su navegador. Más información sobre cómo tratamos los datos personales en nuestra política de privacidad.'),
      h2('Contacto'),
      p('Preguntas sobre cookies: [■ correo electrónico de privacidad].'),
    ],
  },
  it: {
    title: 'Cookie policy',
    slug: 'cookie-policy',
    body: [
      p('I cookie sono piccoli file che un sito salva nel tuo browser; tecnologie simili, come la memoria locale, funzionano allo stesso modo. Questa pagina elenca cosa salva herev.com e perché.'),
      h2('Strettamente necessari — sempre attivi'),
      p('Servono al funzionamento del sito e non possono essere disattivati. Non ti identificano.'),
      list(
        'herev-consent (memoria locale, finché non lo modifichi) — ricorda le tue scelte sulle categorie facoltative descritte sotto.',
        'herev-utm (memoria di sessione, fino alla chiusura della scheda) — ricorda la campagna da cui provieni per allegarla alla richiesta.',
        'Cloudflare Turnstile — la protezione antispam del modulo può salvare dati tecnici necessari a distinguere le persone dai bot.',
        'Mapbox — la mappa della pagina della rete di concessionari può salvare dati tecnici necessari a visualizzarla.',
      ),
      h2('Ricordare gli yacht che guardi — solo con il tuo consenso'),
      list(
        'herev-viewed (memoria locale, finché non revochi il consenso) — gli ultimi 10 yacht che hai visto su herev.com. Resta nel tuo browser a meno che tu non invii una richiesta: allora l’elenco compare nel modulo, puoi rimuovere qualsiasi yacht e il resto arriva al tuo consulente. Revocare il consenso lo cancella.',
      ),
      h2('Analitici — solo con il tuo consenso'),
      p('Se accetti i cookie analitici, Google Analytics 4 (Google Ireland Ltd) misura come viene usato il sito, ad esempio quali pagine vengono visitate e se vengono inviate richieste. Finché non accetti, nulla viene caricato da Google.'),
      list(
        '_ga — distingue i visitatori; scade dopo 2 anni.',
        '_ga_[■ ID di misurazione] — conserva lo stato della visita; scade dopo 2 anni.',
      ),
      h2('Come modificare la tua scelta'),
      p('Usa «Impostazioni cookie» in fondo a ogni pagina per accettare o rifiutare ciascuna categoria facoltativa in qualsiasi momento; rifiutare l’analisi elimina i cookie di Google Analytics, rifiutare l’elenco degli yacht visti lo cancella. Puoi anche cancellare o bloccare i cookie nelle impostazioni del browser. Per sapere come trattiamo i dati personali, consulta l’informativa sulla privacy.'),
      h2('Contatti'),
      p('Domande sui cookie: [■ e-mail privacy].'),
    ],
  },
};

export const TEMPLATES = { privacy, cookies };
