# Usability testen

De volgende key-task usability tests zijn uitgevoerd met 1 proefgebruiker. Doel: controleren of belangrijke beheertaken en gebruikersinteracties duidelijk en vlot verlopen.

## Test 1 — Verdieping aanmaken (admin)
- Taak: Maak een nieuwe verdieping aan.
- Resultaat: De gebruiker vond gemakkelijk hoe een nieuwe verdieping moet worden aangemaakt. Geen problemen.

## Test 2 — Kamer toevoegen aan verdieping (admin)
- Taak: Voeg een nieuwe kamer toe aan de aangemaakte verdieping.
- Resultaat: De gebruiker wist niet dat hij eerst op de gecreëerde verdieping moest klikken voordat hij een kamer kon toevoegen. Dit was niet duidelijk uit de UI.
- Aanbeveling: Maak de flow explicieter door een tooltip of disabled state te tonen ("Selecteer eerst een verdieping") of verplaats de add-knop contextueel naar de geselecteerde verdieping.

## Test 3 — Control toevoegen aan kamer (admin)
- Taak: Voeg een nieuwe control toe aan de kamer.
- Resultaat: De gebruiker vond de add-knop voor controls niet direct omdat deze niet inline staat met de andere twee add-knoppen.
- Aanbeveling: Maak de positie en styling van alle add-knoppen consistent zodat deze direct zichtbaar en herkenbaar zijn.

## Test 4 — Scene aanmaken (admin)
- Taak: Maak een nieuwe scene aan.
- Resultaat: Dit verliep vlot. Geen problemen.

## Test 5 — Controls wijzigen (gebruiker)
- Taak: Meld aan als gewone gebruiker en wijzig enkele controls op het control beheren scherm.
- Resultaat: Dit verliep vlot. Geen problemen.

## Test 6 — AI-assistent gebruiken
- Taak: Gebruik de ingebouwde AI om taken uit te voeren via spraak of chat.
- Resultaat: Dit verliep vlot. Geen problemen.

## Conclusie
De belangrijkste issues:
1. Onduidelijke flow bij het toevoegen van kamers (gebruiker moet eerst verdieping selecteren).
2. Inconsistente positionering van de add-knop voor controls (niet inline met andere add-knoppen).

Overige functionaliteit (verdieping maken, scene aanmaken, controls wijzigen, AI-assistent) verliep zonder problemen.
