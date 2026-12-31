import { Body, Container, Head, Hr, Html, Link, Preview, Section, Text } from "@react-email/components";
import type { CSSProperties, ReactNode } from "react";
import { formatRon } from "@/lib/format";
import type { EmailBrand, EmailOrder } from "./types";

// Shared frame for every transactional e-mail, in the hub's palette (ivory paper, imperial green, brushed
// brass). Inline styles only: e-mail clients ignore stylesheets and CSS variables.

export const COLORS = {
  paper: "#F7F5F0",
  surface: "#EFECE6",
  card: "#FFFFFF",
  ink: "#181818",
  muted: "#5D5A55",
  line: "#DDD8CF",
  green: "#1E352F",
  brass: "#8A6B36",
} as const;

const SERIF = "'Cormorant Garamond', Georgia, 'Times New Roman', serif";
const SANS = "'Plus Jakarta Sans', 'Helvetica Neue', Arial, sans-serif";

export const styles = {
  eyebrow: {
    fontFamily: SANS,
    fontSize: "11px",
    letterSpacing: "0.24em",
    textTransform: "uppercase",
    color: COLORS.brass,
    margin: "0 0 8px",
  },
  heading: { fontFamily: SERIF, fontSize: "30px", lineHeight: "1.15", fontWeight: 500, color: COLORS.ink, margin: "0 0 16px" },
  subheading: { fontFamily: SERIF, fontSize: "21px", lineHeight: "1.25", fontWeight: 500, color: COLORS.ink, margin: "0 0 10px" },
  text: { fontFamily: SANS, fontSize: "15px", lineHeight: "1.65", color: COLORS.ink, margin: "0 0 14px" },
  muted: { fontFamily: SANS, fontSize: "13px", lineHeight: "1.6", color: COLORS.muted, margin: "0 0 8px" },
  small: { fontFamily: SANS, fontSize: "12px", lineHeight: "1.55", color: COLORS.muted, margin: "0" },
  card: { backgroundColor: COLORS.card, border: `1px solid ${COLORS.line}`, padding: "20px 22px", margin: "0 0 18px" },
  hr: { borderColor: COLORS.line, margin: "18px 0" },
  mono: { fontFamily: "'JetBrains Mono', Menlo, Consolas, monospace", fontSize: "13px", letterSpacing: "0.04em" },
} satisfies Record<string, CSSProperties>;

export function EmailLayout({ brand, preview, children }: { brand: EmailBrand; preview: string; children: ReactNode }) {
  return (
    <Html lang="ro">
      <Head>
        <meta name="color-scheme" content="light only" />
        <meta name="supported-color-schemes" content="light" />
      </Head>
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: COLORS.paper, margin: 0, padding: "24px 0" }}>
        <Container style={{ maxWidth: "600px", margin: "0 auto", padding: "0 16px" }}>
          <Section style={{ padding: "8px 0 20px", textAlign: "center" }}>
            <Link href={brand.siteUrl} style={{ textDecoration: "none" }}>
              <Text
                style={{
                  fontFamily: SANS,
                  fontSize: "24px",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: COLORS.ink,
                  margin: 0,
                }}
              >
                {brand.brand}
              </Text>
            </Link>
            <Text style={{ ...styles.eyebrow, margin: "6px 0 0" }}>Atelier de gravură mecanică · Gravograph M20</Text>
          </Section>
          <Section style={{ backgroundColor: COLORS.card, border: `1px solid ${COLORS.line}`, padding: "32px 28px" }}>
            {children}
          </Section>
          <Section style={{ padding: "20px 8px 0", textAlign: "center" }}>
            <Text style={styles.small}>
              {brand.legalName} · CUI {brand.cui} · {brand.regCom}
              <br />
              {brand.address}
              <br />
              <Link href={`mailto:${brand.email}`} style={{ color: COLORS.muted }}>
                {brand.email}
              </Link>{" "}
              · {brand.phone}
            </Text>
            <Text style={{ ...styles.small, marginTop: "10px" }}>
              <Link href={`${brand.siteUrl}/termeni-si-conditii`} style={{ color: COLORS.muted }}>
                Termeni și condiții
              </Link>{" "}
              ·{" "}
              <Link href={`${brand.siteUrl}/politica-retur`} style={{ color: COLORS.muted }}>
                Politica de retur
              </Link>{" "}
              ·{" "}
              <Link href={`${brand.siteUrl}/politica-confidentialitate`} style={{ color: COLORS.muted }}>
                Confidențialitate
              </Link>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

/** Solid call-to-action link (a table-free "button" that survives Outlook). */
export function EmailButton({ href, children, secondary }: { href: string; children: ReactNode; secondary?: boolean }) {
  return (
    <Link
      href={href}
      style={{
        display: "inline-block",
        backgroundColor: secondary ? COLORS.card : COLORS.green,
        color: secondary ? COLORS.green : COLORS.paper,
        border: `1px solid ${COLORS.green}`,
        padding: "12px 22px",
        fontFamily: SANS,
        fontSize: "12px",
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        textDecoration: "none",
        margin: "0 8px 10px 0",
      }}
    >
      {children}
    </Link>
  );
}

/** Two-column label/value row built from a table, the only layout every e-mail client agrees on. */
export function KeyValue({ rows }: { rows: Array<[string, ReactNode]> }) {
  return (
    <table role="presentation" cellPadding={0} cellSpacing={0} style={{ width: "100%", borderCollapse: "collapse" }}>
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label}>
            <td style={{ ...styles.muted, padding: "3px 12px 3px 0", width: "38%", verticalAlign: "top", margin: 0 }}>{label}</td>
            <td style={{ ...styles.text, fontSize: "14px", padding: "3px 0", verticalAlign: "top", margin: 0 }}>{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function OrderBadge({ order }: { order: Pick<EmailOrder, "number" | "placedAt"> }) {
  return (
    <Text style={{ ...styles.muted, margin: "0 0 20px" }}>
      Comanda <span style={{ ...styles.mono, color: COLORS.ink }}>{order.number}</span> · {order.placedAt}
    </Text>
  );
}

/** Where the parcel goes: courier address or Sameday easybox. */
export function DeliveryBlock({ delivery }: { delivery: EmailOrder["delivery"] }) {
  return (
    <Section style={styles.card}>
      <Text style={styles.eyebrow}>Livrare</Text>
      <Text style={{ ...styles.text, margin: "0 0 4px", fontWeight: 600 }}>{delivery.method}</Text>
      <Text style={{ ...styles.muted, margin: 0 }}>
        {delivery.recipient}
        {delivery.lines.map((line) => (
          <span key={line}>
            <br />
            {line}
          </span>
        ))}
      </Text>
    </Section>
  );
}

export const money = formatRon;

export function Divider() {
  return <Hr style={styles.hr} />;
}
