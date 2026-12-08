import Link from "next/link";
import { Figure } from "@/components/Figure";

// A WhatsApp link to a home that's been let, sold or taken down lands here, not on a dead end.
export default function GoneHome() {
  return (
    <div className="container notfound">
      <div className="prose" style={{ paddingBottom: 0 }}>
        <h1>This home is no longer on the market</h1>
        <p className="lead">It has been let, sold or taken down. Homes go quickly, so here’s where to look next.</p>
        <div className="actions">
          <Link className="btn" href="/rent">Homes to rent</Link>
          <Link className="btn btn--ghost" href="/buy">Homes for sale</Link>
          <Link className="btn btn--ghost" href="/enquire">Tell me what you need</Link>
        </div>
      </div>
      <Figure name="Lockers" label="A row of lockers, one door ajar" />
    </div>
  );
}
