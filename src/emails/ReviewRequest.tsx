import { Link, Section, Text } from "@react-email/components";
import { COLORS, EmailButton, EmailLayout, OrderBadge, styles } from "./EmailLayout";
import type { EmailBrand, EmailOrder, EmailReview } from "./types";

// Sent once, about a week after delivery (cron or the owner's button): how the piece wears, plus a review.

export const reviewRequestSubject = (brand: string) => `Cum se simte noua piesă ${brand}?`;

export default function ReviewRequest({ brand, order, review }: { brand: EmailBrand; order: EmailOrder; review: EmailReview }) {
  return (
    <EmailLayout brand={brand} preview="O săptămână cu piesa ta gravată: ne spui cum a fost?">
      <Text style={styles.eyebrow}>O săptămână mai târziu</Text>
      <Text style={styles.heading}>Cum se simte noua piesă, {order.firstName}?</Text>
      <OrderBadge order={order} />
      <Text style={styles.text}>
        Au trecut câteva zile de când piesa ta a plecat din atelier. Ne-ar ajuta enorm să aflăm cum arată gravura după primele
        zile de purtat — două rânduri sincere contează mai mult decât orice reclamă pentru un atelier mic.
      </Text>
      <Section style={{ margin: "4px 0 18px" }}>
        <EmailButton href={review.reviewUrl}>Lasă o recenzie</EmailButton>
      </Section>

      <Section style={{ ...styles.card, backgroundColor: COLORS.surface }}>
        <Text style={styles.eyebrow}>Sfat de atelier</Text>
        <Text style={{ ...styles.text, margin: 0 }}>
          Alama capătă în timp o patină caldă; dacă vrei luciul din prima zi, șterge-o cu o lavetă din microfibră și puțină pastă
          de lustruit. Argintul se păstrează cel mai bine în săculețul din cutie, departe de parfum.
        </Text>
      </Section>

      {order.pieces.length > 0 && (
        <Text style={styles.muted}>
          Piesele tale:{" "}
          {order.pieces.map((piece, index) => (
            <span key={index}>
              {index > 0 && ", "}
              {piece.productUrl ? (
                <Link href={piece.productUrl} style={{ color: COLORS.green }}>
                  {piece.name}
                </Link>
              ) : (
                piece.name
              )}
            </span>
          ))}
          .
        </Text>
      )}
      <Text style={styles.muted}>
        Ceva nu e cum trebuie? Răspunde direct la acest e-mail: orice greșeală a atelierului o refacem gratuit. Dacă nu vrei să
        mai primești astfel de întrebări, răspunde cu „STOP”.
      </Text>
    </EmailLayout>
  );
}
