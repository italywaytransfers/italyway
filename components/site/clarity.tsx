import Script from "next/script";

/** Microsoft Clarity project id for italywaytransfers.com. */
const CLARITY_PROJECT_ID = "znpc34zwsv";

/**
 * Microsoft Clarity.
 *
 * ── Why a component rather than the snippet pasted twice ─────────────────
 * This app has one root layout per language, because `<html lang>` has to be
 * right for each and a server layout cannot read the current path. The two
 * layouts are deliberately identical apart from the locale they pass down —
 * the header, the footer and the fonts are all shared files — so a tracking
 * snippet copied into both would be the first thing in this project to exist
 * in two places, and the first to drift when the project id changes.
 *
 * ── Why `afterInteractive` and not `beforeInteractive` ───────────────────
 * `afterInteractive` is `next/script`'s default and what the Next.js guide
 * recommends for analytics: the script loads early but after some hydration,
 * so it never blocks first render. `beforeInteractive` exists for code that
 * genuinely must run before any page code — consent managers, bot detection
 * — and spending that budget on session recording would make every page
 * slower to paint for no measurable gain in what Clarity captures.
 *
 * The request was for the snippet "in the <head>". In the App Router the head
 * is owned by the Metadata API, and `next/script` is the supported way in;
 * with this strategy Next injects the tag and runs it early in the page's
 * life. Clarity behaves identically — it only needs to run before the
 * visitor interacts, not before the HTML parses.
 *
 * An `id` is required for inline scripts, or Next cannot track and
 * de-duplicate them. Without it the snippet can execute more than once.
 *
 * ── Where this is deliberately NOT mounted ───────────────────────────────
 * `app/(crm)/layout.tsx`. Clarity records sessions and replays them, and the
 * CRM is the screen where the owner reads customer names, emails and phone
 * numbers off real enquiries. Mounting it there would ship recordings of
 * other people's personal data to a third party, which is a different and
 * much worse thing than measuring how visitors browse a public page. The CRM
 * is already `noindex, nofollow` and behind a session; it stays unmeasured.
 */
export function Clarity() {
  return (
    <Script id="ms-clarity" strategy="afterInteractive">
      {`(function(c,l,a,r,i,t,y){
    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "${CLARITY_PROJECT_ID}");`}
    </Script>
  );
}
