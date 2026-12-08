import Link from "next/link";
import { Figure } from "@/components/Figure";

export default function NotFound() {
  return (
    <div className="container notfound">
      <div className="prose" style={{ paddingBottom: 0 }}>
        <h1>There’s nothing at this address</h1>
        <p className="lead">The link may be old or mistyped. Every home on the site is one tap from here.</p>
        <div className="actions">
          <Link className="btn" href="/rent">Homes to rent</Link>
          <Link className="btn btn--ghost" href="/buy">Homes for sale</Link>
          <Link className="btn btn--ghost" href="/">Home page</Link>
        </div>
      </div>
      <Figure name="Plug" label="A plug that doesn’t quite reach its socket" />
    </div>
  );
}
