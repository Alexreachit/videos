/**
 * Tests für das Auslesen von Suchauftrags-Mails.
 * ACHTUNG: Die Mails hier sind selbst gebaute Nachbildungen typischer Layouts (keine echten Portal-Mails).
 * Mit einer echten Mail des Nutzers sollte der Parser nachgeprüft werden.
 */
import { describe, it, expect } from "vitest";
import { suchauftragAuslesen, inseratAusUrl, htmlZuText, abschnittAuslesen } from "@/lib/inserate/suchauftrag";
import { vorbewerten, felderAusInserat } from "@/lib/inserate/vorbewertung";
import { startProfil, BEWERTUNG_DEFAULT } from "@/lib/mapping";
import { mailVerarbeiten } from "@/lib/inserate/abruf";

const htmlMail = `<html><body><table>
<tr><td><a href="https://www.immobilienscout24.de/expose/151234567?referrer=SAVEDSEARCH&amp;utm_source=mail"><img src="x.jpg"></a></td></tr>
<tr><td><a href="https://www.immobilienscout24.de/expose/151234567?referrer=SAVEDSEARCH">Gepflegte 2-Zimmer-Wohnung mit Balkon in Gohlis</a></td></tr>
<tr><td>04155 Leipzig, Gohlis</td></tr>
<tr><td><b>Kaufpreis</b> 89.000&nbsp;&euro; &middot; <b>Wohnfläche</b> 52,5 m&sup2; &middot; <b>Zimmer</b> 2</td></tr>
<tr><td><a href="https://click.mail.example.de/track?u=https%3A%2F%2Fwww.immobilienscout24.de%2Fexpose%2F151999888%3Fref%3Dmail">Vermietete 3-Raum-Wohnung nahe Zentrum</a></td></tr>
<tr><td>06712 Zeitz</td></tr>
<tr><td>45.500 € | 61 m² | 3 Zi. | Hausgeld 210 €</td></tr>
<tr><td><a href="https://www.immobilienscout24.de/">Alle Treffer ansehen</a> <a href="https://www.immobilienscout24.de/abmelden">Abmelden</a></td></tr>
</table></body></html>`;

const textMail = `Neue Anzeigen für deinen Suchauftrag "ETW Halle"

Eigentumswohnung im Paulusviertel – vermietet
75.000 € VB
06114 Halle (Saale) - 48 m² - 2 Zimmer
Kaltmiete 360 €
https://www.kleinanzeigen.de/s-anzeige/eigentumswohnung-paulusviertel/2876543210-196-4321

Schöne Wohnung in Weißenfels
39.900 €
06667 Weißenfels - 55 m² - 2 Zimmer
https://www.kleinanzeigen.de/s-anzeige/schoene-wohnung-weissenfels/2876500000-196-1111

Suchauftrag verwalten: https://www.kleinanzeigen.de/m-meine-suchen.html`;

describe("Suchauftrags-Mails", () => {
  it("erkennt Inserats-Links, auch in Tracking-Links", () => {
    expect(inseratAusUrl("https://www.immobilienscout24.de/expose/151234567?x=1")?.id).toBe("151234567");
    expect(inseratAusUrl("https://click.x.de/t?u=https%3A%2F%2Fwww.immobilienscout24.de%2Fexpose%2F151999888")?.id).toBe("151999888");
    expect(inseratAusUrl("https://www.kleinanzeigen.de/s-anzeige/titel/2876543210-196-4321")?.id).toBe("2876543210-196-4321");
    expect(inseratAusUrl("https://www.immowelt.de/expose/2b3cd4e")?.portal).toBe("Immowelt");
    expect(inseratAusUrl("https://www.immobilienscout24.de/abmelden")).toBeNull();
  });

  it("liest HTML-Mail mit zwei Inseraten (Fußzeilen-Links werden ignoriert)", () => {
    const f = suchauftragAuslesen({ html: htmlMail });
    expect(f).toHaveLength(2);
    expect(f[0]).toMatchObject({ portal: "ImmoScout24", schluessel: "ImmoScout24:151234567", kaufpreis: "89000", wohnflaeche: "52.5", zimmer: "2", plz: "04155" });
    expect(f[0].ort).toMatch(/^Leipzig/);
    expect(f[0].titel).toContain("2-Zimmer-Wohnung");
    expect(f[1]).toMatchObject({ kaufpreis: "45500", wohnflaeche: "61", zimmer: "3", plz: "06712", ort: "Zeitz" });
    expect(f[1].url).toBe("https://www.immobilienscout24.de/expose/151999888");
  });

  it("liest Text-Mail (Kleinanzeigen) inkl. Kaltmiete", () => {
    const f = suchauftragAuslesen({ text: textMail });
    expect(f).toHaveLength(2);
    expect(f[0]).toMatchObject({ portal: "Kleinanzeigen", kaufpreis: "75000", wohnflaeche: "48", kaltmiete: "360", plz: "06114" });
    expect(f[0].titel).toBe("Eigentumswohnung im Paulusviertel – vermietet");
    expect(f[1]).toMatchObject({ kaufpreis: "39900", wohnflaeche: "55", plz: "06667", ort: "Weißenfels", titel: "Schöne Wohnung in Weißenfels" });
  });

  it("Hausgeld wird nicht als Kaufpreis gelesen", () => {
    expect(abschnittAuslesen("Hausgeld 250 € · 64 m²").kaufpreis).toBeNull();
  });

  it("htmlZuText dekodiert Entities", () => {
    expect(htmlZuText("<p>52&nbsp;m&sup2; &amp; 89.000&euro;</p>")).toBe("52 m² & 89.000€");
  });

  it("liest eine komplette .eml-Datei (multipart, quoted-printable)", async () => {
    const eml = [
      "From: Suchauftrag <noreply@example.de>", "To: ich@example.de", "Subject: 2 neue Wohnungen", "Date: Mon, 21 Dec 2026 08:00:00 +0100",
      "MIME-Version: 1.0", 'Content-Type: multipart/alternative; boundary="b1"', "",
      "--b1", "Content-Type: text/html; charset=utf-8", "Content-Transfer-Encoding: quoted-printable", "",
      htmlMail.replace(/=/g, "=3D"), "--b1--", "",
    ].join("\r\n");
    const gespeichert: unknown[] = [];
    const fake = { inserat: { findUnique: async () => null, create: async (x: unknown) => { gespeichert.push(x); return x; } } };
    const r = await mailVerarbeiten(fake as never, eml);
    expect(r).toEqual({ gefunden: 2, neu: 2 });
    expect((gespeichert[0] as { data: { mailBetreff: string } }).data.mailBetreff).toBe("2 neue Wohnungen");
  });
});

describe("Vorab-Bewertung", () => {
  const inserat = { titel: "Test", portal: "ImmoScout24", url: "", kaufpreis: "45500", wohnflaeche: "61", zimmer: "3", kaltmiete: null, plz: "06712", ort: "Zeitz" };

  it("ohne eigene Schätzwerte: keine erfundene Miete, keine Ampel", () => {
    const v = vorbewerten(inserat, startProfil(), BEWERTUNG_DEFAULT);
    expect(v.mieteMonat).toBeNull();
    expect(v.ampel).toBeNull();
    expect(v.preisProQm).toBeCloseTo(745.9, 1);
    expect(v.fehlt.join(" ")).toContain("Miete");
  });

  it("mit Schätzwerten: Miete = Fläche × Ortsmiete, als geschätzt markiert, Ampel nie grün", () => {
    const p = { ...startProfil(),
      "ortsmiete:Zeitz": { value: "5.5", status: "geschätzt" as const, quelle: "Test", datum: "2026-12-21" },
      inserateHausgeldQm: { value: "2", status: "geschätzt" as const, quelle: "Test", datum: "2026-12-21" } };
    const f = felderAusInserat(inserat, p);
    expect(f.kaltmieteIst).toMatchObject({ value: "335.5", status: "geschätzt" });
    expect(f.hausgeldNichtUmlagefaehig).toMatchObject({ value: "122", status: "geschätzt" });
    expect(f.bundesland).toMatchObject({ value: "ST", status: "geschätzt" });
    const v = vorbewerten(inserat, p, BEWERTUNG_DEFAULT);
    expect(v.mieteMonat).toBe(335.5);
    expect(v.bruttorendite).toBeCloseTo((335.5 * 12) / 45500, 6);
    expect(v.cfMonatZiel).not.toBeNull();
    expect(v.ampel).not.toBe("gruen"); // Pflichtdaten fehlen → nie grün
  });
});
