import { PedCategory } from '../types/ped';

export type DirectiveLang = 'en' | 'cs' | 'it' | 'pl';

export interface DirectiveLangMeta {
  code: DirectiveLang;
  shortCode: string;
  nativeLabel: string;
}

export const DIRECTIVE_LANGUAGES: DirectiveLangMeta[] = [
  { code: 'en', shortCode: 'EN', nativeLabel: 'English' },
  { code: 'cs', shortCode: 'CS', nativeLabel: 'Čeština' },
  { code: 'it', shortCode: 'IT', nativeLabel: 'Italiano' },
  { code: 'pl', shortCode: 'PL', nativeLabel: 'Polski' },
];

export interface LocalizedDirectiveClause {
  articleHeading: string;
  paragraphs: string[];
  legalRefs: string;
  sourceLabel: string;
  copyLabel: string;
  copiedLabel: string;
  closeLabel: string;
}

export const PED_DIRECTIVE_CLAUSES: Record<
  PedCategory,
  Record<DirectiveLang, LocalizedDirectiveClause>
> = {
  SEP: {
    en: {
      articleHeading: 'Article 4.3',
      paragraphs: [
        'Pressure equipment and assemblies below or equal to the limits set out in points (a), (b) and (c) of paragraph 1 and in paragraph 2 respectively shall be designed and manufactured in accordance with the sound engineering practice of a Member State in order to ensure safe use. Pressure equipment and assemblies shall be accompanied by adequate instructions for use.',
        'Without prejudice to other applicable Union harmonization legislation providing for its affixing, such equipment or assemblies shall not bear the CE marking referred to in Article 18.',
      ],
      legalRefs: 'Directive 2014/68/EU (PED) — Article 4(3) & Article 18',
      sourceLabel: 'Official PED 2014/68/EU Directive Text',
      copyLabel: 'Copy text',
      copiedLabel: 'Copied',
      closeLabel: 'Close',
    },
    cs: {
      articleHeading: 'Článek 4 odst. 3',
      paragraphs: [
        'Tlaková zařízení a sestavy nedosahující mezních hodnot stanovených v odst. 1 písm. a), b) a c) a v odstavci 2 nebo rovnající se těmto hodnotám musí být navrženy a vyrobeny v souladu se správnou inženýrskou praxí členského státu tak, aby bylo zajištěno jejich bezpečné používání. K tlakovým zařízením a sestavám musí být přiložen přiměřený návod k použití.',
        'Aniž jsou dotčeny jiné použitelné harmonizační právní předpisy Unie, které stanoví připojení označení CE, nesmějí být tato zařízení ani sestavy opatřeny označením CE podle článku 18.',
      ],
      legalRefs: 'Směrnice 2014/68/EU (PED) — Článek 4 odst. 3 a článek 18',
      sourceLabel: 'Oficiální znění směrnice PED 2014/68/EU',
      copyLabel: 'Kopírovat text',
      copiedLabel: 'Zkopírováno',
      closeLabel: 'Zavřít',
    },
    it: {
      articleHeading: 'Articolo 4, paragrafo 3',
      paragraphs: [
        "Le attrezzature a pressione e gli insiemi al di sotto o pari ai limiti fissati rispettivamente al paragrafo 1, lettere a), b) e c), e al paragrafo 2 sono progettati e fabbricati secondo una corretta prassi costruttiva in uso in uno Stato membro che garantisca la sicurezza di utilizzazione. Le attrezzature a pressione e gli insiemi sono corredati di sufficienti istruzioni per l'uso.",
        "Fatta salva un'altra normativa di armonizzazione dell'Unione applicabile che preveda la sua apposizione, tali attrezzature o insiemi non recano la marcatura CE di cui all'articolo 18.",
      ],
      legalRefs: 'Direttiva 2014/68/UE (PED) — Articolo 4, paragrafo 3 e Articolo 18',
      sourceLabel: 'Testo ufficiale della Direttiva PED 2014/68/UE',
      copyLabel: 'Copia testo',
      copiedLabel: 'Copiato',
      closeLabel: 'Chiudi',
    },
    pl: {
      articleHeading: 'Artykuł 4 ust. 3',
      paragraphs: [
        'Urządzenia ciśnieniowe i zespoły o parametrach poniżej limitów określonych odpowiednio w ust. 1 lit. a), b) i c) oraz w ust. 2 lub równych tym limitom muszą być zaprojektowane i wytworzone zgodnie z uznaną praktyką inżynierską w danym państwie członkowskim, w celu zapewnienia bezpieczeństwa ich użytkowania. Do urządzeń ciśnieniowych i zespołów musi być dołączona odpowiednia instrukcja użytkowania.',
        'Bez uszczerbku dla innego mającego zastosowanie unijnego prawodawstwa harmonizacyjnego przewidującego jego umieszczanie, takie urządzenia lub zespoły nie mogą być opatrzone oznakowaniem CE, o którym mowa w art. 18.',
      ],
      legalRefs: 'Dyrektywa 2014/68/UE (PED) — Artykuł 4 ust. 3 oraz Artykuł 18',
      sourceLabel: 'Oficjalny tekst dyrektywy PED 2014/68/UE',
      copyLabel: 'Kopiuj tekst',
      copiedLabel: 'Skopiowano',
      closeLabel: 'Zamknij',
    },
  },

  NOT_SUBMITTED: {
    en: {
      articleHeading: 'Article 1.1 — Scope (PS > 0.5 bar)',
      paragraphs: [
        'This Directive shall apply to the design, manufacture and conformity assessment of pressure equipment and assemblies with a maximum allowable pressure PS greater than 0,5 bar.',
        'Pressure equipment with a maximum allowable pressure PS less than or equal to 0,5 bar falls outside the scope of Directive 2014/68/EU and shall not bear the CE marking under this Directive.',
      ],
      legalRefs: 'Directive 2014/68/EU (PED) — Article 1(1)',
      sourceLabel: 'Official PED 2014/68/EU Directive Text',
      copyLabel: 'Copy text',
      copiedLabel: 'Copied',
      closeLabel: 'Close',
    },
    cs: {
      articleHeading: 'Článek 1 odst. 1 — Oblast působnosti (PS > 0,5 bar)',
      paragraphs: [
        'Tato směrnice se vztahuje na návrh, výrobu a posuzování shody tlakových zařízení a sestav s nejvyšším dovoleným tlakem PS vyšším než 0,5 bar.',
        'Tlaková zařízení s nejvyšším dovoleným tlakem PS menším nebo rovným 0,5 bar nespadají do oblasti působnosti směrnice 2014/68/EU a nesmějí být podle této směrnice opatřena označením CE.',
      ],
      legalRefs: 'Směrnice 2014/68/EU (PED) — Článek 1 odst. 1',
      sourceLabel: 'Oficiální znění směrnice PED 2014/68/EU',
      copyLabel: 'Kopírovat text',
      copiedLabel: 'Zkopírováno',
      closeLabel: 'Zavřít',
    },
    it: {
      articleHeading: 'Articolo 1, paragrafo 1 — Ambito di applicazione (PS > 0,5 bar)',
      paragraphs: [
        'La presente direttiva si applica alla progettazione, fabbricazione e valutazione di conformità delle attrezzature a pressione e degli insiemi sottoposti a una pressione massima ammissibile PS superiore a 0,5 bar.',
        "Le attrezzature a pressione con una pressione massima ammissibile PS inferiore o pari a 0,5 bar non rientrano nell'ambito di applicazione della direttiva 2014/68/UE e non devono recare la marcatura CE ai sensi della presente direttiva.",
      ],
      legalRefs: 'Direttiva 2014/68/UE (PED) — Articolo 1, paragrafo 1',
      sourceLabel: 'Testo ufficiale della Direttiva PED 2014/68/UE',
      copyLabel: 'Copia testo',
      copiedLabel: 'Copiato',
      closeLabel: 'Chiudi',
    },
    pl: {
      articleHeading: 'Artykuł 1 ust. 1 — Zakres stosowania (PS > 0,5 bara)',
      paragraphs: [
        'Niniejsza dyrektywa ma zastosowanie do projektowania, wytwarzania i oceny zgodności urządzeń ciśnieniowych i zespołów o najwyższym dopuszczalnym ciśnieniu PS przekraczającym 0,5 bara.',
        'Urządzenia ciśnieniowe o najwyższym dopuszczalnym ciśnieniu PS mniejszym lub równym 0,5 bara nie wchodzą w zakres dyrektywy 2014/68/UE i nie mogą być opatrzone oznakowaniem CE na mocy niniejszej dyrektywy.',
      ],
      legalRefs: 'Dyrektywa 2014/68/UE (PED) — Artykuł 1 ust. 1',
      sourceLabel: 'Oficjalny tekst dyrektywy PED 2014/68/UE',
      copyLabel: 'Kopiuj tekst',
      copiedLabel: 'Skopiowano',
      closeLabel: 'Zamknij',
    },
  },

  I: {
    en: {
      articleHeading: 'Category I — Article 14(2)(a) & Article 4(1)',
      paragraphs: [
        'Pressure equipment referred to in Article 4(1) shall satisfy the essential safety requirements set out in Annex I. Under Article 14(2)(a), the conformity assessment procedure to be applied for Category I is Module A (Internal production control, Annex III).',
        'Under Module A, the manufacturer carries out internal production control, draws up the technical documentation and the EU Declaration of Conformity (Article 17), and affixes the CE marking (Article 18 & 19) without the involvement of a Notified Body. A hydrostatic or equivalent strength pressure test shall be performed in accordance with Annex I, Section 3.2.2 and EN 378-2.',
      ],
      legalRefs: 'Directive 2014/68/EU — Art. 4(1), Art. 14(2)(a), Art. 17–19, Annex I & Annex III',
      sourceLabel: 'Official PED 2014/68/EU Directive Provisions',
      copyLabel: 'Copy text',
      copiedLabel: 'Copied',
      closeLabel: 'Close',
    },
    cs: {
      articleHeading: 'Kategorie I — Článek 14 odst. 2 písm. a) a článek 4 odst. 1',
      paragraphs: [
        'Tlaková zařízení uvedená v čl. 4 odst. 1 musí splňovat základní požadavky na bezpečnost stanovené v příloze I. Podle čl. 14 odst. 2 písm. a) je postupem posuzování shody pro kategorii I modul A (Interní řízení výroby, příloha III).',
        'V rámci modulu A provádí výrobce interní řízení výroby, vypracuje technickou dokumentaci a EU prohlášení o shodě (článek 17) a připojí označení CE (články 18 a 19) bez účasti oznámeného subjektu. Musí být provedena tlaková zkouška pevnosti v souladu s přílohou I oddílem 3.2.2 a normou EN 378-2.',
      ],
      legalRefs: 'Směrnice 2014/68/EU — Čl. 4(1), čl. 14(2)(a), čl. 17–19, příloha I a příloha III',
      sourceLabel: 'Oficiální ustanovení směrnice PED 2014/68/EU',
      copyLabel: 'Kopírovat text',
      copiedLabel: 'Zkopírováno',
      closeLabel: 'Zavřít',
    },
    it: {
      articleHeading: 'Categoria I — Articolo 14, paragrafo 2, lettera a) e Articolo 4, paragrafo 1',
      paragraphs: [
        "Le attrezzature a pressione di cui all'articolo 4, paragrafo 1, devono soddisfare i requisiti essenziali di sicurezza di cui all'allegato I. Ai sensi dell'articolo 14, paragrafo 2, lettera a), la procedura di valutazione della conformità da applicare per la categoria I è il modulo A (Controllo interno della produzione, allegato III).",
        "Nel modulo A il fabbricante effettua il controllo interno della produzione, redige la documentazione tecnica e la dichiarazione di conformità UE (articolo 17) e appone la marcatura CE (articoli 18 e 19) senza l'intervento di un organismo notificato. Deve essere eseguita una prova di pressione di resistenza conformemente all'allegato I, punto 3.2.2, e alla norma EN 378-2.",
      ],
      legalRefs: 'Direttiva 2014/68/UE — Art. 4(1), Art. 14(2)(a), Art. 17–19, Allegato I e III',
      sourceLabel: 'Disposizioni ufficiali della Direttiva PED 2014/68/UE',
      copyLabel: 'Copia testo',
      copiedLabel: 'Copiato',
      closeLabel: 'Chiudi',
    },
    pl: {
      articleHeading: 'Kategoria I — Artykuł 14 ust. 2 lit. a) oraz Artykuł 4 ust. 1',
      paragraphs: [
        'Urządzenia ciśnieniowe, o których mowa w art. 4 ust. 1, muszą spełniać zasadnicze wymagania bezpieczeństwa określone w załączniku I. Zgodnie z art. 14 ust. 2 lit. a) procedurą oceny zgodności stosowaną dla kategorii I jest moduł A (Wewnętrzna kontrola produkcji, załącznik III).',
        'W ramach modułu A producent przeprowadza wewnętrzną kontrolę produkcji, sporządza dokumentację techniczną i deklarację zgodności UE (art. 17) oraz umieszcza oznakowanie CE (art. 18 i 19) bez udziału jednostki notyfikowanej. Należy wykonać próbę ciśnieniową wytrzymałości zgodnie z załącznikiem I pkt 3.2.2 oraz normą EN 378-2.',
      ],
      legalRefs: 'Dyrektywa 2014/68/UE — Art. 4(1), art. 14(2)(a), art. 17–19, załącznik I i III',
      sourceLabel: 'Oficjalne postanowienia dyrektywy PED 2014/68/UE',
      copyLabel: 'Kopiuj tekst',
      copiedLabel: 'Skopiowano',
      closeLabel: 'Zamknij',
    },
  },

  II: {
    en: {
      articleHeading: 'Category II — Article 14(2)(b), Annex I §3.1.2 & Article 19(4)',
      paragraphs: [
        'Under Article 14(2)(b), the conformity assessment procedures to be applied for Category II are: Module A2 (Internal production control plus supervised pressure equipment checks at random intervals), Module D1 (Quality assurance of the production process), or Module E1 (Quality assurance of final pressure equipment inspection and testing).',
        'In accordance with Annex I, Section 3.1.2, for pressure equipment in Categories II, III and IV, operating procedures and personnel for permanent joining of parts contributing to pressure resistance must be approved by a competent third party (Notified Body or recognised third-party organisation). Under Article 19(4), the CE marking shall be followed by the identification number of the Notified Body involved in the production control phase.',
      ],
      legalRefs: 'Directive 2014/68/EU — Art. 14(2)(b), Art. 19(4), Annex I §3.1.2 & Annex III',
      sourceLabel: 'Official PED 2014/68/EU Directive Provisions',
      copyLabel: 'Copy text',
      copiedLabel: 'Copied',
      closeLabel: 'Close',
    },
    cs: {
      articleHeading: 'Kategorie II — Článek 14 odst. 2 písm. b), příloha I bod 3.1.2 a článek 19 odst. 4',
      paragraphs: [
        'Podle čl. 14 odst. 2 písm. b) jsou postupy posuzování shody pro kategorii II: modul A2 (Interní řízení výroby plus kontrola tlakových zařízení pod dohledem v náhodných intervalech), modul D1 (Zabezpečování kvality výrobního procesu) nebo modul E1 (Zabezpečování kvality výstupní kontroly a zkoušení tlakových zařízení).',
        'V souladu s přílohou I bodem 3.1.2 musí být pro tlaková zařízení kategorií II, III a IV pracovní postupy a pracovníci pro nerozebíratelné spoje částí přispívajících k tlakové odolnosti schváleni příslušnou třetí stranou (oznámeným subjektem nebo uznanou nezávislou organizací). Podle čl. 19 odst. 4 musí za označením CE následovat identifikační číslo oznámeného subjektu zapojeného do fáze kontroly výroby.',
      ],
      legalRefs: 'Směrnice 2014/68/EU — Čl. 14(2)(b), čl. 19(4), příloha I bod 3.1.2 a příloha III',
      sourceLabel: 'Oficiální ustanovení směrnice PED 2014/68/EU',
      copyLabel: 'Kopírovat text',
      copiedLabel: 'Zkopírováno',
      closeLabel: 'Zavřít',
    },
    it: {
      articleHeading: 'Categoria II — Articolo 14, par. 2, lett. b), Allegato I §3.1.2 e Articolo 19(4)',
      paragraphs: [
        "Ai sensi dell'articolo 14, paragrafo 2, lettera b), le procedure di valutazione della conformità da applicare per la categoria II sono: modulo A2 (Controllo interno della produzione unito a controlli ufficiali delle attrezzature a pressione effettuati a intervalli casuali), modulo D1 (Garanzia della qualità del processo di produzione) oppure modulo E1 (Garanzia della qualità dell'ispezione e della prova del prodotto finale).",
        "Conformemente all'allegato I, punto 3.1.2, per le attrezzature a pressione di categorie II, III e IV le modalità operative e il personale per le giunzioni permanenti delle parti che contribuiscono alla resistenza alla pressione devono essere approvati da una terza parte competente (organismo notificato o entità terza riconosciuta). Ai sensi dell'articolo 19, paragrafo 4, la marcatura CE è seguita dal numero di identificazione dell'organismo notificato che interviene nella fase di controllo della produzione.",
      ],
      legalRefs: 'Direttiva 2014/68/UE — Art. 14(2)(b), Art. 19(4), Allegato I §3.1.2 e Allegato III',
      sourceLabel: 'Disposizioni ufficiali della Direttiva PED 2014/68/UE',
      copyLabel: 'Copia testo',
      copiedLabel: 'Copiato',
      closeLabel: 'Chiudi',
    },
    pl: {
      articleHeading: 'Kategoria II — Artykuł 14 ust. 2 lit. b), załącznik I pkt 3.1.2 i artykuł 19 ust. 4',
      paragraphs: [
        'Zgodnie z art. 14 ust. 2 lit. b) procedurami oceny zgodności stosowanymi dla kategorii II są: moduł A2 (Wewnętrzna kontrola produkcji oraz nadzorowane kontrole urządzeń ciśnieniowych w losowych odstępach czasu), moduł D1 (Zapewnienie jakości procesu produkcji) lub moduł E1 (Zapewnienie jakości kontroli i badania gotowych urządzeń ciśnieniowych).',
        'Zgodnie z załącznikiem I pkt 3.1.2 w przypadku urządzeń ciśnieniowych kategorii II, III i IV procedury robocze oraz personel wykonujący połączenia nierozłączne części mających wpływ na wytrzymałość ciśnieniową muszą być zatwierdzone przez właściwą stronę trzecią (jednostkę notyfikowaną lub uznaną organizację trzecią). Na mocy art. 19 ust. 4 za oznakowaniem CE umieszcza się numer identyfikacyjny jednostki notyfikowanej uczestniczącej w fazie kontroli produkcji.',
      ],
      legalRefs: 'Dyrektywa 2014/68/UE — Art. 14(2)(b), art. 19(4), załącznik I pkt 3.1.2 i załącznik III',
      sourceLabel: 'Oficjalne postanowienia dyrektywy PED 2014/68/UE',
      copyLabel: 'Kopiuj tekst',
      copiedLabel: 'Skopiowano',
      closeLabel: 'Zamknij',
    },
  },

  III: {
    en: {
      articleHeading: 'Category III — Article 14(2)(c), Annex I §3.1.2–3.1.3 & Article 19(4)',
      paragraphs: [
        'Under Article 14(2)(c), the conformity assessment procedures to be applied for Category III are: Modules B (design type) + D, B (design type) + F, B (production type) + E, B (production type) + C2, or Module H (Full quality assurance).',
        'In accordance with Annex I, Sections 3.1.2 and 3.1.3, operating procedures and personnel for permanent joining must be approved by a competent third party, and non-destructive tests (NDT) of permanent joints must be carried out by personnel approved by a third-party organisation recognised by a Member State pursuant to Article 20. Under Article 19(4), the CE marking shall be followed by the identification number of the Notified Body involved in the production control phase.',
      ],
      legalRefs: 'Directive 2014/68/EU — Art. 14(2)(c), Art. 19(4), Art. 20, Annex I §3.1.2–3.1.3',
      sourceLabel: 'Official PED 2014/68/EU Directive Provisions',
      copyLabel: 'Copy text',
      copiedLabel: 'Copied',
      closeLabel: 'Close',
    },
    cs: {
      articleHeading: 'Kategorie III — Článek 14 odst. 2 písm. c), příloha I body 3.1.2–3.1.3 a článek 19(4)',
      paragraphs: [
        'Podle čl. 14 odst. 2 písm. c) jsou postupy posuzování shody pro kategorii III: moduly B (typ návrhu) + D, B (typ návrhu) + F, B (typ výroby) + E, B (typ výroby) + C2 nebo modul H (Úplné zabezpečování kvality).',
        'V souladu s přílohou I body 3.1.2 a 3.1.3 musí být pracovní postupy a pracovníci pro nerozebíratelné spoje schváleni příslušnou třetí stranou a nedestruktivní zkoušky (NDT) nerozebíratelných spojů musí provádět pracovníci schválení nezávislou organizací uznanou členským státem podle článku 20. Podle čl. 19 odst. 4 musí za označením CE následovat identifikační číslo oznámeného subjektu zapojeného do fáze kontroly výroby.',
      ],
      legalRefs: 'Směrnice 2014/68/EU — Čl. 14(2)(c), čl. 19(4), čl. 20, příloha I body 3.1.2–3.1.3',
      sourceLabel: 'Oficiální ustanovení směrnice PED 2014/68/EU',
      copyLabel: 'Kopírovat text',
      copiedLabel: 'Zkopírováno',
      closeLabel: 'Zavřít',
    },
    it: {
      articleHeading: 'Categoria III — Articolo 14, par. 2, lett. c), Allegato I §3.1.2–3.1.3 e Art. 19(4)',
      paragraphs: [
        "Ai sensi dell'articolo 14, paragrafo 2, lettera c), le procedure di valutazione della conformità da applicare per la categoria III sono: moduli B (tipo di progetto) + D, B (tipo di progetto) + F, B (tipo di produzione) + E, B (tipo di produzione) + C2 oppure modulo H (Garanzia totale della qualità).",
        "Conformemente all'allegato I, punti 3.1.2 e 3.1.3, le modalità operative e il personale per le giunzioni permanenti devono essere approvati da una terza parte competente e le prove non distruttive (PND/NDT) delle giunzioni permanenti devono essere eseguite da personale approvato da un'entità terza riconosciuta da uno Stato membro ai sensi dell'articolo 20. Ai sensi dell'articolo 19, paragrafo 4, la marcatura CE è seguita dal numero di identificazione dell'organismo notificato.",
      ],
      legalRefs: 'Direttiva 2014/68/UE — Art. 14(2)(c), Art. 19(4), Art. 20, Allegato I §3.1.2–3.1.3',
      sourceLabel: 'Disposizioni ufficiali della Direttiva PED 2014/68/UE',
      copyLabel: 'Copia testo',
      copiedLabel: 'Copiato',
      closeLabel: 'Chiudi',
    },
    pl: {
      articleHeading: 'Kategoria III — Artykuł 14 ust. 2 lit. c), załącznik I pkt 3.1.2–3.1.3 i art. 19(4)',
      paragraphs: [
        'Zgodnie z art. 14 ust. 2 lit. c) procedurami oceny zgodności stosowanymi dla kategorii III są: moduły B (typ projektu) + D, B (typ projektu) + F, B (typ produkcji) + E, B (typ produkcji) + C2 lub moduł H (Pełne zapewnienie jakości).',
        'Zgodnie z załącznikiem I pkt 3.1.2 i 3.1.3 procedury robocze oraz personel wykonujący połączenia nierozłączne muszą być zatwierdzone przez właściwą stronę trzecią, a badania nieniszczące (NDT) połączeń nierozłącznych musi wykonywać personel zatwierdzony przez organizację trzecią uznaną przez państwo członkowskie zgodnie z art. 20. Na mocy art. 19 ust. 4 za oznakowaniem CE umieszcza się numer identyfikacyjny jednostki notyfikowanej uczestniczącej w fazie kontroli produkcji.',
      ],
      legalRefs: 'Dyrektywa 2014/68/UE — Art. 14(2)(c), art. 19(4), art. 20, załącznik I pkt 3.1.2–3.1.3',
      sourceLabel: 'Oficjalne postanowienia dyrektywy PED 2014/68/UE',
      copyLabel: 'Kopiuj tekst',
      copiedLabel: 'Skopiowano',
      closeLabel: 'Zamknij',
    },
  },

  IV: {
    en: {
      articleHeading: 'Category IV — Article 14(2)(d), Annex I §3.1.2–3.1.3 & Article 19(4)',
      paragraphs: [
        'Under Article 14(2)(d), the conformity assessment procedures to be applied for Category IV are: Modules B (production type) + D, B (production type) + F, Module G (Conformity based on unit verification), or Module H1 (Full quality assurance plus design examination).',
        'In accordance with Annex I, Sections 3.1.2 and 3.1.3, permanent joining operating procedures and personnel must be approved by a competent third party, and non-destructive tests (NDT) of permanent joints must be carried out by personnel approved by a third-party organisation recognised pursuant to Article 20. Under Article 19(4), the CE marking shall be followed by the identification number of the Notified Body involved in the production control phase.',
      ],
      legalRefs: 'Directive 2014/68/EU — Art. 14(2)(d), Art. 19(4), Art. 20, Annex I §3.1.2–3.1.3',
      sourceLabel: 'Official PED 2014/68/EU Directive Provisions',
      copyLabel: 'Copy text',
      copiedLabel: 'Copied',
      closeLabel: 'Close',
    },
    cs: {
      articleHeading: 'Kategorie IV — Článek 14 odst. 2 písm. d), příloha I body 3.1.2–3.1.3 a článek 19(4)',
      paragraphs: [
        'Podle čl. 14 odst. 2 písm. d) jsou postupy posuzování shody pro kategorii IV: moduly B (typ výroby) + D, B (typ výroby) + F, modul G (Shoda založená na ověřování každého jednotlivého výrobku) nebo modul H1 (Úplné zabezpečování kvality s přezkoumáním návrhu).',
        'V souladu s přílohou I body 3.1.2 a 3.1.3 musí být pracovní postupy a pracovníci pro nerozebíratelné spoje schváleni příslušnou třetí stranou a nedestruktivní zkoušky (NDT) nerozebíratelných spojů musí provádět pracovníci schválení nezávislou organizací uznanou podle článku 20. Podle čl. 19 odst. 4 musí za označením CE následovat identifikační číslo oznámeného subjektu zapojeného do fáze kontroly výroby.',
      ],
      legalRefs: 'Směrnice 2014/68/EU — Čl. 14(2)(d), čl. 19(4), čl. 20, příloha I body 3.1.2–3.1.3',
      sourceLabel: 'Oficiální ustanovení směrnice PED 2014/68/EU',
      copyLabel: 'Kopírovat text',
      copiedLabel: 'Zkopírováno',
      closeLabel: 'Zavřít',
    },
    it: {
      articleHeading: 'Categoria IV — Articolo 14, par. 2, lett. d), Allegato I §3.1.2–3.1.3 e Art. 19(4)',
      paragraphs: [
        "Ai sensi dell'articolo 14, paragrafo 2, lettera d), le procedure di valutazione della conformità da applicare per la categoria IV sono: moduli B (tipo di produzione) + D, B (tipo di produzione) + F, modulo G (Conformità basata sulla verifica dell'unità) oppure modulo H1 (Garanzia totale della qualità con controllo della progettazione).",
        "Conformemente all'allegato I, punti 3.1.2 e 3.1.3, le modalità operative e il personale per le giunzioni permanenti devono essere approvati da una terza parte competente e le prove non distruttive (PND/NDT) delle giunzioni permanenti devono essere eseguite da personale approvato da un'entità terza riconosciuta ai sensi dell'articolo 20. Ai sensi dell'articolo 19, paragrafo 4, la marcatura CE è seguita dal numero di identificazione dell'organismo notificato.",
      ],
      legalRefs: 'Direttiva 2014/68/UE — Art. 14(2)(d), Art. 19(4), Art. 20, Allegato I §3.1.2–3.1.3',
      sourceLabel: 'Disposizioni ufficiali della Direttiva PED 2014/68/UE',
      copyLabel: 'Copia testo',
      copiedLabel: 'Copiato',
      closeLabel: 'Chiudi',
    },
    pl: {
      articleHeading: 'Kategoria IV — Artykuł 14 ust. 2 lit. d), załącznik I pkt 3.1.2–3.1.3 i art. 19(4)',
      paragraphs: [
        'Zgodnie z art. 14 ust. 2 lit. d) procedurami oceny zgodności stosowanymi dla kategorii IV są: moduły B (typ produkcji) + D, B (typ produkcji) + F, moduł G (Zgodność w oparciu o weryfikację jednostkową) lub moduł H1 (Pełne zapewnienie jakości wraz z badaniem projektu).',
        'Zgodnie z załącznikiem I pkt 3.1.2 i 3.1.3 procedury robocze oraz personel wykonujący połączenia nierozłączne muszą być zatwierdzone przez właściwą stronę trzecią, a badania nieniszczące (NDT) połączeń nierozłącznych musi wykonywać personel zatwierdzony przez organizację trzecią uznaną zgodnie z art. 20. Na mocy art. 19 ust. 4 za oznakowaniem CE umieszcza się numer identyfikacyjny jednostki notyfikowanej uczestniczącej w fazie kontroli produkcji.',
      ],
      legalRefs: 'Dyrektywa 2014/68/UE — Art. 14(2)(d), art. 19(4), art. 20, załącznik I pkt 3.1.2–3.1.3',
      sourceLabel: 'Oficjalne postanowienia dyrektywy PED 2014/68/UE',
      copyLabel: 'Kopiuj tekst',
      copiedLabel: 'Skopiowano',
      closeLabel: 'Zamknij',
    },
  },
};
