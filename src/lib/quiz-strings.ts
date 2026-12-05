import type { Locale } from './i18n';
import type { QuizAnswers, QuizQuestion } from './quiz';

/** Boat finder texts (A7). Code-only, like the other texts added in stage A (docs/cms-plan.md inventory). */
export interface QuizStrings {
  eyebrow: string;
  heading: string;
  subheading: string;
  progress: string; // "{n}" of "{total}"
  back: string;
  restart: string;
  questions: { [Q in QuizQuestion]: { title: string; options: Record<QuizAnswers[Q], string> } };
  resultEyebrow: string;
  resultHeading: string;
  resultBody: string;
  viewYacht: string;
  compareAll: string;
  leadHeading: string;
  leadBody: string;
  leadCta: string;
  /** Entry links elsewhere on the site. */
  entryPrompt: string;
  entryLink: string;
}

export const quizStrings: Record<Locale, QuizStrings> = {
  en: {
    eyebrow: 'BOAT FINDER',
    heading: 'Which yacht suits you?',
    subheading: 'Five questions, one minute — and three models from our five brands that fit how you want to use the water.',
    progress: 'Question {n} of {total}',
    back: '← Back',
    restart: 'Start again',
    questions: {
      use: { title: 'How will you mostly use the boat?', options: { day: 'Day trips and swimming', weekend: 'Weekends with nights aboard', cruising: 'Longer cruises, a week or more' } },
      people: { title: 'How many people will usually be aboard?', options: { few: '2–4', family: '5–8', group: '9 or more' } },
      waters: { title: 'Where will you sail?', options: { lakes: 'Lakes and rivers', coast: 'Along the coast', offshore: 'Open sea passages' } },
      size: { title: 'What size are you thinking of?', options: { compact: 'Up to 9 m', mid: '9–12 m', large: '12–16 m', xl: 'Over 16 m', any: 'Not sure yet' } },
      style: { title: 'What matters more?', options: { sport: 'Speed and the thrill of driving', comfort: 'Space and comfort aboard' } },
    },
    resultEyebrow: 'YOUR SHORTLIST',
    resultHeading: 'Three yachts worth a closer look.',
    resultBody: 'Chosen from our catalogue by how you answered. Compare them side by side, or send the list to an advisor — free and without obligation.',
    viewYacht: 'View yacht →',
    compareAll: 'Compare these three →',
    leadHeading: 'Talk it through with an advisor.',
    leadBody: 'Your answers and the shortlist go with your message, so the first call starts where you are.',
    leadCta: 'Send my shortlist →',
    entryPrompt: 'Not sure where to start?',
    entryLink: 'Find your yacht in one minute →',
  },
  pl: {
    eyebrow: 'DOBÓR ŁODZI',
    heading: 'Jaki jacht do Ciebie pasuje?',
    subheading: 'Pięć pytań, minuta — i trzy modele z pięciu marek dopasowane do tego, jak chcesz pływać.',
    progress: 'Pytanie {n} z {total}',
    back: '← Wstecz',
    restart: 'Zacznij od nowa',
    questions: {
      use: { title: 'Jak najczęściej będziesz korzystać z łodzi?', options: { day: 'Jednodniowe wypady i kąpiele', weekend: 'Weekendy z noclegiem na pokładzie', cruising: 'Dłuższe rejsy, tydzień i więcej' } },
      people: { title: 'Ile osób zwykle będzie na pokładzie?', options: { few: '2–4', family: '5–8', group: '9 lub więcej' } },
      waters: { title: 'Gdzie będziesz pływać?', options: { lakes: 'Jeziora i rzeki', coast: 'Wzdłuż wybrzeża', offshore: 'Przeloty pełnym morzem' } },
      size: { title: 'O jakiej wielkości myślisz?', options: { compact: 'Do 9 m', mid: '9–12 m', large: '12–16 m', xl: 'Powyżej 16 m', any: 'Jeszcze nie wiem' } },
      style: { title: 'Co jest ważniejsze?', options: { sport: 'Prędkość i frajda z prowadzenia', comfort: 'Przestrzeń i komfort na pokładzie' } },
    },
    resultEyebrow: 'TWOJA KRÓTKA LISTA',
    resultHeading: 'Trzy jachty warte bliższego spojrzenia.',
    resultBody: 'Wybrane z naszego katalogu na podstawie Twoich odpowiedzi. Porównaj je obok siebie albo wyślij listę doradcy — bezpłatnie i bez zobowiązań.',
    viewYacht: 'Zobacz jacht →',
    compareAll: 'Porównaj te trzy →',
    leadHeading: 'Omów to z doradcą.',
    leadBody: 'Twoje odpowiedzi i lista trafią razem z wiadomością, więc pierwsza rozmowa zacznie się od tego, co już wiesz.',
    leadCta: 'Wyślij moją listę →',
    entryPrompt: 'Nie wiesz, od czego zacząć?',
    entryLink: 'Dobierz jacht w minutę →',
  },
  es: {
    eyebrow: 'BUSCADOR DE BARCOS',
    heading: '¿Qué yate encaja contigo?',
    subheading: 'Cinco preguntas, un minuto, y tres modelos de nuestras cinco marcas que se ajustan a cómo quieres navegar.',
    progress: 'Pregunta {n} de {total}',
    back: '← Atrás',
    restart: 'Empezar de nuevo',
    questions: {
      use: { title: '¿Cómo usarás el barco la mayor parte del tiempo?', options: { day: 'Salidas de un día y baños', weekend: 'Fines de semana durmiendo a bordo', cruising: 'Cruceros largos, una semana o más' } },
      people: { title: '¿Cuántas personas irán a bordo normalmente?', options: { few: '2–4', family: '5–8', group: '9 o más' } },
      waters: { title: '¿Dónde navegarás?', options: { lakes: 'Lagos y ríos', coast: 'A lo largo de la costa', offshore: 'Travesías en mar abierto' } },
      size: { title: '¿Qué tamaño tienes en mente?', options: { compact: 'Hasta 9 m', mid: '9–12 m', large: '12–16 m', xl: 'Más de 16 m', any: 'Aún no lo sé' } },
      style: { title: '¿Qué es más importante?', options: { sport: 'La velocidad y el placer de pilotar', comfort: 'El espacio y la comodidad a bordo' } },
    },
    resultEyebrow: 'TU SELECCIÓN',
    resultHeading: 'Tres yates que merecen una mirada más de cerca.',
    resultBody: 'Elegidos de nuestro catálogo según tus respuestas. Compáralos lado a lado o envía la lista a un asesor, gratis y sin compromiso.',
    viewYacht: 'Ver el yate →',
    compareAll: 'Comparar estos tres →',
    leadHeading: 'Coméntalo con un asesor.',
    leadBody: 'Tus respuestas y la selección van con tu mensaje, así la primera llamada empieza donde estás.',
    leadCta: 'Enviar mi selección →',
    entryPrompt: '¿No sabes por dónde empezar?',
    entryLink: 'Encuentra tu yate en un minuto →',
  },
  it: {
    eyebrow: 'TROVA LA BARCA',
    heading: 'Quale yacht fa per te?',
    subheading: 'Cinque domande, un minuto, e tre modelli dei nostri cinque marchi adatti a come vuoi andare per mare.',
    progress: 'Domanda {n} di {total}',
    back: '← Indietro',
    restart: 'Ricomincia',
    questions: {
      use: { title: 'Come userai la barca più spesso?', options: { day: 'Gite in giornata e bagni', weekend: 'Weekend con notti a bordo', cruising: 'Crociere lunghe, una settimana o più' } },
      people: { title: 'Quante persone ci saranno di solito a bordo?', options: { few: '2–4', family: '5–8', group: '9 o più' } },
      waters: { title: 'Dove navigherai?', options: { lakes: 'Laghi e fiumi', coast: 'Lungo la costa', offshore: 'Traversate in mare aperto' } },
      size: { title: 'Che dimensioni hai in mente?', options: { compact: 'Fino a 9 m', mid: '9–12 m', large: '12–16 m', xl: 'Oltre 16 m', any: 'Non lo so ancora' } },
      style: { title: 'Cosa conta di più?', options: { sport: 'Velocità e piacere di guida', comfort: 'Spazio e comfort a bordo' } },
    },
    resultEyebrow: 'LA TUA SELEZIONE',
    resultHeading: 'Tre yacht che meritano uno sguardo più da vicino.',
    resultBody: 'Scelti dal nostro catalogo in base alle tue risposte. Confrontali fianco a fianco o invia la lista a un consulente, gratis e senza impegno.',
    viewYacht: 'Vedi lo yacht →',
    compareAll: 'Confronta questi tre →',
    leadHeading: 'Parlane con un consulente.',
    leadBody: 'Le tue risposte e la selezione arrivano con il tuo messaggio, così la prima chiamata parte da dove sei.',
    leadCta: 'Invia la mia selezione →',
    entryPrompt: 'Non sai da dove iniziare?',
    entryLink: 'Trova il tuo yacht in un minuto →',
  },
};
