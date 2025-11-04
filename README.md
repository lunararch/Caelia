# Caelia
<img src="src/assets/caelia-logo-light.svg" alt="Caelia logo" width="150">

## Uitdagingen & Prestaties

### Uitdagingen
- **Responsive Design voor Complexe Layouts**: Het creëren van een volledig responsive interface die goed werkt op verschillende schermformaten was een grote uitdaging, vooral voor de grondplan-weergave en de admin panels. Het vereiste uitgebreid gebruik van Material-UI's responsive utilities en breakpoints.
- **State Management tussen Meerdere Entiteiten**: Het beheren van de relaties tussen verdiepingen, kamers, controls, scenes en timeslots vereiste een zorgvuldige planning van data flow en het gebruik van React Query voor efficiënte cache invalidatie.
- **LLM Integratie**: Het opzetten van een werkende integratie met LM Studio en het implementeren van natural language processing voor control-commando's was technisch uitdagend, vooral het parsen van gebruikersintenties en het vertalen naar concrete acties.
- **Visuele Representatie van Controls**: Het ontwikkelen van een intuïtieve visuele weergave van verschillende control types (licht, temperatuur, slot, audio) op het grondplan met duidelijke status-indicatoren vereiste meerdere iteraties.

### Prestaties
- **Volledig Responsive Interface**: Alle pagina's en componenten zijn geoptimaliseerd voor mobiel, tablet en desktop met consistente gebruikerservaring.
- **AI Assistant Implementatie**: Succesvolle integratie van een LLM-gebaseerde assistent die natuurlijke taal begrijpt en controls kan bedienen, inclusief voorbeeldvragen en error handling.



## Afgewerkte Functionaliteiten
- [x] **US1:** Verdiepingen beheren (CRUD) om een gebouw met meerdere verdiepingen te structureren.
- [x] **US2:** Kamers beheren (CRUS) om een grondplan (bovenaanzicht) per verdieping aan te maken. 
- [x] **US3:** Domotica controls beheren (CRUS) zodate deze beschikbaar zijn voor gebruikers.
- [x] **US4:** Globale scenes beheren (CRUD) zodat deze toegankelijk zijn voor alle gebruikers
- [x] **US5:** Tijdsloten koppelen aan scenes (CRUD) zodat deze periodiek actief worden
- [x] **US6:** Domotica controls zoeken, filteren, bekijken en aanpassen.
- [x] **US7:** Scenes (CRUD) beheren om eenvoudig eigen voorkeuren in te stellen.
- [x] **US8:** Scenes activeren en deactiveren om onmoddelijk een bepaalde situatie of sfeer te bekomen.
- [x] **US9:** De interface in dark/light/system modus zetten.
- [x] **US12:** Ondersteuning van voice commando's om de waarde van controls aan te passen of om scenes te activeren.
- [x] **US15:** Integratie met een LLM om de applicatie via chat te bevragen en bedienen


## Onvoltooide / Geplande Functionaliteiten
- [ ] Wake command voor de LLM.
- [ ] Text to speech zodat de LLM kan antwoorden op je gestelde vraag.
- [ ] **US10:** Een logging view met data die de wijzigingen aan controlsdata. bevat in verschillende views oa. een grafiek view en wat interessante data.
- [ ] **US11:** Meer geavanceerde tijdschema's kunnen instellen (weekdagen, kalender).
- [ ] **US13:** Verdiepingen en kamers interactief kunnen aanmaken via slepen, resize handles,... .
- [ ] **US14:** Verdiepingen en kamers in 3D weer te geven (met Three.js bv dmv react three fiber )