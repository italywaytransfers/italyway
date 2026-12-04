import type { Locale } from "@/lib/site";

/**
 * The vehicle classes, in both languages.
 *
 * ── Why this is one file and not six ──────────────────────────────────────
 * These capacities are the same sentence on every page that states them, and
 * they are the kind of fact that changes: an operator adds a class, a seat
 * count is corrected, the luggage ceiling moves. Copied into each content
 * file they would exist in four places and drift in three of them, which is
 * the one thing `content/page-names.ts` and `lib/routes.ts` are both shaped
 * to prevent. So the numbers live here and the pages read them.
 *
 * ── Why the pages still look different ────────────────────────────────────
 * This module exports data, not a component. Every destination page in this
 * project has its own palette and its own idiom — Taormina descends in
 * terraces, Ravenna is a split column, Polignano is built around the cliff —
 * and a shared `<Fleet />` would flatten all four into the same card grid.
 * Each page renders these rows in its own shape; only the figures are
 * shared.
 *
 * ── Sourcing ──────────────────────────────────────────────────────────────
 * These came from the business owner on 4 December 2026, describing the
 * service actually offered. They are not scraped from an operator's website
 * and they are not inferred from a vehicle model, which is why no `source`
 * field appears on them: the business is the source for what the business
 * provides.
 *
 * ── What is deliberately NOT said ─────────────────────────────────────────
 * No makes, no models, no model years, no photographs of vehicles, no
 * assertion that a particular vehicle will arrive. The capacities are
 * ceilings, and which class is assigned to a given journey is settled in the
 * written quotation — because the journey is carried out by a licensed local
 * operator and the vehicle is theirs, not ours. Anything above the largest
 * class is possible and is arranged on request; it is not a published
 * option with a published capacity, so none is published.
 *
 * No prices. There is no price list anywhere on this site and there is not
 * one here either.
 */

/** One vehicle class. `seats` and `bags` are ceilings, not guarantees. */
export type VehicleClass = {
  id: "sedan" | "van" | "large-van";
  /** What to call it. */
  name: string;
  /** Up to this many people, including everyone in the party. */
  seats: string;
  /** Up to this many pieces of luggage. */
  bags: string;
  /** Who it is actually for, and the trade-off that decides it. */
  suits: string;
};

export type Fleet = {
  eyebrow: string;
  heading: string;
  lead: string;
  classes: VehicleClass[];
  /** The seats-versus-luggage point. The most useful sentence here. */
  tradeOff: { heading: string; body: string };
  /** Above the largest class. Arranged, never promised as standing stock. */
  larger: { heading: string; body: string };
  /** Column labels, for pages that render this as a table. */
  columns: { vehicle: string; seats: string; bags: string; suits: string };
  note: string;
};

export const fleet: Record<Locale, Fleet> = {
  en: {
    eyebrow: "Vehicles",
    heading: "How many of you, and how many bags",
    lead: "Three classes cover almost every transfer we arrange. The figures below are ceilings rather than promises, and the one that catches people out is not the number of seats — it is the number of bags.",
    classes: [
      {
        id: "sedan",
        name: "Sedan",
        seats: "Up to 3 passengers",
        bags: "Up to 3 pieces of luggage",
        suits:
          "Couples, small families and anyone travelling light. The seats and the luggage run out together here, which makes it the simplest class to judge: three people with three cases fit, and a fourth person does not.",
      },
      {
        id: "van",
        name: "Van",
        seats: "Up to 7 passengers",
        bags: "Up to 10 pieces of luggage",
        suits:
          "The usual answer for families and small groups. It is also the class to ask about when the luggage is the problem rather than the party — four people with eight cases need this rather than a sedan.",
      },
      {
        id: "large-van",
        name: "Large van",
        seats: "Up to 8 passengers",
        bags: "Up to 10 pieces of luggage",
        suits:
          "The eighth seat. Its luggage ceiling is the same as the van's, so it is the right choice for a party of eight rather than for a party of seven with more bags — that party already fits a van.",
      },
    ],
    tradeOff: {
      heading: "Count the bags before you count the people",
      body: "Seats and luggage are two separate limits and most enquiries only mention the first. A party of four with eight suitcases does not fit a sedan, and a party of eight is at the luggage ceiling of the largest van we list at ten pieces — so eight people travelling with two cases each are at that ceiling exactly, with nothing spare. Tell us both numbers and the right class is obvious. Send only the headcount and the vehicle may arrive too small for the boot.",
    },
    larger: {
      heading: "More than eight, or more than ten bags",
      body: "It can be arranged, and it is not a fixed option on a list, so we will not print a capacity we cannot stand behind. Larger parties are usually covered either by a bigger vehicle or by two moving together, and which one applies depends on the route, the date and how much luggage is involved. Describe the group and we will tell you what is actually available for it before quoting.",
    },
    columns: {
      vehicle: "Vehicle",
      seats: "Passengers",
      bags: "Luggage",
      suits: "What it suits",
    },
    note: "The journey is carried out by a licensed local operator and the vehicle is theirs. The class is confirmed in the written quotation before anything is booked, together with the price — there is no price list, and nothing is charged until you have agreed it.",
  },

  it: {
    eyebrow: "Veicoli",
    heading: "Quanti siete e quanti bagagli avete",
    lead: "Tre classi coprono quasi tutti i transfer che organizziamo. I numeri qui sotto sono limiti massimi, non promesse, e quello che sorprende non è il numero di posti: sono i bagagli.",
    classes: [
      {
        id: "sedan",
        name: "Berlina",
        seats: "Fino a 3 passeggeri",
        bags: "Fino a 3 bagagli",
        suits:
          "Coppie, famiglie piccole e chi viaggia leggero. Qui posti e bagagli finiscono insieme, ed è la classe più semplice da valutare: tre persone con tre valigie entrano, una quarta persona no.",
      },
      {
        id: "van",
        name: "Van",
        seats: "Fino a 7 passeggeri",
        bags: "Fino a 10 bagagli",
        suits:
          "La risposta abituale per famiglie e piccoli gruppi. È anche la classe da chiedere quando il problema sono i bagagli e non le persone: quattro persone con otto valigie hanno bisogno di questo, non di una berlina.",
      },
      {
        id: "large-van",
        name: "Van grande",
        seats: "Fino a 8 passeggeri",
        bags: "Fino a 10 bagagli",
        suits:
          "L'ottavo posto. Il limite dei bagagli è lo stesso del van, quindi è la scelta giusta per un gruppo di otto persone, non per un gruppo di sette con più valigie: quel gruppo entra già in un van.",
      },
    ],
    tradeOff: {
      heading: "Contate i bagagli prima delle persone",
      body: "Posti e bagagli sono due limiti distinti e la maggior parte delle richieste indica solo il primo. Quattro persone con otto valigie non entrano in una berlina, e un gruppo di otto è esattamente al limite di dieci bagagli del van più grande che indichiamo: otto persone con due valigie a testa stanno a quel limite, senza margine. Diteci entrambi i numeri e la classe giusta diventa ovvia. Se ci mandate solo il numero di persone, il veicolo potrebbe arrivare con un bagagliaio troppo piccolo.",
    },
    larger: {
      heading: "Più di otto persone, o più di dieci bagagli",
      body: "Si può organizzare, e non è un'opzione fissa in elenco: per questo non pubblichiamo una capienza che non potremmo garantire. I gruppi più grandi si coprono di solito con un veicolo più capiente o con due mezzi che viaggiano insieme, e quale delle due soluzioni valga dipende dal percorso, dalla data e da quanti bagagli ci sono. Descriveteci il gruppo e vi diremo cosa è davvero disponibile prima di fare un preventivo.",
    },
    columns: {
      vehicle: "Veicolo",
      seats: "Passeggeri",
      bags: "Bagagli",
      suits: "Per chi va bene",
    },
    note: "Il viaggio è effettuato da un operatore locale autorizzato e il veicolo è suo. La classe viene confermata nel preventivo scritto prima di qualsiasi prenotazione, insieme al prezzo: non esiste un listino, e nulla viene addebitato prima della vostra accettazione.",
  },
};
