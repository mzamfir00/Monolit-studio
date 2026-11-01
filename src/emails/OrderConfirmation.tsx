import { Column, Img, Row, Section, Text } from "@react-email/components";
import { COLORS, DeliveryBlock, Divider, EmailButton, EmailLayout, KeyValue, OrderBadge, money, styles } from "./EmailLayout";
import type { EmailBrand, EmailOrder } from "./types";

// Sent once the card payment is confirmed: the receipt, every engraving exactly as it will be cut, the invoice.

export function orderConfirmationSubject(order: Pick<EmailOrder, "number">) {
  return `Comanda ${order.number} este confirmată — plata a fost primită`;
}

export default function OrderConfirmation({ brand, order }: { brand: EmailBrand; order: EmailOrder }) {
  return (
    <EmailLayout brand={brand} preview={`Plata a fost primită. Piesele tale intră în coada atelierului ${brand.brand}.`}>
      <Text style={styles.eyebrow}>Confirmare comandă</Text>
      <Text style={styles.heading}>Mulțumim, {order.firstName}. Comanda ta este confirmată.</Text>
      <OrderBadge order={order} />
      <Text style={styles.text}>
        Plata cu cardul a fost primită. Piesele tale intră acum în coada atelierului: verificăm textul, alegem scula potrivită
        (vârf de diamant sau freză rotativă) și le programăm pe una dintre cele trei mașini Gravograph M20. Îți scriem din nou
        când gravura începe.
      </Text>

      <Section style={{ margin: "8px 0 4px" }}>
        <EmailButton href={order.trackingUrl}>Urmărește comanda</EmailButton>
        {order.invoiceUrl && (
          <EmailButton href={order.invoiceUrl} secondary>
            Descarcă factura PDF
          </EmailButton>
        )}
      </Section>

      <Divider />
      <Text style={styles.subheading}>Ce gravăm pentru tine</Text>
      {order.pieces.map((piece, index) => (
        <Section key={index} style={styles.card}>
          <Row>
            <Column style={{ verticalAlign: "top" }}>
              <Text style={{ ...styles.eyebrow, margin: "0 0 4px" }}>{piece.atelier}</Text>
              <Text style={{ ...styles.text, fontWeight: 600, margin: "0 0 2px" }}>{piece.name}</Text>
              <Text style={{ ...styles.muted, margin: "0 0 10px" }}>
                {piece.variant} · {piece.quantity} {piece.quantity === 1 ? "bucată" : "bucăți"}
              </Text>
            </Column>
            <Column style={{ verticalAlign: "top", textAlign: "right", width: "120px" }}>
              <Text style={{ ...styles.text, fontWeight: 600, margin: 0 }}>{money(piece.totalBani)}</Text>
            </Column>
          </Row>
          <KeyValue rows={piece.details.map(([label, value]) => [label, value])} />
          {piece.symbol && (
            <Row style={{ marginTop: "10px" }}>
              <Column style={{ width: "64px", verticalAlign: "middle" }}>
                <Img src={piece.symbol.imageUrl} width="56" height="56" alt={`Simbol: ${piece.symbol.name}`} />
              </Column>
              <Column style={{ verticalAlign: "middle" }}>
                <Text style={{ ...styles.muted, margin: 0 }}>Simbol vectorial: {piece.symbol.name}</Text>
              </Column>
            </Row>
          )}
        </Section>
      ))}

      {order.addons.length > 0 && (
        <Section style={styles.card}>
          <Text style={styles.eyebrow}>Accesorii de atelier</Text>
          <KeyValue rows={order.addons.map((addon) => [`${addon.quantity} × ${addon.name}`, money(addon.totalBani)])} />
        </Section>
      )}

      <Section style={{ ...styles.card, backgroundColor: COLORS.surface }}>
        <KeyValue
          rows={[
            ["Subtotal", money(order.subtotalBani)],
            ["Transport", order.shippingBani === 0 ? "Gratuit" : money(order.shippingBani)],
            ["Total plătit (TVA inclus)", <strong key="total">{money(order.totalBani)}</strong>],
          ]}
        />
        {order.invoiceLabel && <Text style={{ ...styles.small, marginTop: "8px" }}>Factura {order.invoiceLabel}</Text>}
      </Section>

      <DeliveryBlock delivery={order.delivery} />

      <Text style={styles.muted}>
        Ai observat o greșeală în textul de gravat? Răspunde la acest e-mail cât mai repede, înainte ca piesa să intre pe mașină:
        după gravare, metalul nu mai poate fi corectat. Piesele personalizate nu se pot returna (art. 16 lit. c din O.U.G.
        34/2014), însă orice greșeală a atelierului o refacem gratuit, oricând.
      </Text>
    </EmailLayout>
  );
}
