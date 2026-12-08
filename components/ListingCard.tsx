import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { facts, priceLine, statusLabel } from "@/lib/format";
import type { Card } from "@/lib/types";
import { Icon } from "./Icon";
import { SaveButton } from "./SaveButton";

export function ListingCard({ card, priority = false }: { card: Card; priority?: boolean }) {
  const price = priceLine(card);
  const status = statusLabel[card.status];
  const closed = card.status === "let" || card.status === "sold";
  return (
    <article className={`card${closed ? " card--closed" : ""}`}>
      <Link href={`/property/${card.slug}`} className="card__link">
        <div className="card__photo">
          {card.cover ? (
            <ViewTransition name={`photo-${card.id}`} share="morph" default="none">
              <Image
                src={card.cover.src}
                alt=""
                fill
                sizes="(max-width: 40rem) 100vw, (max-width: 70rem) 50vw, 33vw"
                quality={55}
                placeholder={card.cover.blur ? "blur" : "empty"}
                blurDataURL={card.cover.blur}
                priority={priority}
              />
            </ViewTransition>
          ) : (
            <div className="card__nophoto">
              <Icon name="photo" size={28} />
              <span>Photos coming soon</span>
            </div>
          )}
          {status && <span className={`tag tag--${card.status}`}>{status}</span>}
          {card.photoCount > 1 && <span className="card__count num">{card.photoCount} photos</span>}
        </div>
        <div className="card__body">
          <p className="card__price">
            <span className="num">{price.amount}</span>
            {price.unit && <span className="card__unit"> {price.unit}</span>}
          </p>
          <h3 className="card__title">{card.title}</h3>
          <p className="card__where">
            {card.suburb ? `${card.suburb}, ${card.city}` : card.city}
          </p>
          <ul className="card__facts" aria-label="Key facts">
            {facts(card).map((f) => (
              <li key={f}>{f}</li>
            ))}
            {card.term === "short" && <li>Short let</li>}
          </ul>
          <p className="card__ref num">{card.id}</p>
        </div>
      </Link>
      <SaveButton id={card.id} label={card.title} />
    </article>
  );
}
