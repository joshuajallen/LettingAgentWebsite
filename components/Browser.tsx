"use client";
// The /rent and /buy search: filters in the URL, grid or map, live result count.
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { startTransition, useMemo, useRef, useState, ViewTransition } from "react";
import { applyFilters, countActive, parseFilters, priceBounds, priceUnit, toSearch, type Filters } from "@/lib/filters";
import { money, per, whatsapp } from "@/lib/format";
import type { Card, Deal } from "@/lib/types";
import { Figure } from "./Figure";
import { Icon } from "./Icon";
import { ListingCard } from "./ListingCard";

const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => <div className="map map--pins map--loading">Loading the map…</div>,
});

type Option = { value: string; label: string };
type Props = {
  deal: Deal;
  cards: Card[];
  cities: Option[];
  suburbs: (Option & { city: string })[];
  types: Option[];
  amenities: Option[];
};

const noun = (deal: Deal, n: number) => (deal === "rent" ? (n === 1 ? "home to rent" : "homes to rent") : n === 1 ? "home for sale" : "homes for sale");

export function Browser({ deal, cards, cities, suburbs, types, amenities }: Props) {
  const params = useSearchParams();
  const [filters, setFilters] = useState<Filters>(() => parseFilters(params, deal));
  const [draft, setDraft] = useState<Filters>(filters);
  const sheet = useRef<HTMLDialogElement>(null);

  const results = useMemo(() => applyFilters(cards, filters, deal), [cards, filters, deal]);
  const draftCount = useMemo(() => applyFilters(cards, draft, deal).length, [cards, draft, deal]);
  const unit = priceUnit(draft, deal);
  const bounds = priceBounds(cards.filter((c) => c.deal === deal), unit);
  const active = countActive(filters);

  function commit(next: Filters) {
    // Same-page URL update: shareable link, no server round trip, and the grid animates via <ViewTransition>.
    window.history.replaceState(null, "", `${window.location.pathname}${toSearch(next, deal)}`);
    startTransition(() => setFilters(next));
  }
  const set = (patch: Partial<Filters>) => commit({ ...filters, ...patch });

  function openSheet() {
    setDraft(filters);
    sheet.current?.showModal();
  }
  function apply() {
    commit(draft);
    sheet.current?.close();
  }

  const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const visibleSuburbs = draft.city ? suburbs.filter((s) => s.city === draft.city) : suburbs;

  // Suggestions for the empty state: undo whichever filter is doing the most damage.
  const loosen: { label: string; patch: Partial<Filters> }[] = [];
  if (filters.min != null || filters.max != null) loosen.push({ label: "Any price", patch: { min: null, max: null } });
  if (filters.suburbs.length) loosen.push({ label: "Any suburb", patch: { suburbs: [] } });
  if (filters.amenities.length) loosen.push({ label: "Drop the amenities", patch: { amenities: [] } });
  if (filters.beds != null) loosen.push({ label: "Any number of bedrooms", patch: { beds: null } });
  if (deal === "rent" && filters.term !== "all") loosen.push({ label: "Short and long lets", patch: { term: "all" } });

  return (
    <>
      <div className="filterbar">
        <div className="container filterbar__inner">
          {deal === "rent" && (
            <div className="segmented" role="group" aria-label="Let term">
              {(["long", "short", "all"] as const).map((t) => (
                <button key={t} type="button" aria-pressed={filters.term === t} onClick={() => set({ term: t, min: null, max: null })}>
                  {t === "long" ? "Long let" : t === "short" ? "Short let" : "Both"}
                </button>
              ))}
            </div>
          )}
          <button type="button" className="btn btn--ghost btn--sm" onClick={openSheet} aria-haspopup="dialog">
            <Icon name="sliders" size={18} />
            Filters{active ? <span className="num"> ({active})</span> : null}
          </button>
          <label className="sort">
            <span className="visually-hidden">Sort by</span>
            <select value={filters.sort} onChange={(e) => set({ sort: e.target.value as Filters["sort"] })}>
              <option value="new">Newest first</option>
              <option value="price-asc">Price, low to high</option>
              <option value="price-desc">Price, high to low</option>
            </select>
          </label>
          <div className="segmented segmented--icons" role="group" aria-label="View">
            <button type="button" aria-pressed={filters.view === "grid"} onClick={() => set({ view: "grid" })}>
              <Icon name="grid" size={18} />
              <span>Grid</span>
            </button>
            <button type="button" aria-pressed={filters.view === "map"} onClick={() => set({ view: "map" })}>
              <Icon name="map" size={18} />
              <span>Map</span>
            </button>
          </div>
        </div>
      </div>

      <div className="container">
        <h2 className="visually-hidden">Results</h2>
        <p className="results-count" role="status">
          <span><span className="num">{results.length}</span> {noun(deal, results.length)}</span>
          {active > 0 && (
            <button type="button" className="link-button" onClick={() => commit(parseFilters(new URLSearchParams(), deal))}>
              Clear filters
            </button>
          )}
        </p>

        {results.length === 0 ? (
          <div className="empty">
            <Figure name="Drawer" label="An open drawer with nothing in it" className="empty__figure" />
            <div className="empty__text">
              <h2>Nothing matches all of that yet</h2>
              <p>New homes come in most weeks. Loosen one filter, or tell me what you need and I’ll message you when something fits.</p>
              <div className="empty__actions">
                {loosen.slice(0, 3).map((l) => (
                  <button key={l.label} type="button" className="chip" onClick={() => set(l.patch)}>
                    {l.label}
                  </button>
                ))}
              </div>
              <div className="actions">
                <Link className="btn" href={`/enquire?looking=${deal === "rent" ? "rent" : "buy"}`}>
                  Tell me what you need
                </Link>
                <a className="btn btn--ghost" href={whatsapp(`Hi, I'm looking to ${deal === "rent" ? "rent" : "buy"} and couldn't find a match on your site.`)}>
                  <Icon name="chat" size={18} />
                  WhatsApp me
                </a>
              </div>
            </div>
          </div>
        ) : filters.view === "map" ? (
          <MapView mode="pins" cards={results} />
        ) : (
          <ul className="grid" role="list">
            {results.map((c, i) => (
              <ViewTransition key={c.id}>
                <li>
                  <ListingCard card={c} priority={i < 2} />
                </li>
              </ViewTransition>
            ))}
          </ul>
        )}
      </div>

      <dialog ref={sheet} className="sheet" aria-labelledby="sheet-title" onClose={() => setDraft(filters)}>
        <form method="dialog" className="sheet__inner" onSubmit={(e) => { e.preventDefault(); apply(); }}>
          <header className="sheet__head">
            <h2 id="sheet-title">Filters</h2>
            <button type="button" className="icon-button" onClick={() => sheet.current?.close()} aria-label="Close filters">
              <Icon name="close" />
            </button>
          </header>

          <div className="sheet__body">
            {cities.length > 1 && (
              <fieldset className="fieldset">
                <legend>City</legend>
                <div className="chips">
                  <button type="button" className="chip" aria-pressed={!draft.city} onClick={() => setDraft({ ...draft, city: "", suburbs: [] })}>
                    Anywhere
                  </button>
                  {cities.map((c) => (
                    <button key={c.value} type="button" className="chip" aria-pressed={draft.city === c.value}
                      onClick={() => setDraft({ ...draft, city: c.value, suburbs: draft.suburbs.filter((s) => suburbs.find((x) => x.value === s)?.city === c.value) })}>
                      {c.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            <fieldset className="fieldset">
              <legend>Suburb</legend>
              <div className="chips">
                {visibleSuburbs.map((s) => (
                  <button key={s.value} type="button" className="chip" aria-pressed={draft.suburbs.includes(s.value)}
                    onClick={() => setDraft({ ...draft, suburbs: toggle(draft.suburbs, s.value) })}>
                    {s.label}
                  </button>
                ))}
              </div>
            </fieldset>

            {unit && (
              <fieldset className="fieldset">
                <legend>Price{unit !== "total" ? `, ${per[unit]}` : ""}</legend>
                <div className="range">
                  <label className="field">
                    <span>Minimum</span>
                    <input type="number" inputMode="numeric" min={0} step={unit === "night" ? 500 : unit === "month" ? 5000 : 500000}
                      placeholder={bounds ? money(bounds[0]) : "No minimum"} value={draft.min ?? ""}
                      onChange={(e) => setDraft({ ...draft, min: e.target.value === "" ? null : Math.max(0, +e.target.value) })} />
                  </label>
                  <label className="field">
                    <span>Maximum</span>
                    <input type="number" inputMode="numeric" min={0} step={unit === "night" ? 500 : unit === "month" ? 5000 : 500000}
                      placeholder={bounds ? money(bounds[1]) : "No maximum"} value={draft.max ?? ""}
                      onChange={(e) => setDraft({ ...draft, max: e.target.value === "" ? null : Math.max(0, +e.target.value) })} />
                  </label>
                </div>
              </fieldset>
            )}
            {deal === "rent" && !unit && (
              <p className="hint">Short lets are priced by the night and long lets by the month. Pick one above to filter by price.</p>
            )}

            <fieldset className="fieldset">
              <legend>Bedrooms</legend>
              <div className="chips">
                {[null, 1, 2, 3, 4].map((n) => (
                  <button key={String(n)} type="button" className="chip" aria-pressed={draft.beds === n} onClick={() => setDraft({ ...draft, beds: n })}>
                    {n == null ? "Any" : `${n}+`}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="fieldset">
              <legend>Bathrooms</legend>
              <div className="chips">
                {[null, 1, 2, 3].map((n) => (
                  <button key={String(n)} type="button" className="chip" aria-pressed={draft.baths === n} onClick={() => setDraft({ ...draft, baths: n })}>
                    {n == null ? "Any" : `${n}+`}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="fieldset">
              <legend>Property type</legend>
              <div className="chips">
                {types.map((t) => (
                  <button key={t.value} type="button" className="chip" aria-pressed={draft.types.includes(t.value)}
                    onClick={() => setDraft({ ...draft, types: toggle(draft.types, t.value) })}>
                    {t.label}
                  </button>
                ))}
              </div>
            </fieldset>

            {deal === "rent" && (
              <fieldset className="fieldset">
                <legend>Furnishing</legend>
                <div className="chips">
                  {(["furnished", "semi", "unfurnished"] as const).map((f) => (
                    <button key={f} type="button" className="chip" aria-pressed={draft.furnished.includes(f)}
                      onClick={() => setDraft({ ...draft, furnished: toggle(draft.furnished, f) })}>
                      {f === "semi" ? "Semi-furnished" : f[0].toUpperCase() + f.slice(1)}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            <fieldset className="fieldset">
              <legend>Must have</legend>
              <div className="chips">
                {amenities.map((a) => (
                  <button key={a.value} type="button" className="chip" aria-pressed={draft.amenities.includes(a.value)}
                    onClick={() => setDraft({ ...draft, amenities: toggle(draft.amenities, a.value) })}>
                    {a.label}
                  </button>
                ))}
              </div>
            </fieldset>

            {deal === "rent" && (
              <fieldset className="fieldset">
                <legend>Move in by</legend>
                <label className="field">
                  <span className="visually-hidden">Date you need to move in by</span>
                  <input type="date" value={draft.from ?? ""} onChange={(e) => setDraft({ ...draft, from: e.target.value || null })} />
                </label>
              </fieldset>
            )}
          </div>

          <footer className="sheet__foot">
            <button type="button" className="link-button" onClick={() => setDraft({ ...parseFilters(new URLSearchParams(), deal), term: draft.term, sort: draft.sort, view: draft.view })}>
              Clear all
            </button>
            <button type="submit" className="btn">
              <span>Show <span className="num">{draftCount}</span> {draftCount === 1 ? "home" : "homes"}</span>
            </button>
          </footer>
        </form>
      </dialog>
    </>
  );
}

