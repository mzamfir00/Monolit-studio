import { Section, Text } from "@react-email/components";
import { DeliveryBlock, Divider, EmailButton, EmailLayout, KeyValue, OrderBadge, styles } from "./EmailLayout";
import type { EmailBrand, EmailOrder, EmailProduction } from "./types";

// Sent once, when the order reaches its M20 (allocated or engraving): which machine, which tool, what comes next.

export const productionStartedSubject = () => "Piesa ta a intrat în atelier (Gravograph M20)";

const NEXT_STEPS = [
  ["Gravare", "Vârful de diamant sau freza urmează fișierul vectorial, la scară reală, în milimetri."],
  ["Baie cu ultrasunete", "Îndepărtăm așchiile microscopice și uleiul de prelucrare din fiecare canal."],
  ["Lustruire și control", "Verificăm textul literă cu literă, sub lupă, înainte de ambalare."],
  ["Ambalare și expediere", "Primești AWB-ul pe e-mail imediat ce coletul pleacă din atelier."],
] as const;

export default function ProductionStarted({
  brand,
  order,
  production,
}: {
  brand: EmailBrand;
  order: EmailOrder;
  production: EmailProduction;
}) {
  return (
    <EmailLayout brand={brand} preview={`Comanda ${order.number} a fost așezată pe Gravograph M20.`}>
      <Text style={styles.eyebrow}>În atelier</Text>
      <Text style={styles.heading}>{order.firstName}, piesa ta a intrat pe mașină.</Text>
      <OrderBadge order={order} />
      <Text style={styles.text}>
        {production.stage === "ENGRAVING"
          ? "Gravura a început. Piesa este fixată în menghina mașinii, iar scula urmează fișierul tău, la scară reală."
          : "Am verificat textul, am pregătit fișierul vectorial la scară reală și am alocat piesa uneia dintre mașinile noastre Gravograph M20."}{" "}
        Nu folosim laser: fiecare literă este trasă mecanic în metal, așa că rezistă purtării zilnice.
      </Text>

      {production.machines.map((machine) => (
        <Section key={machine.machine} style={styles.card}>
          <Text style={styles.eyebrow}>{machine.role}</Text>
          <Text style={{ ...styles.text, fontWeight: 600, margin: "0 0 10px" }}>{machine.machine}</Text>
          <KeyValue
            rows={[
              ["Tehnică", machine.method],
              ["Adâncime", machine.methodNote],
              ["Piese", machine.pieces.join(", ")],
            ]}
          />
        </Section>
      ))}

      <Divider />
      <Text style={styles.subheading}>Ce urmează</Text>
      <KeyValue rows={NEXT_STEPS.map(([step, note], index) => [`${index + 1}. ${step}`, note])} />

      <Section style={{ margin: "20px 0 8px" }}>
        <EmailButton href={order.trackingUrl}>Urmărește fiecare etapă</EmailButton>
      </Section>
      <DeliveryBlock delivery={order.delivery} />
    </EmailLayout>
  );
}
