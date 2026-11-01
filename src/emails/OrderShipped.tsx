import { Section, Text } from "@react-email/components";
import { DeliveryBlock, EmailButton, EmailLayout, KeyValue, OrderBadge, styles } from "./EmailLayout";
import type { EmailBrand, EmailOrder, EmailShipment } from "./types";

// Sent once, when the AWB is generated (or typed in) and the order leaves the workshop.

export const orderShippedSubject = (order: Pick<EmailOrder, "number">) => `Comanda ${order.number} a plecat din atelier`;

export default function OrderShipped({
  brand,
  order,
  shipment,
}: {
  brand: EmailBrand;
  order: EmailOrder;
  shipment: EmailShipment;
}) {
  return (
    <EmailLayout
      brand={brand}
      preview={`AWB ${shipment.awb} · ${shipment.courier} · livrare estimată ${shipment.expectedDelivery}.`}
    >
      <Text style={styles.eyebrow}>Expediată</Text>
      <Text style={styles.heading}>Piesa ta este pe drum, {order.firstName}.</Text>
      <OrderBadge order={order} />
      <Text style={styles.text}>
        A trecut prin baia cu ultrasunete, a fost lustruită, verificată literă cu literă și ambalată în atelier. Coletul a fost
        predat curierului.
      </Text>

      <Section style={styles.card}>
        <KeyValue
          rows={[
            ["Curier", shipment.courier],
            [
              "AWB",
              <span key="awb" style={styles.mono}>
                {shipment.awb}
              </span>,
            ],
            ["Livrare estimată", shipment.expectedDelivery],
          ]}
        />
      </Section>

      <Section style={{ margin: "4px 0 8px" }}>
        {shipment.courierTrackingUrl && <EmailButton href={shipment.courierTrackingUrl}>Urmărește coletul</EmailButton>}
        <EmailButton href={order.trackingUrl} secondary={Boolean(shipment.courierTrackingUrl)}>
          Detaliile comenzii
        </EmailButton>
      </Section>

      <DeliveryBlock delivery={order.delivery} />
      <Text style={styles.muted}>
        {order.delivery.isLocker
          ? "Când coletul ajunge în easybox, Sameday îți trimite prin SMS și în aplicație codul de deschidere. Ai la dispoziție, de regulă, 48 de ore să îl ridici."
          : "Curierul te sună înainte de livrare. Ține telefonul aproape: un colet nepredat se întoarce în atelier."}
      </Text>
    </EmailLayout>
  );
}
