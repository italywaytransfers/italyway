import { Band } from "@/components/site/band";
import {
  BandHeading,
  Callout,
  DataTable,
  Eyebrow,
  LinkIndex,
  Paragraphs,
  QuestionList,
} from "@/components/site/blocks";
import { ClosingCta } from "@/components/site/closing-cta";
import { HeroBand } from "@/components/site/heroes";
import { ravennaHub } from "@/content/bologna/ravenna";
import { fleet } from "@/content/fleet";
import { pathFor, pathWithHash } from "@/lib/routes";
import { quotePathFor, type Locale } from "@/lib/site";

/**
 * The Ravenna hub.
 *
 * ── Deliberately the shortest page in the cluster ─────────────────────────
 * Four bands and no more. It exists because the shared route type needs a
 * page id at both ends of a journey, so the terminal routes cannot be built
 * without a city page — and because there is exactly one thing a visitor must
 * be told before anything else, which is that the cruise port is not in the
 * city.
 *
 * `HeroBand` is the right opening for that: typographic, no photograph, and
 * its three facts do the work of a paragraph. Its docstring says it is for a
 * page whose job is to correct an assumption rather than sell a view, which
 * is this page exactly.
 *
 * Writing it longer would mean inventing material about a city nothing in
 * this project has researched. The Verona route set the precedent — brevity
 * is the honest answer when brevity is the truth.
 */
export function RavennaHubPage({ locale }: { locale: Locale }) {
  const c = ravennaHub[locale];
  const f = fleet[locale];
  const quote = quotePathFor(locale);

  return (
    <>
      <HeroBand
        id="ravenna"
        locale={locale}
        breadcrumbLabel={c.breadcrumbLabel}
        eyebrow={c.hero.eyebrow}
        h1={c.hero.h1}
        lead={c.hero.lead}
        primaryCta={{ href: quote, label: c.hero.primaryCta }}
        secondaryCta={{ href: `#${c.port.id}`, label: c.hero.secondaryCta }}
        facts={c.hero.facts}
      />

      <Band id={c.port.id} labelledBy={`${c.port.id}-heading`} size="prose">
        <Eyebrow>{c.port.eyebrow}</Eyebrow>
        <BandHeading
          id={`${c.port.id}-heading`}
          lead={c.port.lead}
          className="mt-4"
        >
          {c.port.heading}
        </BandHeading>
        <Paragraphs items={c.port.paragraphs} className="mt-7" />
      </Band>

      {/* Times. A real table, because three columns of figures with a
          source on each row is tabular data — and because the second row
          has to carry a caveat (a shuttle timetable is not a drive time)
          that a bare number would lose. */}
      {c.journey ? (
        <Band
          id={c.journey.id}
          labelledBy={`${c.journey.id}-heading`}
          tone="sunken"
          size="wide"
        >
          <Eyebrow>{c.journey.eyebrow}</Eyebrow>
          <BandHeading
            id={`${c.journey.id}-heading`}
            lead={c.journey.lead}
            className="mt-4"
          >
            {c.journey.heading}
          </BandHeading>
          <DataTable
            className="mt-8"
            caption={c.journey.heading}
            columns={[
              locale === "it" ? "Tratta" : "Leg",
              locale === "it" ? "Tempo" : "Time",
              locale === "it" ? "Distanza" : "Distance",
              locale === "it" ? "Fonte" : "Source",
            ]}
            rows={c.journey.rows.map((r) => ({
              id: r.between,
              cells: [r.between, r.time, r.distance, r.source],
            }))}
          />
          <Paragraphs items={[c.journey.footnote]} className="mt-7" />
        </Band>
      ) : null}

      {/* Vehicles. Figures from content/fleet.ts, shared with every other
          page that states them. */}
      <Band id="vehicles" labelledBy="vehicles-heading" size="wide">
        <Eyebrow>{f.eyebrow}</Eyebrow>
        <BandHeading id="vehicles-heading" lead={f.lead} className="mt-4">
          {f.heading}
        </BandHeading>
        <DataTable
          className="mt-8"
          caption={f.heading}
          columns={[f.columns.vehicle, f.columns.seats, f.columns.bags, f.columns.suits]}
          rows={f.classes.map((v) => ({
            id: v.id,
            cells: [v.name, v.seats, v.bags, v.suits],
          }))}
        />
        <Callout heading={f.tradeOff.heading} tone="accent" className="mt-8">
          <p>{f.tradeOff.body}</p>
        </Callout>
        <Callout heading={f.larger.heading} className="mt-6">
          <p>{f.larger.body}</p>
        </Callout>
        <Paragraphs items={[f.note]} className="mt-7" />
      </Band>

      <Band
        id={c.onward.id}
        labelledBy={`${c.onward.id}-heading`}
        tone="deep"
        spacing="tight"
      >
        <BandHeading id={`${c.onward.id}-heading`} tone="deep">
          {c.onward.heading}
        </BandHeading>
        <LinkIndex
          tone="deep"
          className="mt-6"
          items={c.onward.items.map((item) => ({
            id: item.page,
            href: pathFor(item.page, locale),
            label: item.label,
            detail: item.detail,
          }))}
        />
      </Band>

      <Band id={c.faq.id} labelledBy={`${c.faq.id}-heading`}>
        <Eyebrow>{c.faq.eyebrow}</Eyebrow>
        <BandHeading
          id={`${c.faq.id}-heading`}
          lead={c.faq.lead}
          className="mt-4"
        >
          {c.faq.heading}
        </BandHeading>
        <QuestionList items={c.faq.items} className="mt-10" />
      </Band>

      <ClosingCta
        id={c.closing.id}
        heading={c.closing.heading}
        body={c.closing.body}
        primaryCta={{ href: quote, label: c.closing.primaryCta }}
        secondaryCta={{
          href: pathWithHash(
            c.closing.secondaryCta.page,
            locale,
            c.closing.secondaryCta.hash,
          ),
          label: c.closing.secondaryCta.label,
        }}
        note={c.closing.note}
        tone="sunken"
      />
    </>
  );
}
