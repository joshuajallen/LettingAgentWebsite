import { site } from "@/site.config";
import { EnquiryForm } from "./EnquiryForm";
import { Figure } from "./Figure";

const content = {
  let: {
    title: "Let your property through me",
    lead: "I find the tenant, check them and see the lease signed. You hear from me at every step.",
    figure: { name: "Lockers" as const, label: "A row of lockers, one door ajar" },
    steps: [
      ["Send me the basics", "Where it is, the bedrooms and the rent you have in mind. The form below or a WhatsApp message both work."],
      ["I come and see it", "I take the photos myself and we agree the rent and the date it’s free."],
      ["It goes live", "It gets its own reference on this site and goes to tenants who’ve already told me what they want."],
      ["Viewings and checks", "I show it, check ID and employment, and bring you the tenant I’d pick."],
      ["Lease signed", "Deposit and first month’s rent paid, keys handed over, and you have my number for whatever comes next."],
    ],
    formTitle: "Tell me about your property",
    submit: "Send property details",
    wa: "Hi, I have a property to let. Here are the details:",
  },
  sell: {
    title: "Sell your property through me",
    lead: "An asking price based on what’s sold nearby, viewings with serious buyers only, and one person to call until it transfers.",
    figure: { name: "Vault" as const, label: "A vault door with a dial" },
    steps: [
      ["Tell me about it", "The location, the size and the price you’re hoping for. A link to photos helps."],
      ["Valuation visit", "I look round and we agree an asking price from recent sales, not a number picked to win the listing."],
      ["Listed and shown", "It goes on this site with its own reference. I run every viewing, at times that suit you."],
      ["Offers through to transfer", "I bring you every offer, then work with your lawyer until the transfer is registered."],
    ],
    formTitle: "Tell me about your property",
    submit: "Send property details",
    wa: "Hi, I'm thinking of selling a property. Here are the details:",
  },
};

export function OwnerPage({ kind }: { kind: "let" | "sell" }) {
  const c = content[kind];
  return (
    <>
      <header className="page-head container">
        <h1>{c.title}</h1>
        <p className="lead">{c.lead}</p>
      </header>
      <div className="container two-col">
        <section aria-labelledby="how-title">
          <h2 id="how-title" className="visually-hidden">How it works</h2>
          <ol className="steps">
            {c.steps.map(([h, p]) => (
              <li key={h}>
                <h3>{h}</h3>
                <p>{p}</p>
              </li>
            ))}
          </ol>
          <div className="trust" style={{ gridTemplateColumns: "minmax(0, 1fr)", marginTop: "var(--space-xl)" }}>
            <dl>
              <dt>Fees</dt>
              <dd>{site.fees}</dd>
              <dt>One reference, everywhere</dt>
              <dd>The same reference on the site, on WhatsApp and in my notes, so no enquiry about your home gets lost.</dd>
            </dl>
          </div>
          <Figure name={c.figure.name} label={c.figure.label} className="owner__figure" />
        </section>
        <section aria-labelledby="form-title">
          <h2 id="form-title" style={{ fontSize: "var(--text-2xl)", fontWeight: 400, marginBottom: "var(--space-lg)" }}>{c.formTitle}</h2>
          <EnquiryForm kind={kind} sourcePage={`/${kind}`} whatsappText={c.wa} submitLabel={c.submit} />
        </section>
      </div>
    </>
  );
}
