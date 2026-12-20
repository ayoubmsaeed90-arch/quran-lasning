QURAN LÄSNING – öppen version
=============================

En gratis anteckningsbok för Koranlärare. Du lägger till dina elever direkt
på sidan, skriver vad de läste varje lektion, och sidan håller koll på:

  - hur många lektioner varje elev har haft (och när det är betaldag)
  - närvarolistan som du kan skicka på WhatsApp
  - läxlistan med varje elevs senaste anteckning
  - en tabell, ett Google-kalkylark och Excel

Du behöver INTE ändra något i koden. Allt ställer du in på sidan.


SÅ SÄTTER DU UPP DEN (ca 5 minuter)
-----------------------------------
Du behöver ett Google-konto (Gmail).

1. Gå till script.google.com och tryck "Nytt projekt".

2. Klicka på "Namnlöst projekt" högst upp och döp det till: Quran Läsning

3. Filen Code.gs är redan öppen. Ta bort allt i den.
   Klistra in allt från filen Code.gs i den här mappen.

4. Tryck på + bredvid "Filer" och välj "HTML".
   Döp filen till:  Index
   Ta bort allt i den och klistra in allt från Index.html.

5. Tryck Ctrl + S för att spara.

6. Tryck "Driftsätt" (Deploy) > "Ny driftsättning" (New deployment).
   - Tryck på kugghjulet och välj "Webbapp" (Web app).
   - Kör som: Jag (Me)
   - Vem har åtkomst: Bara jag själv (Only myself)
   - Tryck "Driftsätt".

7. Google ber om lov. Tryck "Godkänn åtkomst", välj ditt konto.
   Om det står "Google har inte verifierat appen":
   tryck "Avancerat" och sedan "Gå till Quran Läsning".
   Tryck "Tillåt".
   (Det är normalt. Det är ditt eget skript på ditt eget konto.)

8. Kopiera länken som slutar på /exec och öppna den.
   Spara den som bokmärke på datorn och mobilen.

Första gången du öppnar sidan skapas kalkylarket
"Quran Läsning – anteckningar" automatiskt i din Google Drive.


PÅ SIDAN
--------
- + Lägg till elev: skriv namn och välj dagar (Mån–Sön).
  Väljer du bara lördag och söndag frågar sidan om du vill göra det
  till en Helg (då räcker det att eleven kommer en av dagarna).
- ⚙ Inställningar: ditt namn, gruppens namn och hur många lektioner
  eleverna betalar för åt gången (vanligt är 8).
- Sänd: Närvaro och Läxa. Tryck "Ändra format" för att skriva om texten
  precis som du vill ha den.


ÄR DET SÄKERT?
--------------
- Allt ligger på ditt eget Google-konto. Ingen annan server, ingen
  inloggning hos någon annan, inga API-nycklar.
- Välj alltid "Bara jag själv" vid driftsättning. Då kan ingen annan
  öppna din sida, även om de får länken.
- Dela inte kalkylarket med någon du inte litar på. Där finns dina
  elevers namn.
- Den som gav dig koden kan inte se dina elever eller anteckningar.


NÄR KODEN UPPDATERAS
--------------------
Klistra in de nya filerna, spara, och tryck
"Driftsätt" > "Hantera driftsättningar" > pennan > "Ny version" > "Driftsätt".
Länken blir densamma och dina anteckningar finns kvar.
