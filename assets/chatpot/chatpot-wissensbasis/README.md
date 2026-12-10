# Chatpot – Datenpaket
Stand 10.12.2026. Nur Wissensbasis, kein fertiger Chatbot.

- knowledge.json: vollständige Blöcke; answer ist der unverändert ausspielbare Text in dritter Person.
- knowledge.md: redaktionelle Prüffassung.
- routing-index.json: kompakter Themenindex für spätere LLM-Zuordnung.
- fallback-index.json: lokale Triggerliste ohne API.

## Integration
Nur den Routing-Index (oder eine lokal vorgefilterte Teilmenge) an das LLM übergeben. Später ID und kurze Überleitung zurückgeben lassen; serverseitig ID validieren und answer aus knowledge.json anhängen. Keine Antworttexte erneut generieren lassen. Unpassende Fragen ohne ID behandeln. Für Fallback Groß-/Kleinschreibung und Bindestriche normalisieren, Wortgrenzen und Mehrwortphrasen berücksichtigen; bei mehreren gleichwertigen Treffern nachfragen. Negationen und Kontext können reine Trigger nicht zuverlässig erkennen. Keine erzwungene Zuordnung. Trigger sind nicht als fertiger Algorithmus getestet. Tokenverbrauch hängt vom Modell und späteren Prompt ab.

## Quellen und Freigaben
pdf = aktueller ATS-Lebenslauf vom 10.12.2026, anschreiben = historische Bewerbungen, ergänzung = aktuelle Nutzerangaben zu E-Learning, KI und Schulung. PDF hat bei Widersprüchen Vorrang. Die Beispielsätze sind redaktionell erzeugte Suchfragen, keine Quellenzitate.

Vor Veröffentlichung prüfen: historische Softwarekenntnisse und deren aktuelles Niveau; genaue Rolle bei Schulungen; Kunden-/Markennennungen und Freigabe der Arbeitsproben. Keine Behauptung über aktuelle Laborpraxis, formale UX-Research-Qualifikation, Auditorenzertifizierung oder professionelle Softwareentwicklung. Frühere Bewerbungsziele, Wohnadresse, Telefonnummer, E-Mail, Arbeitszeitwünsche, Kündigungsfrist und veraltete Portfolio-Links wurden bewusst nicht übernommen. Private Angaben auf Region und kreative Interessen begrenzt. Keine unveröffentlichten Medien enthalten. Zeitabhängige Arbeitgeberdaten regelmäßig aktualisieren. Keine vertraulichen Prüfnotizen auf öffentlich zugänglichen Server legen; für öffentliche Auslieferung genügt die jeweilige Antwort und ID.
