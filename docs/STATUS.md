# Status — Rutgers' Recepten (bijgewerkt 15 november 2026)

Lees dit eerst in een nieuwe Claude Code-sessie, samen met CLAUDE.md (invarianten) en PLAN.md §0 (besluiten).
Losse ideeën voor later (niet gepland) staan in **docs/IDEAS.md**; eerste idee: voedingswaarden en macro's
(17 okt). Stijn wil eerst het XP/level-plan (6D) en de rest afmaken.

## Deel deze app (16 dec; op 17 dec naar `next` en `main`, na een ja van Stijn: "Ja, zet live")
Stijn: "in de recepten-app mis ik ook trouwens gewoon een deel deze app knop." Gebouwd: **Meer** → **Recepten & delen** → **Deel deze app** (`src/components/AppShareButton.tsx`): één zin plus het adres, via het deelmenu binnen de tik, en anders naar het klembord (`shareOrCopy` in `src/share-actions.ts`). Ook vanuit NEXT het adres van de gewone app (`appInfo.inviteUrl`). Telt niet mee voor badges of XP. Tests: `tests/share-app.test.ts`; in Chrome geprobeerd met en zonder deelmenu. DEVICE-TEST rij 129 (127 en 128 horen bij de live versie). Handboek bij Delen.

## V1c-10c (Fable, 15 nov): panter — leesbaarheidsronde en het printje scrolt mee op halve snelheid
Gabi (15 nov, na V1c-10b): "some things are hard to read: 'nothing yet, type above' in shopping, the name, the calories, the gluten-free/diet icons; check black/beige text without a white background; and make the background scroll along, twice as slow." **Parallax:** `src/panter-parallax.ts` (nieuw; `initPanterParallax()` in main.tsx): het printje staat op een vaste laag `#panter-bg` achter de app (panter.css; één tegel hoger dan het venster, verborgen onder andere thema's; body effen) die elke `.screen`-scroll volgt met `translate3d(0, -(scrollTop/2 mod 216)px, 0)` — alleen een transform per frame, dus geen repaint; routewissel zet hem terug; reduced-motion zet hem stil. `panterOffset`/`scrolledScreen` zijn puur en getest (`tests/panter-parallax.test.ts`). **Leesbaarheid:** een runtime-audit in de dev-app (script over alle tekstnodes in `.screen`: geen voorouder met dekkende achtergrond = los) vond per scherm precies wat nog op het printje stond; alles gerepareerd in panter.css (Home: Verder met, Alleen de vaste lijst, de stippel-herinnering, Laatst gekookt; recept: kcal-regel, dieetversie-stippeltab, "4 pers.", timerchips; kookstand-voortgang; editor-nummers en NL/EN-tags; Meer-profielknop; XP-blok op Mijn profiel; In & uit-tabs en -geschiedenis; Deel-tekens; elke lege staat; checkpagina; en panelen voor lijstblokken, gangpaden, weekslots, proto- en vaste rijen). Daarna op 24 schermtoestanden nul losse tekstnodes. Code-audit: workflow wf_f374616f-209 (tien lezers per schermgroep, Fable-model, 2,2 M tokens) voor toestanden die de dev-app niet toonde: 155 vondsten, waarvan 56 al door panter.css gedekt en de meeste overige door de runtime-ronde; de rest is erbij gezet — `--press` is onder panter dekkend (crème `#efe3c9` / zwartpaars `#2a1f30`) zodat een ingedrukte rij, chip, tegel of kaart het printje nooit doorlaat, labels voor `.detail-variant-of`, `.detail-translate`, `.translation-badge`, `.saved-flag` (recept), `.ip-summary-main` (importvoorbeeld), `.cr-count`/`ul.cr-done` (nakijken), `ul.dw-list` (woordenboek), `ul.facts`/`.timer-display` (checkpagina), `.seg` (taalkeuze op Deel), `.shop-banner`, `.detail-week.on`, de bootregel, en `.diet-label` in de kopbalk in balkletters. Niet gedaan (bewust): uitgeschakelde knoppen (opacity op een crème vlak), `.celebrate-word` (eigen schaduw), de snackbar (eigen donkere laag) en alles in een sheet. DEVICE-TEST rij 125 stap 9.

## V1c-11 (Fable, 15 nov): dagplafonds voor de badges die je kunt spammen (stil)
Stijn: "de verras-me-badge is kapot: 365 keer Verras me spammen speelt alle levels vrij; max 10 per dag voor de badge, zonder dat te laten weten; andere makkelijk te cheaten badges ook aan banden." Gebouwd door Fable zelf (geen workflow). `src/domain/features.ts`: `DAILY_CAPS` per feature-id, alleen de badges met tiers: surprise 10, timer 10, cookMode 5, planCook 5, listMade 3, standingList 10, dictEdit 25, variant 5, planShared 5, listShared 5, deltaShared 5 (eenmalige badges hebben aan één keer genoeg). Elk tellertje in `features.log` onthoudt sinds nu de lokale dag van de laatst getelde keer en het aantal van die dag (`day: { d, n }`, `featureDayOf` via days.ts); `bumpFeature` geeft voorbij het plafond HETZELFDE log terug (`===`), en `src/features.ts` schrijft dan niets en kijkt niet naar nieuwe badges. `normalizeFeatureLog` houdt een geldige `day` en laat een kapotte weg; `mergeFeatureLogs` (restore) houdt de latere dag, bij dezelfde dag het hoogste aantal; een oud log zonder `day` begint bij de volgende tik te tellen. Het plafond geldt per telefoon (twee profielen delen de dag), de badge telt per lid zoals altijd. Niets in de UI zegt het; geen handboekrij (Stijn: stil). Bestaande opgeblazen tellers worden niet teruggedraaid: verdiende badges blijven verdiend. Tests: `tests/features.test.ts` (plafond, volgende dag, zonder plafond, eigen tabel, oud log, normalize/merge). DEVICE-TEST rij 126.

## V1c-10b (Fable, 15 nov): het panterthema opnieuw ontworpen — echt printje, Klassiek én Hot pink & zwart, zwarte balken, panterconfetti, nieuw masker
Gabi's oordeel over V1c-10 (via Stijn, met twee voorbeeldfoto's): "het ziet eruit als goud-modus met een schrale achtergrond; ik wil ook hot pink & black; de letters zijn nu ook goud, sommige bruin en sommige geel". Stijn: "doe meer je best, ze verdient beter; begin opnieuw met het panterontwerp", tijdens het bouwen "nu ziet het eruit als tepels, blijf dichter bij mijn voorbeelden" (→ de bruine kern vult de ring), en "die panterconfetti is echt een goed idee, ook het pantermasker, maak wel mooi". Gebouwd door Fable zelf in de dev-app (geen workflow); ontwerp in docs/specs/ei-gabi.md §1d–§1f (spoiler blijft spoiler: hoe het vrijspeelt staat daar alleen). **Het printje** is nu een naadloze SVG-tegel (216 px) uit `tools/panter-tile.py` (geseed, `python tools/panter-tile.py` schrijft de data-URI's in `src/styles/panter.css`): grillige rozetten met een gevulde bruine kern en dikke zwarte boogstukken, massieve vlekken en kleine vlekjes, dicht bij Stijns voorbeelden. **Eén blad** `src/styles/panter.css` (laatst geïmporteerd) vervangt de oude blokken in base/shopping/xp.css. **Twee smaken** in plaats van vier: Klassiek is een LICHT thema (het printje is de pagina, crème kaarten, bruine kaartkopjes, okergele accentwoorden, zwarte knoppen met zandletters) en Hot pink & zwart een DONKER (hot pink printje, zwarte kaarten, roze letters); de kop- en navigatiebalk zijn in beide zwart met zand- of roze letters, en de statusbalk volgt de balk (`PANTER_BAR`). 'sneeuw'/'paars' uit de eerste versie vallen terug op Klassiek. **Leesbaarheid**: tekst staat nooit los op het printje — lijsten (`ul.list`, `.menu`, `ul.ing`) zijn panelen, sticky letters krijgen een label, en een generieke regel geeft losse kopjes/labels een inline label en losse alinea's een paneel, plus gerichte regels (Home-begroeting en levelpil, A–Z-rand, tabstrip, tegelnamen, instellingenrij, categorie- en metaregel van een recept, kookstand-kop, formulierlabels, secundaire knoppen); alle hoofdschermen zijn in beide smaken op 434 en 375 px bekeken. **Panterconfetti**: nieuwe look 'panter' in Confetti.tsx (110 gevlekte snippers in twee golven, drie soorten, kleuren via `--pc-*`-tokens zodat hij ook onder een ander thema werkt), bruikbaar en in de mix zolang het ei gevonden is (`PANTER_CONFETTI_STYLE`, geen unlock, badges aan of uit), tegel Panterconfetti na Gewoon in Jouw stijl, en het ei viert ermee. **Masker** opnieuw getekend in de printkleuren (maskerade-vorm, oog-gaten, vijf rozetten, lintjes). Jouw stijl toont op de tegel Panter het printje zelf in de gekozen smaak. Check, 2032 tests (nieuw: twee kleuren, panterconfetti bruikbaar/tegel, maskerkleuren), build, build:next en validate:data groen. DEVICE-TEST rij 125 herschreven.

## V1c-10 (Fable, 15 nov): Gabi's ei — het panterprint-thema met vier kleuren en een masker voor de avatar (hoe het vrijspeelt: alleen in docs/specs/ei-gabi.md, spoiler)
Gebouwd volgens docs/specs/ei-gabi.md (lichte workflow, twee bouwers + integrator; run-id wf_6b027015-4e1). Gabi's eigen easter egg, omdat ze jaloers is op goud; Stijn wil niet weten hoe het vrijspeelt, dus dat staat hier bewust niet. **Thema:** `Theme` += 'panter' met dezelfde plumbing als goud: device-local setting `theme.panterUnlocked` plus localStorage-spiegel `recepten.theme.panterFree` voor de eerste paint (`panterAvailable`, `panterThemeFree`, `effectiveTheme(t, goldFree, panterFree)`), `unlockPanterEgg()` zet het thema meteen op Panter. Vier kleuren via `theme.panterColor` (Klassiek, Roze, Sneeuwpanter, Paars) als attribuut `data-panter` op `<html>`; het printje (rozetten uit radial-gradients) staat alleen op body en op kop- en navigatiebalk, kaarten blijven effen. Jouw stijl → Thema: tegel Panter (🐆, "geheim ontdekt") alleen als hij vrij is, met daaronder **Kleur**. Beide settings staan in `DEVICE_LOCAL_SETTINGS`: het ei gaat niet mee in een back-up. Het ei geeft een snackbar en confetti (bestaande `celebrate('milestone')`); een tweede keer alleen een snackbar. **Masker:** nieuw ontgrendelsoort `{ egg }` (`EGG_IDS = ['panter']`, rarity legendary, `isUnlocked` met `ctx.eggs`, validator en normalisatie weigeren onbekende eieren); `glasses-panter` "Pantermasker"/"Leopard mask" met echte oog-gaten (evenodd); AvatarSheet toont dicht "Geheim" / "Komt vrij met een geheim.". 170 avatar-onderdelen. DEVICE-TEST rij 125 (zonder de manier). Geen handboekrij (eieren staan niet in het handboek).
**Integrator (15 nov):** geen ontbrekende i18n-keys. Check, 2025 tests, build, build:next en validate:data groen. Acceptatie in de dev-app op 375 px, NL en EN: ei → thema meteen Panter, snackbar en confetti; tweede keer "Je hebt dit al. Grrr."; Kleur wisselt `data-panter` (alle vier bekeken op Home, Recepten, een recept, Boodschappen en Meer, leesbaar); Pantermasker vrij onder Bril → Legendarisch en zichtbaar op de grote avatar. Open punten voor Fable staan onder "Open (V1c-10)" hieronder.
**Open (V1c-10):** (a) `unlockPanterEgg` schakelt ook bij 'already' naar Panter; (b) `StyleState.panterFree` is optioneel (`panterFree?: boolean`) zodat bestaande testbouwers niet breken; (c) de Kleur-sectie verschijnt alleen als Panter gekozen én vrij is; (d) de 70 %-alpha op kop/nav gebruikt `color-mix` (iOS 16.2+, Chrome 111+); (e) een randgeval van de ei-controle staat in het integratorrapport van deze run (spoiler, niet hier); (f) `tools/avatar-sheet.ts` zet het masker onder "Badge-onderdelen" (alleen de ontwikkeltool).

**Besluiten Fable na de lens (15 nov):** (1) de controle van het ei zit nu op de hele getypte regel (nieuwe prop `onLine` op ExtraField, vóór het splitsen en parsen) en niet meer per geplaatst item: alleen precies de regel telt, een hoeveelheid ervoor, een komma-lijst of een geplakte lijst niet (spec §2); de spec is op dat punt bijgewerkt. (2) DEVICE-TEST rij 125 noemt niet waar het ei zit (de lens had gelijk: "doe dat op Boodschappen" verraadde te veel); stap 1 is alleen "Gabi weet hoe je het vrijspeelt." (3) Nog een keer vrijspelen zet het thema ook op Panter (bouwer A); de kop- en navigatiebalk gebruiken `color-mix` (iOS 16.2+, Chrome 111+). De manier van vrijspelen staat alleen in docs/specs/ei-gabi.md.
## V1c-2 (Fable, 15 nov): Mensen en sturen — huisgenoot of vriend met wisselbare rol, één plakvak, één Stuur-venster, het woord kaartje verdwijnt
Gebouwd volgens docs/specs/verbeterronde-1c.md blok V1c-2 (lichte workflow, vier bouwers + integrator; run-id wf_6b2995e5-10a). **Model:** een vriend is nu een `Member` met `role: 'friend'` (`MemberRole`, `roleOf`, `housematesOf`, `friendsOf`, `setRole`, `friendMembersFromSnapshots` in src/domain/household.ts); de oude vrienden-snapshots (`friend: true` zonder lid) worden één keer bij boot een vriend-lid (`migrateFriendSnapshots` in het nieuwe src/people.ts, vlag `household.rolesMigrated`, alleen toevoegen); een ontvangen kaart wijzigt nooit een rol (`applyPersonCard`). Huisgenoten alleen: Samen-badges, Badges-tabbladen, Het verhaal; iedereen: kookkalender, Meer (labeltjes), afzenders In & uit, ontvangers van Stuur en Deel je nieuwe recepten. **Huishouden & vrienden:** kaart **Mensen** met **Voeg huisgenoot toe** · **Voeg vriend toe** · **Stuur mijn voortgang**; één toevoeg-paneel (Huisgenoot | Vriend, het ene plakvak, "of" **Typ een naam**); per rij **Stuur**, **Maak vriend/Maak huisgenoot**, **Stuur terug** (V1c-9), Bewerk, Verwijder; `PersonCardRow` vervangt de twee kaartrijen (ook in In & uit: **Voeg toe als huisgenoot** / **Voeg toe als vriend** / **Werk … bij**, Herstel mijn voortgang blijft). **Sturen:** src/sendto.ts (voortgangs- en wie-ik-ben-zin, `planDeltaFor`, `joinParts`, `logSent`) en `SendSheet` (vinkjes Mijn voortgang/Wie ik ben en Nieuwe recepten, één Deel met delen zoals V2, Kopieer; te groot → doorverwijzing naar Deel je nieuwe recepten); Mijn profiel heeft één tegel 📤 Stuur mijn voortgang, Profielen een knop per profiel; MemberCardPanel/ProgressSharePanel/ProgressShareToggle zijn weg. **Woorden:** "kaartje", "lid", "leden" en "Sync mijn voortgang" uit UI, deelzinnen, landing, handboek (01, 02, 03, 04, 05, 07) en DEVICE-TEST (oude rijen bijgewerkt, nieuwe rij 124 NL/EN). Integrator: dode keys `progress.update`, `progress.friends`, `badges.members` ("Leden") weg — de Badges-tabs hebben nu `household.members` ("Huisgenoten") als aria-label; dode export `memberCardMessage` en selector `.my-card-head` weg; commentaren bijgewerkt. Acceptatie in de dev-app (375 en 360 px, NL en EN): paneel met Vriend voorgekozen, plakken van voortgang + wie-ik-ben toont twee personen met **Voeg … toe als …**, rolwissel heen en terug, Stuur-venster (Kopieer valt in de preview terug op het tekstvak), In & uit met beide knoppen en daarna **Werk Carla bij**, eigen voortgang toont de V1c-9-regel, Oma toevoegen/verwijderen, Stuur terug opent, Badges-tabs alleen huisgenoten, geen horizontale scroll. **Open voor Fable/Stijn:** (1) `buildProgressShareMessage` is ongewijzigd (de spec noemt een slot "… om {name} toe te voegen of bij te werken." maar ook "pas alleen huishouden/lid aan"; de zin bevat geen van beide); (2) twee mensen van dezelfde andere telefoon (zelfde `deviceId`) delen via `snapshotsForMember` (V1c-9b: id, anders telefoon-id) elkaars voortgang wanneer één van beiden geen eigen snapshot heeft — gezien in de dev-app, niet door dit blok veroorzaakt; (3) de V1c-9b-wezen staan nu onder de lijst in de kaart Mensen (de kaart Vrienden bestaat niet meer); (4) nooit gestuurd en 0 eigen recepten → "alles wat je zelf maakte (0)", uitgeschakeld; (5) "Prijskaartjesbril" (avatar-onderdeel, rij 116 en handboek 07) houdt zijn naam.

**Besluiten Fable na de lens (15 nov):** (1) een back-up van vóór de rollen (terugzetten op een nieuwe of gewiste telefoon) bevat vrienden alleen als snapshots met `friend: true`, terwijl de eenmalige migratie al gedraaid had: Opslag draait `migrateFriendSnapshots(true)` nu direct na elke restore (idempotent), zodat die vrienden meteen terug zijn in Vrienden, Meer, kalender en afzenders. (2) `snapshotsForMember` matcht niet meer op telefoon-id alleen: twee profielen op één telefoon delen dat id en leenden elkaars voortgang (bevinding integrator); alleen id of naam. (3) `buildProgressShareMessage` ongewijzigd (de zin bevatte geen huishouden/lid). (4) DEVICE-TEST rij 100 zegt nu Stuur mijn voortgang (fixer). Gate-restanten nagelopen door Fable: geen oude woorden meer in DEVICE-TEST; in het handboek alleen nog de interne ids (`kaartje-delen`, `lid-toevoegen`) en het woord Prijskaartjesbril.
## V1c-9b (Fable, 15 nov): snapshots horen bij een persoon, niet bij een id
Na de deploy van V1c-9 miste de knop Stuur terug op Gabi's telefoon: de voortgang stond onder Stijns oude profiel-id, zijn rij had het nieuwe (een kaartje dat op naam matcht neemt het id van het kaartje over, en een gewiste telefoon stuurt een nieuw id). Nieuw in src/domain/progress.ts: `snapshotsForMember` (id, anders deviceId, anders gevouwen naam; nieuwste eerst), `snapshotForMember` (levelregel) en `bestSnapshotForMember` (Stuur terug: de hoogste XP). HouseholdScreen en MoreScreen gebruiken ze; tests in tests/progress.test.ts. Dit verklaart ook "met share progress werkt het level niet bij". **Vervolg (zelfde dag):** op Gabi's telefoon stond onder Stijns rij ook geen levelregel, dus de bewaarde voortgang hangt bij niemand (andere naam, of nooit bewaard). Daarom toont de kaart Vrienden nu ook "bewaarde voortgang die bij niemand hoort" (`orphans`: niet-vriend, bij geen enkel lid passend) met Stuur terug en Verwijder (`progress.orphans`). **Uitkomst (15 nov):** ook daar stond niets; Gabi had alleen ooit Stijns kaartje geplakt (vandaar zijn avatar), nooit een voortgang. Niets terug te sturen; Stijn begint opnieuw en maakt voortaan een back-up en deelt zijn voortgang af en toe, zodat Stuur terug een volgende keer wél werkt.

## V1c-9 (Fable, 15 nov): Stuur terug en Herstel mijn voortgang — level, badges en 90 kookdagen terug uit de voortgang die een ander bewaarde
Stijn wiste zijn Chrome-opslag; Gabi's telefoon bewaart zijn laatst gedeelde voortgang. Gebouwd volgens docs/specs/verbeterronde-1c.md blok V1c-9 (lichte workflow, twee bouwers + integrator; run-id wf_ad149019-c9f). **Stuur terug** (Huishouden & vrienden): op een huisgenoot van een andere telefoon met bewaarde voortgang en op elke vriend klapt `ProgressReturnPanel` open (Deel, Kopieer link, iPhone-regel, geen QR); het `#x=`-token is ongewijzigd (`cardOfSnapshot` zonder `receivedAt`/`friend`, `buildProgressEnvelope`, `at` = `receivedAt`), de zin in de taal van de snapshot; badges uit = geen knop. **Herstel mijn voortgang** (In & uit én het plakvak van Huishouden & vrienden): op een eigen kaart (`cardStatus` 'local') met badges aan en meer XP dan nu; `restoreProgress` (src/progress-restore.ts) zet de kookdagen terug (18:00 lokale tijd, `loggedAt` nu, dubbele dag/recept overgeslagen; `addCookEntries`), voegt de badges stil bij `badges.earned` en zet de rest als overgedragen XP in de nieuwe setting `xp.carried` (`carriedXpFor`, `deriveXp`-event 'carried'; reist mee in de back-up), daarna een stille `settleXp`, `refreshUnlocks`, `recheckActiveBadges` en één 'in'-logrij. Handboekrijen `voortgang-terugsturen` en `voortgang-herstellen`, DEVICE-TEST rij 123 (NL + EN). check/test (84 bestanden, 1996 tests)/build/build:next/validate:data groen. Dev-app (375 px, NL en EN): paneel onder Gabi (huisgenoot) en Kees (vriend), één tegelijk, gedecodeerde link zonder `receivedAt`/`friend` en met `at` = ontvangstmoment; herstel van een eigen kaart met 12.000 XP gaf precies 12.000 XP, de kookdagen om 18:00, de badges erbij, geen pops of confetti; nogmaals plakken = "die voortgang zie je al"; badges uit = de regel "Zet eerst Badges aan". **Integrator:** op een huisgenootrij met drie knoppen (Stuur terug · Bewerk · Verwijder) drukten de knoppen de naam en levelregel tot één woord per regel; die rij krijgt nu de klasse `has-return` en zet de knoppen rechts op een eigen regel (src/styles/settings.css). **Afwijkingen ter beoordeling (Fable):** (1) bij "niets te herstellen" toont de kaart de bestaande regel `progress.local` ("… die voortgang zie je al."), niet `household.cardLocal` zoals de spec noemt; de Feitencheck klopte daar niet met de code — één key wisselen in `localPart()` van `ProgressCardRow` als je het letterlijk wilt; (2) de logrij na het herstel gaat met `void … .catch` (zoals `applyProgressCard`), zodat een mislukte logrij een gelukt herstel niet tot fout maakt; (3) `progress.restoreHint` zegt "1 badges" bij één badge (de spec heeft geen enkelvoud); (4) er is geen `xp.kind.*`-tabel, dus geen `xp.kind.carried`; (5) na een herstel kan `recheckActiveBadges` nog badges vinden die de teruggezette kookdagen opleveren (met toast en XP bovenop het kaartje); (6) `badges.earned` wordt buiten de serialisatieketen van badges.ts geschreven (zoals de spec beschrijft). Niet gecommit.

**Besluiten Fable na de lens (15 nov):** (1) de lens zag dat `recheckActiveBadges()` na het herstel de ladders van Samen (eerste-hap, huiskok) kon toasten mét confetti, want de teruggezette kookdagen tellen ook voor 'all'; nu staat `registerEarnedSilently()` direct na het schrijven van de badges, vóór de berekening van de overgedragen XP (zodat het totaal exact op het kaartje blijft) en vóór de hercontrole (die dan niets nieuws vindt). (2) Bij "niets te herstellen" blijft de bestaande regel `progress.local`; de spec is gecorrigeerd. Bekend en cosmetisch: "1 badges" in de hint. Voor Stijn: Gabi vernieuwt de app, tikt bij zijn naam op Stuur terug → Deel; Stijn kopieert het hele bericht, In & uit → Plak van klembord → Herstel mijn voortgang.
## V1c-8 (Fable, 15 nov): controlelijst — regel in één tik niet nodig, kleine − en + ernaast
Stijn (15 nov): het minnetje op de controlelijst (na Maak de lijst) haalt kleine stappen weg en een regel wegkrijgen kost twintig tikken. Direct gebouwd: `ProtoRow` toont links ✕ (`shop.notNeeded`, zet de regel op 0 = "niet nodig") of, op een doorgestreepte regel, ↺ (`shop.restore`, wist de aanpassing zodat het uitgerekende aantal terugkomt), en rechts de smallere − en + (`.pr-small`, 34 px breed, 44 px hoog) met de bestaande stapregel. Zelfde component in het venster Aantal aanpassen. Handboekrij `week-en-boodschappen.aantal-aanpassen`, DEVICE-TEST rij 122 (NL + EN). Geen logica-wijziging, geen nieuwe tests.

## V1c-7 (Fable, 10 nov): "Ongeldige receptcode" bij Gabi — duidelijker melding met het aantal tekens
Stijns link (zijn versie van de nasi, `#r=`, 2607 tekens) decodeert met de huidige code foutloos, ook na de plak-opschoning; `inbox.invalid` ontstaat alleen als een gevonden code niet te lezen is, dus de code was bij Gabi afgebroken of veranderd. Nieuw: `inbox.invalidToken` (NL/EN) met het aantal gevonden tekens en de instructie het hele WhatsApp-bericht te kopiëren; `pasteProblemOf(e, token)` in src/paste.ts, plus een `console.warn` met sleutel en lengte. Oorzaak aan Gabi's kant nog open (link getikt → voorproefje in de WhatsApp-browser, of een gekopieerde link die te vroeg stopt).
**Vervolg (10 nov, screenshot):** 1236 van 2607 tekens kwamen aan; in het vak stond alleen de link. Nieuw `glueToken` (src/domain/token.ts, met `extractTokenSpans`): een code die door een regeleinde, zachte afbreking of onzichtbaar teken is gebroken wordt weer aan elkaar geplakt vóór de melding (src/paste.ts én de plakscan van HouseholdScreen); tests in tests/paste.test.ts. Een écht ingekorte link blijft onherstelbaar; dan is de volgende stap kortere links voor de iPhone.

## V1c-3 (Fable, 10 nov): deelknop naast het sterretje bij eigen recepten
Stijn (10 nov): "bij recepten die geen klassiekers zijn, naast het sterretje ook gewoon een deel-knop". Direct gebouwd door Fable: in `src/screens/RecipeScreen.tsx` krijgt een eigen of ontvangen recept (`editable`, dus `origin.kind !== 'builtin'`) in de receptkop een tweede knop `.fav-btn.share-btn` met een deel-pijltje (aria-label `recipe.shareQuick` "Deel dit recept" · "Share this recipe") die naar `/share/<id>` gaat, hetzelfde doel als **Deel** in de knoppenrij; een klassieker houdt alleen de ster. CSS in browse.css (`.share-btn`), handboekzin bij `recepten.receptpagina`, DEVICE-TEST rij 121 (NL + EN). Geen nieuwe tests (geen logica).

## V1c-1 (Fable, 9 nov): Huishouden & vrienden — huisgenoten, Plak een kaartje of voortgang, vast blok Vrienden met Voeg vriend toe
Gebouwd volgens docs/specs/verbeterronde-1c.md, blok V1c-1, optie A (Stijn 9 nov: "doe maar optie a"; lichte workflow, één bouwer + integrator; run-id wf_b1b70b08-104). Geen modelwijziging: een vriend blijft een voortgangs-snapshot met `friend: true`. **Bouwer A:** i18n letterlijk uit de spec (`household.title` "Huishouden & vrienden", `intro`, `members`/`memberCount`/`memberOne` → huisgenoten, `add` "Typ een huisgenoot", `addViaLink` "Plak een kaartje of voortgang" met nieuwe `addViaLinkHint`, `cardIosHint` met de nieuwe plakrij; nieuw `addHint`, `addSubmit` "Voeg toe", `friendsEmpty`, `addFriend` "Voeg vriend toe", `friendHint`); HouseholdScreen: kaart **Vrienden** altijd zichtbaar onder Huisgenoten (leeg: uitleg), knop **Voeg vriend toe** scrolt het plakvak naar het midden (zonder animatie bij Beweging verminderen), zet de focus erin en toont de blauwe regel (`.friend-hint`, `var(--cobalt)`, `role="status"`) tot er tekst in het vak staat of een kaart gevonden is; typ-kaartje met hint en opslagknop **Voeg toe**, hint ook boven de knop onderaan; handboek 05 (`lid-toevoegen` en `huishouden` hernoemd, nieuwe rij `vriend-toevoegen`; 223 rijen), HANDLEIDING/HANDBOOK opnieuw gegenereerd; DEVICE-TEST: oude labels vervangen in rij 52 en 58 (NL en EN), rij 120 in de NL- én EN-tabel (EN door de bouwer vertaald, stap 6 zet de app op Nederlands; *Grandma* zoals de placeholder).
**Integrator (9 nov):** geen ontbrekende i18n-keys. Eén opknapper: de effect-afhankelijkheden van `friendHint` kregen `friendHint` erbij, zodat een tik op Voeg vriend toe terwijl er al tekst in het vak staat de regel meteen weer uitzet (anders verscheen hij alsnog na het wissen; spec: alleen zolang het vak leeg is). check, test (84 bestanden, 1984 tests), build, build:next en validate:data groen (handboek alleen de 2 bekende `lijstje-plakken`-waarschuwingen). Dev-app 375 px, NL en EN: kop **Huishouden & vrienden** / **Household & friends**, nieuwe uitleg, "Huisgenoten · 1 huisgenoot" / "Housemates · 1 housemate", blok Vrienden zonder vrienden met de uitleg en **Voeg vriend toe** / **Add friend**; de tik zet het plakvak in het midden (top 324 px van 812), focus erin, blauwe regel met de spectekst; typen laat de regel verdwijnen, wissen brengt hem niet terug; typ-kaartje met kop **Typ een huisgenoot**, hint en **Voeg toe** / **Add**. Rij 120 klopt met de gebouwde code. **Niet zelf beslist:** rij 52/58 en handboekrij `voortgang-ontvangen` noemen het scherm nog **Huishouden** / **Household** (de spec vroeg geen hernoeming; validator OK). Niet op een echte telefoon getest: DEVICE-TEST rij 120.

## V9b (Fable, 9 nov): voedingswaarden van schatting naar tabelwaarde — USDA nu, NEVO later
Gebouwd volgens docs/specs/verbeterronde-9b.md §1a–§1b (lichte workflow met data-fase: twee bouwers + integrator, daarna de Sonnet-koppelronde §1c en de toepasser; run-id wf_454c9c2e-ac0; tweede data-ronde wf_436cc33b-93b). **Tools (A):** `NutritionItem.ref?` (code in de brontabel); validator: `ref` 1–16 tekens en alleen bij usda/nevo, kcal-afwijking is bij usda/nevo een waarschuwing (`warn: `-prefix, `validateNutrition` → `warnings`), bij estimate een fout; nieuw `tools/nutrition-match.ts` (eigen CSV-parser, `stateFromName`, genormaliseerde tabel `code,name,name2,category,kcal,protein,fat,carbs,fibre,sodium_mg,alcohol,state`, `--normalize usda` streamt food_nutrient.csv, `scoreCandidate`/`bestCandidates` (8, score > 0, gelijk → kortere naam), `--candidates <bron>` → `data/llm/nutrition/match-input-<bron>-NN.json`, 80 ids per batch); `apply-nutrition --from-tables <bron>` (USDA: koolhydraten − vezels; zout = natrium × 2,5 / 1000; ontbrekende kcal uit de macro's; ontbrekende vezels/natrium → 0 met `note:`; rang estimate 0 < usda 1 < nevo 2, gelijk of hoger vervangt; weigert onbekende code/id, niet-voedsel, som > 101, negatief; nieuwe `note` in nutrition.json); script `nutrition-match`; tests in tests/nutrition-match.test.ts (13) en tests/validate-nutrition.test.ts (+8). **Teksten (B):** `recipe.nutriNote` en `more.nutritionSource` nieuw (NL/EN letterlijk uit de spec), nieuw `dict.per100Source` en `nutri.source.estimate|usda|nevo`; woordenboekdetail: onder Per 100 g een `<small>`-regel "Bron: …" (geen source = schatting); handboekrijen `recepten.voedingswaarden` en `instellingen-en-opslag.voedingswaarden`, HANDLEIDING/HANDBOOK opnieuw gegenereerd; DEVICE-TEST rij 119 in de NL- én EN-tabel (direct na 118; EN zoekt *onion* en *smoked sausage*).
**Integrator (9 nov):** niets hoefde samengevoegd of bijgemaakt te worden (geen ontbrekende i18n-keys). check, test (84 bestanden, 1982 tests), build, build:next en validate:data groen (nutrition.json 1448 items, 0 fouten, 0 waarschuwingen; handboek alleen de 2 bekende `lijstje-plakken`-waarschuwingen). `nutrition-match -- --normalize usda`: data/work/tables/usda.csv met **6781** regels (de 7.793 van de spec min 1012 producten uit de zeven overgeslagen categorieën). `-- --candidates usda`: match-input-usda-01…19 (18 × 80 + 8 = 1448 ids), 141 ids zonder kandidaat. Dev-app 375 px, NL en EN: woordenboek *ui* → "Bron: schatting" en *rookworst* → "Source: estimate" (klopt: nog niets toegepast), voetnoot onder de kcal-uitklap van Miesalade ("Gemiddelde waarden … 18 van de 18 regels geteld." / "Average values … 18 of 18 lines counted."), bronregel onder Over in beide talen; rij 119 klopt met de gebouwde code (de verwachting "Bron: USDA, 40 kcal" bij ui pas na de koppelronde).
**Steekproef kandidaten (tien ids) en een probleem voor Fable:** goed bovenaan of in de top-8: ui (#1 Onions, raw, 40 kcal), prei (#1 Leeks raw), olijfolie (#2 Oil, olive, salad or cooking), bloem (#1 Wheat flour, white, all-purpose), rookworst (#7 Sausage, smoked link sausage, pork; #8 Polish smoked), kipfilet (#6 Chicken breast, skinless, boneless, meat only, raw — #1–3 zijn vleeswaren), tomaten-uit-blik (#5 Tomatoes, red, ripe, canned, packed in tomato juice; "plum" uit *tinned plum tomatoes* haalt ook ingeblikte pruimen binnen), kikkererwt (#1 canned, drained solids), slagroom (#1 Cream, fluid, heavy whipping). **Fout: kaneel** — de top-8 is Baobab powder, Tomato powder en zes soorten gehakt ("ground"); "Spices, cinnamon, ground" haalt score 0 en valt af. Oorzaak in de puntentelling zoals de spec hem schrijft: USDA zet vaak een groepswoord vóór de eerste komma ("Spices, …", "Nuts, …", "Seeds, …", "Cheese, …", "Milk, …", "Fish, …"), dan levert de productnaam maar +1 en kost het groepswoord −2. Zo missen o.a. kaneel, zwarte peper, tijm (alleen "Thyme, fresh"), oregano en majoraan (lege lijst), amandel, walnoot en hazelnoot (leeg), sesamzaad, pijnboompit, ricotta, karnemelk ("Milk, buttermilk"); bij vis redt de +2 voor raw het nog (zalm: "Fish, salmon, …, raw" staat erin). Niet gerepareerd: de puntentelling is volgens §2 niet aan Opus. Gevolg als de koppelronde zo draait: die ids krijgen `none` en blijven schatting (veilig, minder dekking). Een mogelijke reparatie voor Fable: de −2 alleen tellen als het eerste komma-deel zelf een token van de vraag bevat, of een korte lijst USDA-groepswoorden (spices, nuts, seeds, cheese, milk, fish, oil, …) niet als "eerste deel" rekenen; daarna `--candidates usda` opnieuw.
**Keuzes van bouwer A die de spec niet regelt (Fable bevestigt):** (1) het ui-voorbeeld van de spec: "spring or scallions" staat na de komma, dus de −2 scheidt "Onions, raw" niet van "Onions, spring or scallions…, raw" (beide 5); alleen "kortere naam eerst" zet raw bovenaan — test checkt dat; (2) een id met "gekookt" krijgt cooked +2; (3) defaultUnit pot telt als blik; (4) de vraag bevat ook `en.many` (anders matcht "potato" nooit "Potatoes"), bij NEVO ook `nl.many`; (5) diakrieten weg bij het splitsen; (6) meerdere toestandswoorden: cooked > canned > dried > raw ("cooked, boiled, drained" = cooked); (7) een tabelregel zonder eiwit, vet of koolhydraten wordt geweigerd; (8) ontbrekende kcal krijgt ook een `note:`-regel; (9) kandidaat-`name` is alleen de primaire naam (bij NEVO ziet Sonnet dan alleen de Nederlandse naam). Bouwer B: in de EN-tabel van rij 119 zet stap 4 de app op Nederlands (zoals rij 118).
**Koppelronde USDA (toepasser, 9 nov):** alle negentien `data/llm/nutrition/match-usda-NN.json` aanwezig en geldig (1448 antwoorden, elke id precies één keer, elke `choice` uit de eigen kandidatenlijst, `none` steeds met `choice` null). Antwoorden: **358 sure, 276 close, 814 none**. `apply-nutrition --from-tables usda`: **634 items vervangen** (0 gehouden, 0 geweigerd, 0 bestandsfouten), 23 `note:`-regels (22× vezels ontbreken in de tabel → 0, o.a. de rijstsoorten via 168931/169760, garnaal, pannenkoek, tempe, wafel; 1× natrium ontbreekt bij physalis → zout 0); geen evidente fout in de tool, niets hersteld. Nu per bron: **usda 634, estimate 814, nevo 0** (1448 items; de git-diff vervangt alleen items die `estimate` waren, geen item verdwenen of bijgekomen, plus de nieuwe `note` uit de spec; data/ingredients.json onveranderd). `validate:data` groen: nutrition.json 0 fouten, **20 waarschuwingen** (kcal-afwijking bij usda, o.a. adukiboon, chiazaad, gort, haverzemelen, spliterwt, fajitakruiden/taco-kruidenmix 322 tegen 197 uit de macro's, witbrood). Ter controle: ui 40 kcal (170000 Onions, raw), olijfolie nu 884 (USDA) i.p.v. 900. `measure-grams`: dekking ongewijzigd, kcal p.p. van de klassiekers verschuift ±10–50 (Miesalade met rundvlees 570 → 560). `npm test` (1982) en `npm run check` groen. **Vijf close-koppelingen voor Fable:** rookworst → 174584 "Sausage, smoked link sausage, pork" (260 → 309 kcal); mosterd → 172234 "Mustard, prepared, yellow" (120 → 60); mayonaise → 167736 "Mayonnaise dressing, no cholesterol" (680 → 688); kookroom → 171255 "Cream, fluid, half and half" (160 → 131); zalm → 173688 "Fish, salmon, chinook, raw" (200 → chinook). **Let op (niet zelf veranderd):** DEVICE-TEST rij 119 verwacht bij rookworst "Bron: schatting" (of NEVO), maar rookworst is nu als close aan USDA gekoppeld en toont "Bron: USDA"; en rij 118 stap 6 verwacht bij olijfolie "Per 100 g: 900 kcal" (Fables besluit bij V9), nu 884 kcal uit USDA (171413 "Oil, olive, salad or cooking", sure). Twijfels uit de koppelagents die Fable kan nalopen: kaneel/kruiden/noten kregen `none` door de kandidatenscore (zie de steekproef hierboven), schorseneer en prei sure ondanks 2–4× de schatting, mossel none (schatting met schelp?), tijm none (alleen vers in de kandidaten).

**Herstel na de lens (9 nov):** drie gereproduceerde bevindingen. (1) Merkwaarden: vijf toegepaste USDA-regels waren merkproducten (SR Legacy heeft merkregels in gewone categorieën, die `--normalize` niet wegfiltert): eiwitreep (SOUTH BEACH), energiedrank (RED BULL), jus (HEINZ), kefir (LIFEWAY) en tabasco (TABASCO). In de match-bestanden hersteld: tabasco → 174527 "Sauce, ready-to-serve, pepper or hot" (close, generiek); eiwitreep, energiedrank, jus en kefir → `none` (alleen merk- of ongelijke kandidaten), en hun schatting uit HEAD teruggezet (de tool zet een `usda`-item bij `none` niet terug). **Open voor Fable:** voorkomen dat dit bij een volgende ronde (NEVO, herkoppelen) terugkomt — (a) een filter in `tools/nutrition-match.ts` dat regels met een woord in hoofdletters (merknaam, zoals SR Legacy die schrijft) of een bedrijfsnaam vooraan uit de kandidaten haalt, of (b) geen code, alleen een regel in de opdracht voor de koppelagents ("merkregel = `none`"). (2) DEVICE-TEST rij 119 (NL en EN): het voorbeeld voor "Bron: schatting" is rookworst/smoked sausage → **speculaas** (blijft een schatting; rookworst is close aan USDA gekoppeld). (3) zilvervliesrijst → 169703 "Rice, brown, long-grain, raw" (sure, was ten onrechte `none`). Opnieuw toegepast met `--from-tables usda`: **356 sure, 275 close, 817 none**; **631 vervangen**; nu per bron **usda 631, estimate 817, nevo 0**; validate:data 0 fouten, 20 waarschuwingen; check, test (1982), build, build:next groen.

**Besluiten Fable en tweede data-ronde (9 nov, NEVO erbij):** Stijn accepteerde de RIVM-voorwaarden en zette NEVO-online 2025/9.0 (2.328 producten, pipe-CSV met decimale komma's) in `data/work/tables/nevo/`; een python-script in de scratchpad maakte er de genormaliseerde `nevo.csv` van (waarden ongewijzigd, Nederlandse naam + Engelse naam en synoniemen). De puntentelling van de naamzoeker is herzien (het integrator-probleem): het hoofddeel is het komma-deel met de meeste treffers, synoniemen van `name2` zijn eigen delen, een kandidaat moet een woord van de hoofdnaam bevatten (anker), merkregels in HOOFDLETTERS vallen af, NEVO-vulwoorden (gem, bereid, av) zijn stopwoorden en Engelse meervouden worden netjes enkelvoud (tomatoes → tomato); tests erbij. Daarna `--candidates` opnieuw voor beide tabellen: 876 USDA-ids met een veranderde lijst zijn herkoppeld (156 sure, 190 close, 530 none) en alle 1448 ids zijn aan NEVO gekoppeld (543 sure, 284 close, 621 none; 2 keuzes buiten de lijst weggegooid). Toegepast met de rangorde nevo > usda > schatting: **825 nevo, 254 usda, 369 schatting**; dekking blijft 99,8 %; validator 0 fouten, 29 waarschuwingen (kcal met vezelenergie bij kruiden, zaden en peulvruchten, zoals de spec voorzag). Steekproef: ui 37 kcal (Ui rauw), olijfolie 900 (Olie olijf-), prei 28 (NEVO, USDA zei 61), rookworst 304 (Worst rook- gekookt gem), kwark, hagelslag, karnemelk, kaneel, ricotta, kipfilet, bloem, rijst en pasta allemaal juist. Verschillen NEVO/USDA boven 1,8× (25 ids) zijn verklaarbaar (vers vs gedroogd, Nederlandse mosterd vs Amerikaanse); NEVO wint. De verplichte RIVM-zin staat onder Over, in de voetnoot en in de note van nutrition.json; DEVICE-TEST rij 119 gebruikt nu ui (NEVO), kikkererwt (USDA) en speculaaskruiden (schatting), rij 118 houdt 900 kcal voor olijfolie. Wat nog schatting is: vooral kruiden-specerijen (50), wereldproducten (40), dranken (39) en vlees-vis (36). De CSV's blijven buiten git (`data/work/tables/`), de match-bestanden gaan mee (`data/llm/nutrition/`, incl. `rematch/`).

## V9 (Fable, 9 nov): voedingswaarden — kcal per portie met uitklap, grammen-dekking, nutrition.json
Gebouwd volgens docs/specs/verbeterronde-9.md §1a–§1c (lichte workflow met data-fase, drie bouwers + integrator; daarna verwerkt de toepasser de negentien batches; run-id wf_28d14a9f-685). **Domein + tools (A):** nieuw `src/domain/nutrition.ts` (`Nutrients`, `NutritionItem`, `NON_FOOD_AISLES`, `PINCH_GRAMS`, `NUTRITION_MIN_COVERAGE` 0,5, `KCAL_ROUND` 10, `lineQty`, `lineGrams`, `recipeNutrition`, `roundNutrients`; eenheid opgelost zoals `aggregate.contributionOf`); `Ingredient.gramsPerMl?` als eigen veld (niet `gramsPer.ml`, boodschappenlijst ongemoeid); validator: `gramsPer` in [0,05, 5000] (bestaande 1612 waarden zitten tussen 2 en 2000), `gramsPerMl` in [0,2, 2,0], `validateNutrition` (schema, ids, geen niet-voedsel, som macro's ≤ 101, zout ≤ 100, kcal binnen max(15 %, 20 kcal)); nieuw `tools/apply-nutrition.ts` (`--check`/`--apply`, `all` = batch-*.json; weigert per item met bestand/id/reden) en `tools/measure-grams.ts` (schrijft docs/measure-grams.md, met top-20 recepten op dekking); scripts `measure-grams` en `apply-nutrition`; `data/nutrition.json` als skelet met olijfolie, bloem en ui; tests/nutrition.test.ts en tests/validate-nutrition.test.ts. **App (B):** `src/nutrition.ts` (signals `nutritionTable`/`nutritionEnabled`, `loadNutrition()` met `import()` in een eigen chunk, fout → lege tabel), setting `nutrition.show` (standaard aan, reist mee in de back-up), `NutritionLine` onder de metaregel van de receptpagina (`shownLines`, `base` = porties van het getoonde recept), schakelaar Voedingswaarden onder Temperatuur, bronregel onder Over, "Per 100 g" in het woordenboekdetail. **Docs (C):** handboekrijen `recepten.voedingswaarden` en `instellingen-en-opslag.voedingswaarden` (222 rijen), DEVICE-TEST rij 118 NL + EN (receptnaam vult de toepasser in).
**Integrator:** check, test (83 bestanden, 1960 tests), build, build:next en validate:data groen (handboek: alleen de 2 bekende waarschuwingen van `lijstje-plakken`; nutrition.json 3 items OK). Eén opknapper: de JSDoc van `EntryDetail` stond na B's invoeging boven `oneDecimal`; teruggezet. Dev-app 375 px, NL en EN: met alleen het skelet haalt één klassieker de drempel (Tomatensalsa bij kabeljauw, 1 van 2 regels, "≈ 10 kcal p.p. · 50 % bekend"); uitklap toont Per portie / Energie … Zout en de noot "1 van de 2 regels geteld", tweede tik klapt dicht; met een tijdelijke testtabel in het geheugen (via het signal in de browser, geen bestand aangeraakt) gaf Hutspot "≈ 650 kcal p.p. · 67 % bekend", 8 personen kiezen liet de regel gelijk, de kookstand had geen `.nutri`, schakelaar uit → regel weg, weer aan → terug; met de echte tabel geen regel op Hutspot (17 %, onder de drempel). Woordenboek olijfolie: "Per 100 g — 884 kcal · eiwit 0 g · vet 100 g · koolhydraten 0 g" en in het Engels "… protein 0 g · fat 100 g · carbs 0 g"; EN-regel "≈ 10 kcal per serving · 50 % known", tabel Per serving met Energy … Salt; bronregel onder Over in beide talen. Geen consolefouten.
**Keuzes van de bouwers die de spec niet letterlijk regelt (Stijn/Fable kijken):** (1) een pinch-eenheid zonder getal ("snufje zout") telt als 1 via `PINCH_GRAMS` (totaal 1929 regels met een hoeveelheid i.p.v. Fables 1906); (2) niet-voedselregels tellen niet in `total` (kritische lezer punt 7); (3) apply-nutrition: dubbele id in één run geweigerd (eerste wint), `unitGrams` ook in [0,05, 5000], getallen op één decimaal geschreven, `--check` eindigt met 1 bij een weigering; `--check all` op de negentien batches: 1431 aanvaard, 17 geweigerd (o.a. venkelzaad, macro's samen 111 g) — dat is werk van de toepasser; (4) zichtbare titel "Per portie" boven het tabelletje (de key bestaat en DEVICE-TEST zegt "de tabel heet Per portie"); (5) onzichtbare `::after` maakt het tikvlak van de kcal-regel ±44 px; (6) decimaalkomma in het Nederlands ("1,3 g"); (7) EN-rij 118 stap 8 schakelt naar Nederlands (zoals rijen 116/117). **Nog te doen door de toepasser:** `apply-nutrition --check all`/`--apply all`, `measure-grams` (doel ≥ 90 %), en de receptnaam in DEVICE-TEST rij 118 (nu nog de cursieve plaatshouder). Niet op een echte telefoon getest: DEVICE-TEST rij 118.
**Data-ronde (toepasser, 9 nov):** `apply-nutrition --check all` op de negentien batches (1448 ids): 1431 aanvaard, 17 geweigerd en niet hersteld (geen evidente tikfout, dus twijfelgeval): 12 kruiden, zaden en poeders waarvan eiwit + vet + koolhydraten + vezels samen boven 101 g komt doordat de vezels ook in de koolhydraten zitten (agar-agar, chiazaad, foelie, gist, kaneel, kaneelstokje, karwijzaad, matcha, mosterdzaad, nootmuskaat, nori, venkelzaad) en 5 items (vier kruiden en cornflakes) met een echte dichtheid onder de ondergrens 0,2 g/ml (citroenmelisse 0,1, cornflakes 0,12, dille 0,12, dragon 0,15, thaise-basilicum 0,15); het hele item valt dan weg, dus ook de voedingswaarden. `--apply all`: data/nutrition.json heeft nu **1431 items** (1428 nieuw, de 3 skelet-items vervangen); data/ingredients.json kreeg `gramsPerMl` bij **683 ingrediënten** en **253 nieuwe `gramsPer`-sleutels** bij 243 ingrediënten (202 stukgewichten, 51 eenheidsgewichten; 7 bestaande sleutels niet overschreven); de git-diff voegt alleen toe (gecontroleerd: niets verwijderd of veranderd, geen `gramsPer.ml`). Dekking (regels met een hoeveelheid, in grammen én met waarden): vóór 58 % volgens Fables meting (in grammen; met de bouwregel voor pinch-eenheden 59,6 % in grammen en 5,7 % met waarden), ná **97,9 %** (1891 van 1932; in grammen 98,3 %), alle 216 recepten boven de drempel; doel ≥ 90 % gehaald. Wat nog ontbreekt (41 regels) zijn precies de geweigerde items (dille 7, nootmuskaat 11, kaneel/kaneelstokje 7, dragon 4, karwijzaad 3, mosterdzaad 2, foelie 2, gist 1) plus olijf, rode-peper, tuinboon (volume zonder dichtheid) en piment (stuk). DEVICE-TEST rij 118: klassieker Miesalade met rundvlees · Noodle salad with beef (18/18 regels, ≈ 570 kcal p.p.). **Voor Fable/Stijn:** de 17 geweigerde items vragen een besluit (vezels uit de koolhydraten halen; de ondergrens van `gramsPerMl` voor kruiden verlagen of de dichtheid weglaten). **Open, niet zelf beslist:** `npm test` heeft 1 rode test door de data: tests/aggregate.test.ts "qty = max ?? min" verwacht "rookworst (pm)", maar rookworst kreeg `gramsPer.stuk` 250 en de klontje-regel in `aggregate.contributionOf` (eenheid zonder getal met bekend gewicht → 1) maakt er nu "1 rookworst" van op de boodschappenlijst; in de recepten raakt dat 5 regels (rookworst zonder getal 3×, mespunt cayennepeper 2×). Keuze voor Fable: de test bijwerken (lijst zegt voortaan 1 rookworst), of de klontje-regel in aggregate beperken tot niet-stuk-eenheden, of `gramsPer.stuk` van rookworst weghalen.
**Besluiten Fable na de bouw (9 nov):** (1) de rode test: een regel zónder getal van een product dat nu een stukgewicht heeft, telt als 1 op de boodschappenlijst ("rookworst" → "1 rookworst", drie regels in de klassiekers; braadworst deed dat al), test aangepast; (2) olijfolie staat op 900 kcal (de batchwaarde, NEVO-niveau), DEVICE-TEST rij 118 en de spec zeggen nu 900; (3) de twaalf geweigerde kruiden en zaden (vezels zaten ook in de koolhydraten): koolhydraten exclusief vezels en kcal herrekend uit de macro's — kaneel komt zo op 35 kcal/100 g, een onderschatting die in theelepels niets uitmaakt; (4) de ondergrens voor `gramsPerMl` van 0,2 naar 0,05 g/ml (verse kruiden ±0,1, cornflakes 0,12). Daarna `apply-nutrition --apply all`: 1448 van 1448 aanvaard, data/nutrition.json 1448 items, dekking **99,8 %** (1928 van 1932 regels in grammen én met waarden; nog zonder: olijf, rode peper, tuinboon zonder dichtheid en piment zonder stukgewicht), alle 216 klassiekers boven de drempel van 50 %. De bouwerskeuzes hierboven zijn bevestigd. De lens vond verder alleen dat de tool `gramsPer.ml` kon schrijven; dat is dichtgezet (fixer). Niet op een echte telefoon getest: DEVICE-TEST rij 118. **Later, apart (IDEAS 1):** eigen waarden per ingrediënt, badges als Eiwitkampioen.

## V8 (Fable, 9 nov): vegen tussen de vijf tabbladen
Gebouwd volgens docs/specs/verbeterronde-8.md (lichte workflow, twee bouwers + integrator; run-id wf_bce03e41-f38). **Code (A):** nieuw `src/domain/tabswipe.ts` (`TAB_PATHS`, `SWIPE_MIN_PX` 60, `SWIPE_RATIO` 2, `EDGE_PX` 24, `WRAP_AROUND` false, `isTabPath`, `tabSwipeDirection`, `startsAtEdge`, `neighbourTab(path, dir, wrap)`) met tests/tabswipe.test.ts (15 tests); nieuw `src/tabswipe.ts` (`slide`-signal, `reducedMotion`, `ignoredSwipeTarget` met selectorlijst plus generieke check op elementen die zelf zijwaarts scrollen, `useTabSwipe(ref, active)` met passieve touch-luisteraars, geen `preventDefault`, navigatie via `navigateTab`); `src/app.tsx` (ref, hook vóór de early return, class `slide-left`/`slide-right`, `onAnimationEnd` alleen voor de eigen animatie); `src/styles/base.css` (het blok uit de spec, letterlijk). Geen UI-tekst, geen i18n-key, geen instelling, geen feature-event, geen badge, geen dependency. **Docs (B):** handboekrij `eerste-keer.vegen` direct na `eerste-keer.tabbladen` (spectekst letterlijk; 220 rijen), HANDLEIDING/HANDBOOK opnieuw gegenereerd, DEVICE-TEST rij 117 in de NL- én de EN-tabel (EN: **Done** = `select.done`, "Reduce Motion" zoals rij 113).
**Integrator:** check, test (81 bestanden, 1920 tests), build, build:next en validate:data groen (handboek: de 2 bekende waarschuwingen van rij 04 `lijstje-plakken`, niets nieuws). Dev-app 375 px met synthetische touch-events op `.screen-wrap`: Home → Recepten → Week → Boodschappen → Meer met telkens `slide-left` kort op de wrapper (daarna weer weg); op Meer naar links niets; terug naar rechts met `slide-right`; op Home naar rechts niets; start op clientX 10 niets; dx 60 met dy 31 niets, met dy 30 wel; veeg binnen `.chips` op Recepten (scrollWidth 551 > clientWidth 375) niets; in `#/recipe/<id>` en op `#/more/handbook` niets. In het Engels (nav Home | Recipes | Week | Shopping | More) hetzelfde gedrag; handboekrij geopend in NL (Eerste keer → Vegen tussen de tabbladen) en EN (Getting started → Swipe between the tabs). De taal van het dev-profiel is daarna teruggezet op NL.
**Besluit Fable na de bouw:** de spec sprak zichzelf tegen (formule strikt `>`, testgevallen "60 px opzij met 30 px = veeg"); de niet-strikte grens blijft (precies 2:1 telt als veeg), de spec is bijgewerkt. Raakt de scheiding met de pull-down (dy > |dx|) niet. Niet op een echte telefoon getest: DEVICE-TEST rij 117 (rand-veeg iOS/Android, schuin scrollen, selectiestand, Beweging verminderen).

## Nacht van 8 op 9 nov (Fable): zeven verbeterrondes live, stop op 51 % weekverbruik
Na Stijns testronde van 8 nov zijn op één avond en nacht gebouwd en naar main gezet: **V1** (handleiding ingeklapt, Meer opgeruimd,
chips vooraan met kruisje), **V1b** (Meer met gecentreerd profielblok en Huishouden & vrienden, Temperatuur °C/°F/beide, Verder met
met venster en kruisje, receptkop met klokje, potlood en knipoog op het profiel, ring langs de lijstvorm, voorraaddrempel 100 g,
uitdagingen +1 %/level), **V2** (delen zonder bestanden: links tot 20 KB in meerdere berichten, bestandsnaam met uitleg, Stuur ook de
uitleg, Android-hint; afzender met avatar, kalenderlegenda met avatars), **V3** (avatar: binnenschaal 0,9, niveauring alleen op de
kale cirkel, haar-revamp, zes brillen, vijf kook-onderdelen, vijftien zeldzaamheden hersteld, Verras me per laag) + **V3b** (hoeden
bedekken het haar), **V4** (Cooked!/Overcooked! groot in de confetti, XP-strook die oploopt, Snelle vieringen op level 30), **V5**
(tien confetti-stijlen, acht timergeluiden, gouden thema op level 100 én als makers-ei met 33 tikken op Versie), **V6** (Gabi's lijstje
plakken met voorstellen, leren onder Woordenboek, woordenlijst-ronde), **V7** (twaalf boodschappen-badges met vier avatar-beloningen).
Elk blok: eigen spec in docs/specs/verbeterronde-*.md, lichte workflow, Haiku-gate, commit met run-id. Stand: 1905 tests, 164 badges,
169 avatar-onderdelen, 36 ontgrendelingen, 218 handboekrijen. **Overdag 9 nov alsnog gebouwd (zie de kopjes V8 en V9 hierboven), na Stijns "ga door":** V8
(vegen tussen tabbladen) en V9 (voedingswaarden); de tijdlijn-pagina (claude.ai-artifact) staat nog op v29 en mist de V-blokken.
**Nu:** Stijn en Gabi testen de nieuwe versie (DEVICE-TEST 109–116 en de handleiding); wat opvalt gaat in V1c; daarna V8 en V9.

## 9 nov (Opus): V7 — boodschappen-badges: twaalf badges in de groep Boodschappen op het boodschappenspoor (voorraad en Heb ik al tellen niet), vijf nieuwe regelsoorten, vier avatar-beloningen
Gebouwd volgens docs/specs/verbeterronde-7.md (lichte workflow, vier bouwers + integrator; run-id wf_32e1c36b-f05; na de bouw door Fable compleet gemaakt: twaalfde badge Boodschappenmand (id verzamelaar was bezet), Kruidenkast telt voorraad mee via de vlag staples, Alfabet 25 letters). **Uit de bouw kwam eerst: 11 van de 12 badges en 3 van de 4 onderdelen** — de id `verzamelaar` bestaat al (Samen-ladder "Ontvang {n} recepten", EN ook "Collector", in de beschermde lijst), en ids wijzigen of kiezen mag Opus niet (spec §2).
**Feiten en regels (A):** `BoughtIngredient.first?: Record<memberId, iso>` (alleen bij het eerste vinkje van dat lid gezet; oude data zonder `first` blijft geldig, `normalizeShopBought` gooit ongeldige weg); `recipesPerIngredient` en `boughtFacts(state, memberId | 'all', lookup, recipeCounts)` in src/domain/shopbought.ts; `BadgeFacts.bought.ings` draagt per ingrediënt `n`, `first`, `staple`, `aisle`, `nameNl`, `recipes`; vijf regelsoorten `boughtDistinct` (optioneel `aisle`), `boughtGroup`, `boughtRare`, `boughtLetters` (NL-beginletter, accenten gevouwen), `boughtInMonth` (lokale maand van `first`; zonder `n` doel 1), elk ook als ladder; staples tellen niet behalve bij `boughtInMonth`; groep `boodschappen` in `BADGE_GROUPS` na `koken`; `buildFacts` leest `shop.bought` en de woordenlijst (eigen ingrediënten tellen mee). **Data (B):** elf badges in data/badges.json (groenteboer, kaasmeester, slager met 143 vlees-ids, vismarkt met 41 vis- en schaaldier-ids, kruidenkast, wereldwinkel, bakkersmand, zeldzaam en alfabet geheim, speculaastijd met `speculaaskruiden`, zomerkoninkjes met `aardbei`); drie onderdelen `pin-carrot` (groenteboer @2), `prop-cheese-slicer` (kaasmeester @2), `glasses-letters` (alfabet, episch); validator kent de groep, de regelsoorten, onbekende gangpaden/ids en onbereikbare doelen. Badges 152 → 163 (157 actief), onderdelen 165 → 168. **Scherm (C):** `badges.group.boodschappen` Boodschappen · Groceries; tab tussen Koken en Ontdekken; `GROUP_ICONS` partial, de tab heeft geen icoon (de spec noemt er geen). **Handboek (D):** nieuwe rij `badges-xp.boodschappen`, groepenrij (negen groepen), geheim-rij, avatar-rij; de integrator zette die op drie onderdelen (zonder de bril met prijskaartje) en haalde "verzamelaar"/"collector" uit de zoekwoorden.
**Integrator:** tests/badges-page.test.ts (zichtbaar 118 → 127, de twee geheime als "?" in Boodschappen) en tests/avatar.test.ts (165 → 168) bijgewerkt; check, test (1902), build, build:next en validate:data groen (5 waarschuwingen bij badges, waarvan 2 nieuw: kruidenkast en alfabet). Dev-app 375 px, NL en EN: bloem afgevinkt → Bakkersmand bleef 0 (wel `first` op het spoor); tien soorten groente en fruit afgevinkt → toast "🥦 🏆 Groenteboer · niveau 1", `groenteboer@1` geregistreerd, 50 XP; tab Boodschappen tussen Koken en Ontdekken met elf tegels (twee "?"), venster "10/20 · Volgende: 20 · Geeft: Wortelspeld op niveau 2"; in de maker Wortelspeld, Kaasschaaf en Letterbril ("Komt vrij met een geheime badge.") met slotje; contactblad (tools/avatar-sheet.ts) toont de drie in hun laag. EN: tab Groceries, Greengrocer, "Buy 20 different kinds of fruit and veg". DEVICE-TEST rij 116 (NL + EN), met Groenteboer in plaats van Verzamelaar.
**XP-totaal van de nieuwe set:** zeven ladders × 50 × (1+…+8) = 12.600, twee geheime × 250 = 500, twee eenmalige (speculaastijd, zomerkoninkjes) × 50 = 100: **13.200 XP** (± 1,2 % van de level-100-curve van 1.074.000); met Verzamelaar erbij 15.000 (± 1,4 %). De spec schatte ±5.000 (< 0,5 %); of dat een curve-aanpassing vraagt is aan Fable.
**Open voor Fable/Stijn (niet zelf beslist):** (1) Nieuwe id (en eventueel EN-naam) voor de boodschappen-Verzamelaar; daarna badge (boughtDistinct, 10·25·50·100·175·250·350·500, 🧺, `unlock: { part: 'glasses-shopping', tier: 3 }`) en onderdeel `glasses-shopping` toevoegen (B's ontwerp staat in zijn scratchpad als glasses-shopping-draft.json), tellingen 164 / 169, tests badges-page (128) en avatar (169), handboek-avatarrij terug naar vier onderdelen. (2) Kruidenkast: maar 7 niet-voorraad-ingrediënten in kruiden-specerijen, dus alleen trede 1 (5) is haalbaar. (3) Alfabet: geen niet-voorraad-ingrediënt begint met X, dus 26 letters is onhaalbaar (max 25). (4) Tabicoon voor Boodschappen (nu geen). (5) `boughtInMonth` leest alleen het allereerste vinkje: wie aardbeien ooit in maart kocht, haalt Zomerkoninkjes nooit; ingrediënten van vóór V7 hebben geen `first`, hun eerste vinkje ná de update telt als "eerste keer". De beschrijvingen zeggen daarom "je eerste aardbeien/speculaaskruiden". (6) `boughtInMonth` als ladder kan nooit voorbij trede 1 (meet 0 of 1); niet gebruikt.

## 9 nov (Opus): V6 — Gabi's lijstje plakken met voorstellen (zeker/twijfel/onbekend in beide talen, notities, leren onder Woordenboek) en de woordenlijst-ronde
Gebouwd volgens docs/specs/verbeterronde-6.md (lichte workflow, vier bouwers + integrator; run-id wf_323231d0-63a; na de lens: notitie als veld note zichtbaar achter de naam, twijfel-chip met één tik bevestigd, vaste score 1,0/0,9/≤0,8 met één treffer als twijfel vanaf 0,5).
**Herkenner (A, src/domain/shopinput.ts):** `splitShopList`/`isShopList` splitsen ook op regeleinden en " · " (decimale komma blijft heel);
`suggestShopLines(text, dict, lang, learned)` → per regel `ShopSuggestion` (raw, qty, unit, name, note, match, alternatives, status);
notitiewoorden NL/EN vooraan of achteraan (kleine letters, meerdere met ", "); koppeling learned → `ingredientByName` in beide talen →
`searchRanked` in beide talen met grenzen 0,85 / 1,5×; tests/shopinput.test.ts 17 → 28. **Venster en leren (B):** nieuw
src/components/ShopPasteSheet.tsx (SheetPortal, Sluit rechts, radiogroup-chips, Zoek… via IngredientPicker, knop in een vaste voet onder
de lijst), ExtraField opent het bij drie of meer delen (Enter/+ of direct bij plakken via het paste-event, want een eenregelig vak
gooit de regeleinden weg); repo `shop.learned` + `getLearnedShopWords`/`learnShopWord`/`forgetShopWord` (in de back-up, niet in
DEVICE_LOCAL_SETTINGS); Woordenboek-blok **Geleerd van lijstjes** met ✕ (aria `common.delete`); sleutels `shop.paste.*` in
src/i18n/shopping.ts (daar staat `shop.*`), `dict.learnedTitle` in edit.ts. Geleerd wordt bij het plaatsen, niet bij de tik.
**Woordenlijst (C):** 1603 → 1612 producten: de acht 13F-ids letterlijk plus `kvas`; aliassen coco acqua (kokoswater), varske (kwark),
grietine (zure-room), burokeliai (biet), kokosroom (NL op santen); al aanwezig en dus niets toegevoegd: miso (`misopasta`), tempeh (`tempe`),
za'atar (`zaatar`), pickles (augurk), tahini (tahin), udon/soba/rijstpapier en de rest van de lijst. Golden: alleen het aantal; 1432/1432
regels ongewijzigd. **Handboek (D):** rij `zelf-toevoegen` bijgewerkt, nieuwe rij `week-en-boodschappen.lijstje-plakken`; handboek
218 rijen, twee blijvende waarschuwingen ("Zet 5 regels op de lijst" / "Put 5 lines on the list": de validator vult `{n}` niet in).
**Integrator:** check, test (1875), build, build:next en validate:data groen. Dev-app 375 px, NL en EN: Gabi's lijstje geplakt → venster
met vijf regels, alle vijf zeker (kokoswater via de nieuwe alias, biet, ketchup met "Notitie: check", augurk, brood met "Notitie: for
breakfast"); geplaatst bij hun gangpad; een onbekende regel als tekst onder Overig, "3 citroenen" met hoeveelheid; via Zoek…
gekoppeld woord kwam onder Woordenboek → Geleerd van lijstjes en was de volgende keer zeker, ✕ vergat het en het blok verdween; "melk,
2 eieren" ging direct zoals voorheen; geen horizontale scroll. DEVICE-TEST rij 115 (NL + EN, Gabi's lijst letterlijk) en rij 102 (Leeg
de lijst: drie dingen in het vak openen nu eerst het venster) bijgewerkt.
**Open voor Fable/Stijn (niet zelf beslist):** (1) `searchRanked` geeft geen score; A meet de grenzen op `shopMatchScore` = lengte
zoektekst / lengte van de kortste naam, alias of id waarin hij staat (0..1); één enkele treffer is daardoor altijd maybe ("melkk" →
maybe kefir). (2) "één of twee letters blijft unknown" geldt alleen voor het zoeken: "ui" en "ei" als exacte naam of geleerd woord
blijven zeker. (3) De andere taal wint ook als hij een eenheid leest die `lang` mist ("2 cans of chickpeas" op een NL-lijst). (4) De
notitie staat bij een gekoppelde regel in `label`, maar `renderListItem`/`itemName` (src/domain/aggregate.ts) negeren `label` als `ing`
gezet is: de notitie is op de lijst nu niet zichtbaar. (5) README §3a.8 wil sheetknoppen in de kop, de spec "Knop onderaan" met alleen
Sluit in de kop: de spec gevolgd. (6) Kale "sambal" niet gekoppeld (alleen sambal-oelek/-badjak/-manis); varske/grietine/burokeliai
als EN-alias; kokosroom als NL-alias op santen. (7) Het venster opent ook op het tabblad Vaste lijst (zelfde ExtraField). (8) Twee
geplakte regels (WhatsApp-regeleinden) gaan als vanouds het eenregelige vak in, waar de browser de regeleinden weghaalt; de spec zegt
"gedrag als nu". (9) Na het plaatsen toont de bevestiging alleen het laatste ding ("Toegevoegd: brood").

## 8 nov (Opus): V5 — vrijspeel-rijkdom: tien confetti-stijlen (ladder dubbel → trippel → quadruppel), acht gesynthetiseerde timergeluiden, gouden thema (level 100 én makers-ei)
Gebouwd volgens docs/specs/verbeterronde-5.md (lichte workflow wf_d95f9213-2e6, vijf bouwers + integrator; lens: drie open punten door Fable besloten — gouden thema zonder opstartflits via een localStorage-spiegel, met badges uit alleen via het makers-ei, Ode an die Freude ≤ 4 s; drie contrastplekken onder 4,5:1 bestaan ook in het donkere thema en wachten op een opschoonronde).
**Confetti (A, src/components/Confetti.tsx):** tabel `LOOKS` met per look aantal, duurfactor en golven; triple 240 (golven 0/250 ms),
quadruple 320 (0/200/400 ms, klasse `.quad` 8×14 px), hearts 70 (duur ×1,25), leaves 60 (×1,6, keyframe `confetti-sway`), snow 90
(×1,8), pasta 60 inline-SVG-vormpjes, fireworks 3×50 vanuit 25/50/75 % × 30 % (150 ms na elkaar), bubbles 50 omhoog (×1,6), lanterns
24 (×2), aurora 10 (×2, keyframe `confetti-aurora`). V4-snelheid en reduced motion ongewijzigd; het opruimen wacht nu `lookTotalMs`
(basisduur × factor + laatste golf) + 100 ms, zodat de lange looks niet halverwege verdwijnen. Pure exports `lookDurationFactor`,
`lookPieces`, `lookTotalMs`. **Geluiden (B, src/sounds.ts):** acht nieuwe `TimerSound`-waarden met elk een eigen functie (helpers
`tone`, `vibrato`, `noise`); gemeten met een nep-AudioContext: alle ≤ 4 s, pieken ≤ 0,5. **Data (C):** data/unlocks.json 17 → 36
(tien confetti, acht geluiden, `gold-theme` letterlijk), src/i18n/xp.ts de zes goud-sleutels letterlijk plus
`more.timerSound.<8 nieuwe>` (tegelnamen, de namen van §1b; register §2b noemt `more.timerSound.*` in xp.ts), tests/unlocks.test.ts
bijgewerkt. **Thema en ei (D):** `Theme` + 'gold' (`PAPER.gold`), `effectiveTheme` (niet-vrij goud → system; de opgeslagen keuze
blijft), `goldThemeFree`, signal `goldUnlockedByMaker` (setting `theme.goldUnlocked`), `initTheme` past toe via een signals-effect;
base.css-blok `:root[data-theme='gold']` met de spectokens; tegeltje Goud alleen als vrij, met "vrijgespeeld als maker" eronder na het
ei; Versie in Over is een knop, `tapCounter` (venster < 2000 ms), vanaf tik 25 "nog n keer…", tik 33 schrijft de instelling en toont
de melding (of "al vrij"); tests/theme.test.ts. **Handboek (E):** rijen stijl-confetti (17 stijlen + ladder), stijl-geluiden (15,
toontjes), stijl-thema (Goud op level 100, niets over het ei); HANDLEIDING/HANDBOOK opnieuw gemaakt.
**Integrator:** `TIMER_SOUND_TILES` in StyleScreen.tsx kreeg de acht nieuwe geluiden, in levelvolgorde tussen de bestaande
(beeps, bell, melody, cowbell 5, marimba 8, gong 10, kitchen 15, ode 21, mozart 27, fanfare 30, cuckoo 34, rooster 42, baby 48, modem
55, foghorn 60, off) — dezelfde regel als de confetti-tab (bestandsvolgorde = levelvolgorde); tests/style-screen.test.ts verwacht de
nieuwe geluids- en confettilijsten. xp.css (`--gold`/`--on-gold`) en shopping.css (`--aisle-*`) kregen `:root[data-theme='gold']` naast
het geforceerde donkere blok, anders kregen ze onder Goud met een licht systeem de lichte waarden op donker papier.
`theme.goldUnlocked` staat in `DEVICE_LOCAL_SETTINGS` (src/db/repo.ts): de spec noemt het een toestel-instelling, dus een back-up
terugzetten neemt het ei niet mee naar een andere telefoon. Dev-app (375 px, NL en EN; ontgrendelingen tijdelijk via de module
`unlockedOnPhone` gezet, daarna `refreshUnlocks`): elke nieuwe confetti via de tegel (aantallen in de DOM kloppen: 70/240/60/90/320/
60/150/50/24/10; leaves met `confetti-sway`, aurora met `confetti-aurora`), elk nieuw geluid via de tegel zonder consolefout (horen
kon ik niet), Goud op Home, Recepten, een recept, kookstand, Boodschappen, Week, Meer, Handleiding, Mijn profiel en Badges met een
contrastscan (< 4,5:1): alleen drie plekken die in Donker precies zo zijn (wit op `--orange` badge "eigen" 2,1:1, wit op `--tomato`
"back-up nodig" 3,1:1, wit vinkje op de groene schapkleur 2,1:1) — bestaand, niet van V5. Ei: 24 tikken niets, tik 25 "nog 8 keer…",
32 "nog 1 keer…", 3 s wachten + tik → teller weer 1; 33 → melding (role=status), tegeltje Goud verschijnt met "vrijgespeeld als
maker"; nog eens 33 (EN) → "The gold theme is already unlocked."; opgeslagen 'gold' zonder vrij → `data-theme` weg (system).
Testdata teruggezet (thema system, `theme.goldUnlocked` false, timergeluid beeps, confetti Verras me). check, 1860 tests, build,
build:next en validate:data (36 ontgrendelingen, handboek 0 waarschuwingen) groen. DEVICE-TEST rij 114 (NL en EN, zonder het ei).
**Open voor Fable:** (1) **Ode past niet**: 15 noten × 0,3 s = 4,5 s botst met ≤ 4 s; bouwer B zette `ODE_STEP` = 0,26 s (eind
3,98 s). Andere keuze = één constante. (2) Namen, iconen en beschrijvingen van de tien confetti-regels in unlocks.json gaf de spec
niet (bouwer C: Hartjesconfetti, Trippele confetti, Herfstblaadjes, Sneeuw, Quadruppele confetti, Pastaconfetti, Vuurwerk, Bellen,
Lampionnen, Noorderlicht + EN). (3) Invullingen van bouwer A: quadruple 8×14 px, hearts ×1,25, bellenrand `rgba(140,170,200,.6)`,
lampionnen rood met gouden randen #f2c14e en gloed, vuurwerkkleur uit de gewone kleuren, startpunt bellen/lampionnen 70/72 %.
Bouwer B: modem-DTMF 1-5-9-0 en "brom" als toonpaar 1650+1850 Hz met ruis (klinkt eerder als fluit), Mozart lang-kort 1,5/0,5 tel,
pauzes koekoek 0,7 s / baby 0,3 s / misthoorn 0,3 s. (4) Met **Badges uit** blijft het tegeltje Goud (en het thema) staan als level 100
het vrijgaf; de spec zegt het niet, xp-levels zegt "geen spoor van ontgrendelingen met badges uit". (5) Precies 2000 ms tussen twee
tikken telt als nieuwe start. (6) Bij het opstarten staat heel even het systeemthema tot `refreshUnlocks`/de ei-instelling gelezen is
(geen "geladen"-signaal in unlocks.ts). (7) Na het ei komt een eerder opgeslagen 'gold' meteen terug (de keuze bleef bewaard); het ei
zet het thema zelf niet. (8) Het handboek noemt de confetti-ontwerpen bij hun omschrijving, niet met de tegelnamen.

## 8 nov (Opus): V3b — hoeden bedekken het haar: randlijn brim per hoed, haar alleen onder de rand (Stijns bandana)
Gebouwd volgens docs/specs/verbeterronde-3b.md (lichte workflow wf_0092dc8f-9db, twee bouwers + integrator).
**Renderer (A):** `AvatarPart.brim?: number` (src/domain/avatar.ts); de lezer neemt hem alleen over bij een hoed en als eindig
getal 0–100, de renderer controleert opnieuw. Draagt de avatar een hoed met `brim`, dan krijgt `<defs>` ná de bestaande clipPath
`<clipPath id="h-UID"><rect x="-10" y="BRIM" width="120" height="120"/></clipPath>` (BRIM op één decimaal) en wordt de haarlaag
`<g data-layer="hair" clip-path="url(#h-UID)">`; de hoed zelf wordt niet geknipt. Zonder hoed of zonder `brim` is de uitvoer
byte-gelijk. **Afwijking van de letter van de spec (bouwer A, door de integrator overgenomen):** de tweede clipPath komt er alleen
als er ook een haarlaag getekend wordt; zonder haar valt er niets te knippen, en de bestaande test die `<defs>…</defs>` letterlijk
pint voor een avatar met `hat-toque` zonder haar (tests/avatar.test.ts ±676) blijft zo groen. Wil Fable de clipPath altijd bij een
hoed met `brim`: de voorwaarde `byLayer.has('hair') ?` weghalen en die test bijwerken. Nieuwe tests in het blok "V3b §1a".
**Data (B):** 17 hoeden kregen `brim`; crown, flower-crown en party niet. Validator: `brim` in `AVATAR_PART_KEYS`, alleen bij
`layer` hat, eindig getal 0–100. Contactblad: sectie **Hoeden × hoog haar** (#hat-hair; 17 hoeden × krullen, afro, hanenkam,
knotje, slagroomkuif, staartjes, 40 px). Test in tests/validate-badges.test.ts (20 hoeden; de drie open zonder brim, de rest 20–40).
**Open voor Fable — de brim-waarden.** Bouwer B paste de vaste regel letterlijk toe (onderrand van de hoed bij x=50 uit de svg,
min 1). Dat geeft bij de meeste hoeden een grotere waarde (lagere lijn) dan de richtwaarden in de spec: bandana 29 (spec 29),
santa 29,5 (29), baseball 31 (29), colander 33 (29), beanie 35 (27), toque 34 (25), beret 29,5 (23), strawhat 34 (33), hairnet 28
(25), pan 34 (29), dino 29 (35), cheese 33 (36), watermelon 34 (31), pancake 33 (27), mushroom 35 (29), sombrero 35 (33), pumpkin
35 (33). De spec noemt de richtwaarden "bouwer B controleert ze op de tekening" en de regel staat in §2 als vast, dus de integrator
liet de gemeten waarden staan; ik heb er een paar nagerekend (bandana, toque, dino, cheese: kloppen met de regel). Cheese 36 lag
zelfs onder de onderrand van de hoed (34) en dino 35 telde de tanden mee. Gevolg: een lagere lijn knipt meer haar opzij van de hoed
weg (bv. de zijkanten van de afro naast een muts). Andere keuze = één getal per hoed in data/avatar-parts.json; de test blijft groen.
Ook voor Fable: het haarnetje is doorschijnend (opacity 0,3); met `brim` 28 verdwijnt het haar erboven helemaal in plaats van erdoor
te schemeren (zo gebouwd, want de spec geeft hairnet een brim). **Integrator:** contactblad gegenereerd (scratch/avatar-sheet.html)
en de nieuwe sectie in de browser nagekeken: bij geen enkele hoed staat haar boven de hoedrand. Dev-app (375 px, NL en EN, testprofiel
tijdelijk via IndexedDB omgezet en daarna teruggezet): bandana op krullen → geen haar boven de hoofddoek, krullen opzij zichtbaar,
`h-UID`-clipPath met y 29 in de DOM; kroon op afro → geen tweede clipPath, haar eromheen en tussen de punten door. check, 1852 tests,
build, build:next en validate:data groen. DEVICE-TEST rij 112 (NL/EN) kreeg stap 7. Geen i18n-keys (geen nieuwe UI-tekst), geen
handboekrij (geen nieuwe functie; alleen tekenwerk).

## 8 nov (Opus): V4 — dopamine-kick bij Gekookt!: het woord groot in de confetti, de XP-strook die oploopt met uitgestelde level-up, pops alleen nog voor foto en beoordeling, tik = ×2, ontgrendeling Snelle vieringen (level 30)
Gebouwd volgens docs/specs/verbeterronde-4.md (lichte workflow, vier bouwers + integrator; run-id wf_0341fae8-b8b
de workflow vult hem in). **XP-laag (A):** src/xp.ts: `XpSettleDelta extends XpDelta { totalFrom, totalTo }` (via `withTotals`;
`XpDelta` in src/domain/xp.ts bleef ongewijzigd), `queuePops(memberId, delta, levelUp, now)` splitst: `photo`/`recipe` naar
`xpPops`, `cook`/`week`/`badge`/`challenge` samen naar het nieuwe signal `xpRise` (`XpRiseInfo` met `crit` = de zwaarste en
`levelUp?`); een open rise van hetzelfde lid wordt opgeteld (twee wachtende level-ups worden er één); een rise van een ander lid
releaset eerst de wachtende level-up van de oude. `celebrationCrit` bij elke crit; `releaseLevelUp` (elke level-up één keer) en
`clearXpRise`. Zonder rise blijft `announceLevelUp` direct. 11 nieuwe tests. **Viering (B):** src/celebrate.ts: setting
`celebrate.fast` (`celebrateFast`, `setCelebrateFast`, mee geladen), `celebrationSpeed` (computed 1 | 2: basis 2 met de setting
én `isActive('fast-celebrations')`, een tik → 2, nooit meer), `holdCelebration()` (tik-luisteraar op document zolang een deel
van de viering in beeld is) en `afterCelebration(ms, fn)` (timer die bij een snelheidswissel herplant; `extend` voor Overcooked!).
`celebrate()` zet de burst nu óók onder prefers-reduced-motion (confetti verbergt zich daar met CSS; het woord staat dan stil).
Nieuw `CelebrationWord.tsx` (Cooked!/Gehaald!/Done!, 48 px 800 `--celebrate-gold` #c9a227, `data-font` uit `cook.font`, 1,4 s,
+1,0 s en rood bij Overcooked!, gloed bij ×2) en `XpRise.tsx` (strook boven de nav, 1,2 s oplopen met ease-out, level-up: vol →
nieuw level → door, dan `releaseLevelUp`; 1,2 s staan, wegschuiven; tik sluit; badges uit = niets; reduced motion = direct vol,
1,8 s; schud bij overcooked via het geëxporteerde `shakeShell`). XpPop toont alleen `photo`/`recipe`. Confetti deelt de duur door
de snelheid (`playbackRate` voor wat al vliegt). i18n in src/i18n/xp.ts. **Ontgrendeling (C):** `fast-celebrations` (feature,
level 30, ⚡, rare) in data/unlocks.json (16 → 17); Jouw stijl → Confetti: Section **Snelle vieringen** met schakelaar alleen bij
`isActive`; tests/unlocks.test.ts bijgewerkt. **Handboek (D):** `xp-verdienen`, `level-omhoog`, `blokjes`, `uitzetten` bijgewerkt,
nieuw `gekookt-woord` en `snelle-vieringen`; HANDLEIDING/HANDBOOK opnieuw gegenereerd. **Integrator:** `celebrate.cooked` NL
gecorrigeerd naar "Cooked!" (bouwer B had "Gekookt!"; spec 8 nov: ook in het Nederlands Cooked!), net als de titel en teksten van
handboekrij `gekookt-woord` en de verwijzingen in `blokjes` en `uitzetten`; verouderd commentaar in Confetti.tsx/CelebrationWord.tsx/
xp.ts. check, 1843 tests, build, build:next en validate:data groen. DEVICE-TEST rij 113 (NL/EN) nieuw; rijen 92, 93 en 107
(blauw blokje / XP-pop bij koken en uitdaging) bijgewerkt naar de strook. Acceptatie in de dev-app (375 px, NL en EN, via de
signalen): woord 48 px goud, 1,4 s; Overcooked! rood, schud, 2,4 s; strook 1,2 s oplopen + 1,2 s staan; level-up-venster op ≈1,4 s
(na de balk); foto → alleen de pop; badges uit → woord + confetti, geen strook; confetti uit → strook, geen woord; tik → woord
0,9 s, confetti 0,8 s, strook 1,6 s; Snelle vieringen aan → snelheid 2, tik blijft 2; reduced motion (matchMedia nagebootst) →
statisch woord 1,4 s, balk meteen vol, ≈2,2 s; schakelaar zichtbaar op level 33 in NL en EN; geen consolefouten.
**Open (voor Fable/Stijn):** (1) `celebrate.fast` heet in de spec "toestel-instelling", maar staat niet in `DEVICE_LOCAL_SETTINGS`
(src/db/repo.ts) en niet in het register README §2b: hij reist nu mee in de back-up — beslissen of hij toestel-lokaal moet;
(2) "de tegel in Vrijgespeeld": dat scherm bestaat sinds 6D-S niet meer en `feature`-ontgrendelingen hebben geen tegel in Jouw
stijl (net als avatar-maker en challenges); het level-up-venster op level 30 noemt hem wel; (3) onder reduced motion zet
`celebrate()` nu de burst, waardoor badges.ts:475 (`celebration.value === null`) daar een mijlpaal-burst kan overslaan terwijl een
andere loopt (onzichtbaar, want confetti staat dan verborgen); (4) onder reduced motion wordt de level-up meteen gereleaset (er is
niets om op te wachten), het venster opent dus terwijl de strook nog 1,8 s staat; (5) de strook (z-index 15) zit op dezelfde hoogte
als badge-, xp- en uitdagingstoast (z 30): een toast op hetzelfde moment ligt eroverheen; (6) een tik tijdens de viering gaat ook
door naar wat eronder ligt (passieve pointerdown-luisteraar; woord en confetti laten tikken door); (7) handboek zegt "foto of eigen
recept" waar spec §1d "foto of beoordeling" zegt: in de code blijven alleen `photo` en `recipe` (eigen recept) pops, de
sterren-extra zit in het kook-event en dus in de strook; (8) een settle met foto én koken (komt nu niet voor) toont in de strook
alleen de XP van de rise-pops.

## 8 nov (Opus): V3 — avatar-ronde: binnenschaal 0,9, niveauring alleen op de kale cirkel, lijsten dunner, haar-revamp, zes brillen en zes kook-onderdelen, vijftien zeldzaamheden hersteld, tegel Verras me per laag
Gebouwd volgens docs/specs/verbeterronde-3.md (lichte workflow, vier bouwers + integrator; run-id: niet bekend bij de integrator,
de workflow vult hem in). **Afwijking: vijf kook-onderdelen, niet zes** — zie open punt 1. **Renderer (A):** `INNER_SCALE = 0.9`
in src/domain/avatar.ts; de rect in de profielkleur en de bg-laag blijven ongeschaald, alle andere lagen staan in
`<g class="av-inner" transform="translate(50 100) scale(0.9) translate(-50 -100)">` (altijd aanwezig, ook leeg), binnen de
clipgroep; de lijst erbuiten. De niveauring (r 48, 4 px) alleen zonder lijst én zonder dekkende achtergrond; de 2 px-clipring langs
een lijst en de r 45-ring bij een dekkende achtergrond zijn weg; highlight en impliciete `frame-ring` ongewijzigd. Tests "V3 §1a"
(structuur met/zonder bg, vier ringcombinaties, highlight, knipoog-laag). **Data (B):** `frame-plate`/`-board`/`-pan`/`-basket`
clip r 44 met een rand tussen r 44 en 50; haar opnieuw getekend: mohawk, flame, curly, short (ook het standaardpoppetje), braid
(vlecht over de schouder); zes brillen (`glasses-star` 31, `-heart` 34, `-3d` 37, `-carrot` 41, `-nerd` 45, `-olive` 48) en vijf
kook-onderdelen (`pin-chili` 26, `facial-sauce` 29, `hat-colander` 36, `mouth-spaghetti` 41, `eyes-sunny` 43), alle `rare`;
de vijftien zeldzaamheden onder de levelregel hersteld (elf → rare, body-orange-shirt/body-christmas-jumper/prop-egg-timer/prop-leek
→ epic); validator: een `rarity` onder `rarityForLevel(unlock.level)` is een fout ("rarity below the level rule"), hoger mag
(importeert `rarityForLevel` uit src/domain/rarity.ts). Bibliotheek 154 → 165 onderdelen; contactblad: 62 gewoon · 55 zeldzaam ·
37 episch · 11 legendarisch, 20 met de hand boven de regel (de achttien plus frame-plate en frame-board), nul eronder. **Maker (C):**
tegel `avatar-tile random` (schud-icoon + `avatar.random`, gestippelde rand) vooraan in elk paneel, vóór "geen"; tik → een ander
vrijgespeeld onderdeel via `pickPart`, of een andere paletkleur in Huid/Haarkleur; uit als de laag niets vrij heeft. Geen nieuwe
i18n-key. **Handboek (D):** `badges-xp.ring`, `avatar-maken`, `lijst-en-achtergrond` bijgewerkt; HANDLEIDING/HANDBOOK opnieuw
gegenereerd. **Integrator:** check, 1831 tests, build, build:next en validate:data groen; DEVICE-TEST rij 112 (NL/EN) nieuw, rij 108
(geen levellijntje langs de lijst; bij Verloop zonder lijst de levelring) bijgewerkt. Acceptatie in de dev-app (375 px, NL en EN):
gemeten in de browser (punten op de randen van elk haar- en hoed-onderdeel tegen de clipvorm) valt geen enkel haar of hoofddeksel
meer buiten bord, plank, pan, mand, zeshoek, schulp of goud; ring alleen op de kale cirkel vanaf level 5; elke tab (14) begint met
Verras me en kiest steeds een ander vrij onderdeel; groepen kloppen (Preistaf bij Episch, Bril: 3 gewoon · 9 zeldzaam · 1 episch);
"Surprise me" past op twee regels in de 64 px-tegel. **Open (voor Fable/Stijn):** (1) de spec vraagt een nieuwe `prop-whisk` (garde,
level 22), maar dat id bestaat al (Garde, level 7, gewoon, ronde 1); ids veranderen nooit, dus niet gebouwd — kies een ander id
(bv. `prop-whisk-xl`), een ander kook-onderdeel of niets; (2) `hair-curly`: "tot y≈12" uitgelegd als ná de schaal (top y 2–4 in het
onderdeel-vak) — Fable op het contactblad; (3) de "geen"-tegel heeft een doorgetrokken rand, alleen Verras me is gestippeld (spec zegt
"zoals geen, gestippeld"); (4) speldjes en lage accessoires (pin-chili, pin-leaf, prop-wine …) vallen in de zeshoek nog deels buiten de
clip (zijkant onderaan; dat deden ze vóór V3 ook) — Fable kijkt of dat moet; (5) Fable past frames.md §2b en badges-avatar.md aan.

## 8 nov (Opus): V2 — delen zonder bestanden (links tot 20 KB in meerdere berichten, bestandsnaam met uitleg, Stuur ook de uitleg, Android-hint) en de afzender met avatar (inbox, voortgang, kalenderlegenda)
Gebouwd volgens docs/specs/verbeterronde-2.md (lichte workflow, vier bouwers + integrator; run-id: niet bekend bij de integrator,
de workflow vult hem in). **Domein (A):** `planMessages` heeft als standaard `RECIPE_LINK_MESSAGE_LIMIT = 20_000`
(`DEFAULT_MESSAGE_LIMIT = 3500` blijft voor wie hem importeert); `MessagePlan` = `{ parts; tokens; chars } | { file; reason }`;
boven de grens gretig verdeeld over delen met kop "(deel i van n)", elk envelop in precies één deel; een bestand alleen als één
envelop op zichzelf niet past. `bundleFileName(name, date, lang)` = "Recepten van Gabi 8 nov - open via Delen in Rutgers
Recepten.json" (zonder `lang` de oude slug, voor StorageScreen; maandafkortingen jan…dec / Jan…Dec gekozen door bouwer A);
`buildFileHintMessage(lang)`; `byId` (profiel-id van de afzender) optioneel in r/p/b/w, nieuw bevroren token
`FROZEN_ENVELOPE_R_BYID`. **Deelschermen (B):** Deel je nieuwe recepten, Deel van een selectie en het recept-deelscherm: delen
één voor één (knop "Deel deel 2 van 2", status "Deel 1 van 2 verstuurd", pas na het laatste deel markSent/teller/In & uit-rij),
Kopieer = alle delen met een lege regel, na een bestand de knop **Stuur ook de uitleg** (ook na Exporteer). **Ontvangkant (C):**
avatar 28 px vóór de afzender in de inbox (eerst op `byId`, anders op naam; vrienden uit de voortgangssnapshots tellen mee), hint
onder Kies bestand op Android, sub-regel onder **Werk {naam} bij**, kalenderlegenda met mini-avatars van 20 px.
**Integrator:** WeekScreen/ShoppingScreen/tests/share-list.test.ts naar `parts[0]` (één envelop = één deel; de share-list-test
vraagt het bestand nu met `limit: DEFAULT_MESSAGE_LIMIT`); `Envelope.byId?` in token.ts; `byId` doorgegeven door de afzenders
(DeltaShare, selectie, ShareScreen via een vierde parameter van `buildShareEnvelope`, WeekScreen) en door de ontvanger
(`ImportPlan.byId` in merge.ts, `ReceivedPlan.byId` en `share.byId` in paste.ts; byId alleen samen met de naam uit dezelfde
envelop) met tests in merge.test.ts en paste.test.ts; SelectBar kreeg `shareLabel` zodat de Deel-knop van de balk zelf "Deel deel
2 van 2" zegt (de extra knop van bouwer B erboven is weg); een vriend als afzender krijgt zijn avatar vóór "van Bram" in de
samenvatting van het voorproefje (`ImportPreview.senderAvatar`; een huisgenoot houdt de regel `inbox.fromMember`). **Twee fouten
uit de acceptatie hersteld:** (1) in Deel je nieuwe recepten verdween **Stuur ook de uitleg** meteen na het delen van het bestand
(markSent leegt de delta, de knop stond ín het delta-blok) — hij staat nu onder het blok en verdwijnt alleen bij een andere
ontvanger; (2) de bestandsnaam droeg de naam van de ontvanger ("Recepten van Gabi" als je áán Gabi stuurt) — nu de afzender.
Handleiding (D): rijen 05 (bestand → meerdere berichten, bestand-openen herschreven onder het bestaande id), 02 selectie-delen,
03 kookkalender (legenda), huishouden/voortgang (avatar reist mee). DEVICE-TEST: rij 111 nieuw, rijen 15, 17, 19, 39 en 40
bijgewerkt, NL én EN. Check/test (1820)/build/build:next/validate groen; acceptatie in de dev-app (375 px, NL en EN) gelopen met
navigator.share/clipboard als stub: 9 recepten + 1 patch → 2 delen, Kopieer geeft beide, `byId` in de token; reuzenrecept →
bestand + uitleg; selectie: balkknop "Deel deel 2 van 2", Exporteer + uitleg; inbox: avatar op `byId` (afzendernaam anders dan
de ledennaam), vriend in de samenvatting, Android-hint alleen met Android-UA; voortgangskaart werkt kleur en avatar bij; legenda
20 px. **Open voor Stijn/Fable:** de intro van Deel je nieuwe recepten (`delta.intro`) zegt nog "of in één bestand als het te
veel is"; handboekrij 09 `iphone-vs-android.bestand-ontvangen` zegt nog "kies Recepten" en rij 17 "Delen → **Recepten**" (de
hint zegt Rutgers' Recepten — welke naam het deelmenu toont hangt af van de WebAPK); `delta.moreParts` NL is "+ {n} berichten
erna" (spec: "bericht(en)", met de enkelvoudzuster apart); de uitleg na een bestand volgt de taal van de afzender; "Stuur ook de
uitleg" blijft in de selecteer-stand staan tot de selectie verandert. Niet gecommit.

## 8 nov (Opus): V1b — verbeterronde 1b: Meer gecentreerd profiel en Huishouden & vrienden, temperatuurkeuze, Home-regel en datum, receptkop met klokje, profielknipoog en potlood, ring langs de lijstvorm, voorraaddrempel 100 g, uitdagingen +1 %/level
Gebouwd volgens docs/specs/verbeterronde-1b.md (lichte workflow wf_1d9bf38d-541, zeven bouwers + integrator; lens: chip-letterkleur in
donkere modus hersteld, en "Verder met" verbergt nu ook een gerecht dat op of na het bekijken gekookt is, over middernacht heen —
keuze Fable). **Meer:** gecentreerd profielblok (`button.more-profile`, avatar 48 px) → Mijn profiel;
tussenkop-rij Huishouden & vrienden (`row-subhead`); huisgenoten en vrienden met label `who-tag` (huisgenoot/vriend); rij Jouw
stijl weg; Confetti/Badges als `div.setting` met woord-knop (→ Jouw stijl tab confetti / Badges) en los schuifje; Trillen zonder
hint; Temperatuur °C | °F | beide (`Segmented`). **Temperatuur:** `units.temperature` ('c'|'f'|'both') in repo.ts, oude
`units.fahrenheit` true → 'both' (niets teruggeschreven); StepView `formatTemperatures(text, mode)`. **Home:** "Verder met"
staat er tot de totale bereidingstijd van het recept plus 3 uur (`CONTINUE_GRACE_MS`; de bouwer had nog het vaste venster van
3 uur uit de eerdere spec-versie, de integrator heeft `continueWithId(…, dismissedId, totalMinutes)` en de tests naar commit
2870029 gezet); × zet `recepten.home.continueDismissed`; de datum is een link naar `#/more/calendar`. **Receptkop:** klokje +
"20 min · 55 min totaal · klassieker" (ook de tekstversie). **Mijn profiel:** potlood rechtsonder (`.profile-edit-fab`) opent Naam
& kleur, tik op de avatar = knipoog (ogenlaag `data-layer="eyes"`, tilt; letterrondje alleen tilt). **Avatar:** elke laag in
`<g data-layer>`; `highlight` tekent de clipvorm in currentColor (ring volgt de zeshoek in "Deel je nieuwe recepten").
**Voorraad:** drempel 100 g / 100 ml. **Uitdagingen:** `rewardFor(base, level)` +1 %/level boven 20, vast bij de start
(`ActiveChallenge.xp`); de integrator rekent in hele procenten zodat 1500 op level 33 netjes 1700 wordt (met
`1 + 0.01·13` gaf zwevende komma 1694,99… → 1690). **i18n:** `more.temperatureC`/`more.temperatureF` ("°C"/"°F") erbij zodat de
handleiding de knopnamen vet kan noemen (validate 0 waarschuwingen). **Afwijkingen bouwers, door de integrator aanvaard:** de ›
achter Confetti/Badges hangt aan `.label-link-title::after` (anders viel hij onder de Badges-hint); de potloodpositie staat in
avatar.css via een nieuw blok `.profile-hero-avatar` (de spec noemde het stylesheet van `.profile-hero`, dat is settings.css van
bouwer A); `Avatar` kreeg naast `highlight` ook `wink`; StepView-prop `fahrenheit` heet nu `temperature`; bij alleen een
totaaltijd toont de kop "55 min" via `recipe.timeActive`. Handleiding: rij 01 home zegt nu "drie uur na de bereidingstijd".
DEVICE-TEST: rij 110 nieuw, rij 55 stap 1–2 en de rijen 43, 96, 98, 105 (pad naar Jouw stijl) bijgewerkt, NL én EN.
Check/test (1802)/build/build:next/validate groen; acceptatie in de dev-app (375 px, NL en EN) gelopen; Boodschappen (200 g
bloem) alleen via de unit-test. **Open voor Stijn:** met Badges uit is Jouw stijl alleen nog bereikbaar via het woord Confetti
(de tegel op Mijn profiel staat er alleen met badges aan, de Meer-rij is weg); drie handleidingrijen (07 `stijl-thema`, 07
`uitzetten`, 08 `thema`) zeggen nog dat Thema ook met badges uit werkt. Niet gecommit.

## 8 nov (Fable): V1b in aanbouw, en Stijns besluiten over het plan
Tweede testronde van Stijn (na V1): Meer opnieuw ingedeeld (gecentreerd profielblok, tussenkop Huishouden & vrienden met
gelabelde huisgenoten en vrienden, Jouw stijl-rij weg, Confetti/Badges-tekst opent de pagina, Trillen zonder hint, Temperatuur
°C/°F/beide als segment), Home ("Verder met" na 3 uur weg en wegklikbaar; datum opent de kookkalender), receptkop compact met
klokje, Mijn profiel (potlood rechtsonder, knipoog bij een tik op de avatar), selectie-ring langs de lijstvorm, voorraaddrempel
250 → 100 g/ml, uitdagingen +1 % per level boven 20 (was V3). Spec: docs/specs/verbeterronde-1b.md; lichte workflow.
Besluiten voor het plan (IDEAS.md): V2 akkoord (+ bestandsnaam met uitleg en "Stuur ook de uitleg"), V4 akkoord, V5 vervalt
(kalender-lijstjes te ingewikkeld), V6 akkoord (leren = ja), V7 akkoord ("Heb ik al" telt niet, voorzichtig met voorraadbadges,
daarna de curve nalopen), V9: subtiele kcal-regel met uitklap. Open punten eindcontrole: alle vier beantwoord (README §5).

## 8 nov (Opus): V1 — verbeterronde 1: handleiding ingeklapt en dubbel uitklapbaar, Meer opgeruimd, gekozen chips vooraan
Gebouwd volgens docs/specs/verbeterronde-1.md (lichte workflow wf_3ec5d3a4-1a9; vier bouwers + integrator; lens: één bevinding, de Meer-kop verloor van `.section h2`, hersteld met `.more-group .fold-head`).
Nieuwe gedeelde kop `src/components/FoldHead.tsx` (CSS `.fold-head` in base.css; de `.more-group-head`-regels in settings.css
zijn weg). Handleiding: tien dichte bijschriften, onderwerp open → rijen dicht → rij open → uitleg; intro-alinea's alleen nog
in de data/Markdown; open onderwerpen in een module-signal `openTopics` (niet bewaard); zoeken opent de getoonde onderwerpen;
een onderwerpchip opent en scrollt. Meer → Jij & je huishouden: Mijn profiel, daaronder (row-member, 28 px avatar) de
huisgenoten en vrienden, Huishouden (nieuwe hint), "Profielen op deze telefoon" alleen bij meer dan één profiel; geen rij
Badges en geen rij Profielen beheren meer (pagina en route blijven); de knop op Huishouden ook alleen bij meer dan één
profiel. Chips (PickChips/CuisineChips/DietChips): gekozen vooraan met een × erachter; `loadPickFilter` vergeet een keuze
drie uur na de laatste wijziging (`PICK_FILTER_TTL_MS`, veld `at`; zonder `at` = verlopen) — raakt `recepten.filters`
(Recepten) en `recepten.surpriseFilters` (dobbelsteen op Home). Handboek: 215 rijen (08: profiel-toevoegen + profiel-wisselen
→ meer-profielen); bouwer D paste ook 07 niveaus/geheim/samen/uitzetten, 05 voortgang-delen en 02 dieetfilter aan (anders
klopten ze niet) en zette de chiptekst in `recepten.labels-categorieen` i.p.v. `categorie-snel` (die rij gaat over de
categorie van één recept). Integrator: `more.manageProfiles` verwijderd (de spec wilde hem houden "voor de knop op
Huishouden", maar die knop gebruikt `household.manageProfiles`; de test "no unused i18n keys" verbiedt dode sleutels).
DEVICE-TEST: nieuwe rij 109 (NL+EN), rij 55 stap 1 bijgewerkt, elk pad Meer → Badges nu via Mijn profiel (44, 45, 67, 94, 95,
104), en de stappen met Meer → Profielen beheren (92, 99, 108) via Mijn profiel / Huishouden.
check/test (1780)/build/build:next/validate:data groen; acceptatie in de dev-app (375 px, NL en EN) gelopen. Open voor Stijn:
`.hb-section` houdt 24 px marge tussen de dichte bijschriften (Meer: 14 px) — de spec zegt er niets over.

## 8 nov (Fable): verbeterronde V1 in aanbouw en het plan voor de ideeënronde
Stijn testte en vroeg: handleiding standaard ingeklapt en dubbel uitklapbaar zonder intro's; Meer zonder Badges-rij, met de
huisgenoten (en vrienden) direct onder Mijn profiel en zonder de Profielen-ingangen (de machinerie blijft; een telefoon met
meer dan één profiel houdt één rij); gekozen chips op Recepten vooraan met een kruisje en na drie uur vergeten. Spec:
docs/specs/verbeterronde-1.md; bouw via de lichte workflow (wf_3ec5d3a4-1a9). Daarnaast is docs/IDEAS.md uitgewerkt tot een
plan (V2–V9, zie README §1b) met vier nieuwe ideeën van vandaag: 10 (boodschappen terugkijken), 11 (uitdagingen schalen met
level, +2 %/level, wacht op Stijn), 12 (avatar meereizen: ontvangkant), 13 (geen bestanden meer via WhatsApp: links tot 20 KB
in meerdere berichten + Android-hint). Antwoord op Stijns vraag: de dopamine-kick (idee 9) is NIET gebouwd op 8 nov.

## 8 nov (Fable): de kopjes op Meer als bijschrift
Stijn: "de kopjes en de rijen op Meer lijken op elkaar, onduidelijk en druk." De vier groepskoppen (Jij & je huishouden,
Instellingen, Recepten & delen, Hulp & over) zijn nu een bijschrift in de stijl van de gangpadkopjes op de boodschappenlijst,
maar groter: gecentreerd, kobalt, kleine hoofdletters (13 px, 700, 0,08 em), tussen twee lijntjes (`::before`/`::after` op de
knop), badge en pijltje direct achter de naam, 44 px tikvlak; de rijen blijven links in inktkleur. Het tussenkopje
(`.more-sub`, "Kookstand & timer", "Over") ging van 13 naar 12 px zodat de volgorde bijschrift > tussenkopje > rij klopt.
Alleen src/styles/settings.css; handboek en DEVICE-TEST 55 blijven kloppen ("vier kopjes met een pijltje").

## 8 nov (Fable): nabewerking — de schakelaar Experimenten is weg
Stijns keuze op de eerste van de vier vragen uit de eindcontrole: weghalen. Sinds 13Q las niets de instelling `experiments`
meer; de rij onder Meer → Instellingen, de sleutels `more.experiments`/`more.experimentsHint`, de handboekrij
"Experimenten" (08, nu 216 rijen; Markdown opnieuw gegenereerd) en de vermeldingen in DEVICE-TEST 49/52/55 (NL en EN) zijn
verwijderd. Een oude waarde `experiments` in de settings-tabel blijft onschadelijk staan (geen migratie nodig). Drie keuzes
staan nog open (README §5). Nieuw idee 10 in IDEAS.md: boodschappenlijstjes terugkijken in de kalender (Stijn, 8 nov).

## 8 nov (Fable): eindcontrole — het plan is af
Alle blokken van README §1 staan live op main (laatste: 13c, 6D-F, Z; commit 248e047). Fable's eindcontrole staat in README §5
(uitkomst): mechanisch alles groen, geen open bugs; vier keuzes voor Stijn (Experimenten-schakelaar, pass/fail in de Apparaatcheck,
ronde chip-ring bij een niet-ronde lijst, dubbele route naar de avatar-maker). CLAUDE.md-mappenlijst bijgewerkt (nieuwe schermen,
handboekdata, DEVICE-TEST als bouwcontrolelijst). **Nu:** Stijn en Gabi testen op de telefoons met de handleiding (Meer → Hulp &
over → Handleiding) en DEVICE-TEST 70–108; wat opvalt gaat in één verbeterronde. Daarna zijn de IDEAS (dopamine-kick op level 30,
swipe-tabs, ingrediëntenherkenner, boodschappen-badges, Gabi's lijst) aan de beurt als Stijn dat zegt. Weekgebruik bij het
stoppen: zie het verslag in de sessie (±33 %).

## 8 nov (Opus): Z — de handleiding
Gebouwd volgens docs/specs/handbook.md (schrijvers W1–W4, UI-bouwer U, integrator; lichte modus). Geen dependency, geen Dexie-versie,
geen setting, geen fragmentsleutel; `package.json` en `landing.ts` ongewijzigd.
- **In de app:** Meer → Hulp & over → 📖 Handleiding (eerste rij), route `#/more/handbook`. Zoekveld (16 px, wist met ×, filtert op
  elke letter, accent-ongevoelig), tien onderwerp-chips (44 px) die naar hun onderwerp scrollen, rijen als `<details>` met de vier
  kopjes, stappen genummerd, knop **Open** naar de route, chipje Android/iPhone. Scherm én data zijn eigen chunks (lazy).
- **Data:** `data/handbook/01…10-*.json`, 217 rijen (W1 57, W2 57, W3 56, W4 47), NL en EN. `validateHandbook` in
  `tools/validate-data.ts`: 0 fouten, 0 waarschuwingen (ook geen vette namen buiten i18n).
- **Markdown:** `node --experimental-strip-types tools/handbook-md.ts` → docs/HANDLEIDING.md + docs/HANDBOOK.md (elk 217 rijen, met
  inhoudsopgave). Na elke tekstwijziging opnieuw draaien; de validator waarschuwt als ze ouder zijn dan de data.
- **Gate:** check, test (79 bestanden, 1779 tests), build, build:next, validate:data groen. Hoofdbundel +1,4 kB (+0,5 kB gzip: i18n-
  teksten, lazy wrapper, Meer-rij), CSS +1,9 kB; landing-code byte-gelijk (alleen de hashes van gedeelde chunks verschuiven).
- **Dev-app (375/360 px, NL+EN, licht+donker):** tien chips; chip Week & boodschappen scrollt; "QR" → 7 rijen uit 4 onderwerpen,
  uitgeklapt; × → 217 ingeklapt; "afvinken" (NL) en "tick" (EN) vinden boodschappenrijen; onzin → "Niets gevonden voor '…'";
  Open → `#/shopping`, Terug → handleiding met dezelfde zoekterm; geen horizontale scroll; geen consolefouten.
- **Keuzes van U die de spec open liet:** het scherm zelf is ook lazy (niet alleen de data); × gebruikt het bestaande label
  `inbox.clear`; tijdens zoeken tonen de chips alleen onderwerpen met treffers; de validator weigert routes met `?tab=` en
  `/more/handbook`.
- **Open voor Fable/Stijn:** (1) **Bug buiten Z:** 13c verwijderde de sleutels `cook.cmd.*Say`, maar `VoiceHelp.tsx` leest ze nog —
  het ?-venster in de kookstand toont ruwe sleutels (`cook.cmd.nextSay`). Sleutels terug of kolom weg? (2) "Ook als …" (§2 punt 2)
  bestaat niet meer sinds de versie-tabbladen; geen rij. (3) De schakelaar Experimenten doet nu niets; de rij zegt dat eerlijk.
  (4) `dict.mergeAllConfirm` belooft dat de laatste fusie ongedaan kan, maar Fuseer alles toont geen Ongedaan. (5) DEVICE-TEST loopt
  achter op de code (rij 29 "nieuw" na Bijwerken is onzichtbaar; rij 43 timergeluid zit nu in Jouw stijl → Geluiden; rij 64 Links
  sluit met Sluit, niet ×); de handleiding volgt de code. (6) Weggelaten bij twijfel: iOS 26 Deel achter ⋯, Chromes eigen
  installeerbanner, wat de iPhone vraagt bij opslag, kans op crits, welke geheime badges op de iPhone niet kunnen.
  (7) Knoppen met een getal of naam (Kies 7, Voeg {name} toe) staan niet vet. (8) `more.sendNew` heet nu "Deel je nieuwe recepten"
  en het getal is oranje; de tekst noemt geen kleur.

- **Besluit Fable (8 nov, na de lens en eigen lezing van de NL-uitvoer):** correcties door een Opus-afronder (hoofdroute naar de
  avatar-maker = Jouw stijl → Avatar, de knop onder Naam & kleur bestaat ook nog; "dobbelsteen" in de kaart Vanavond weg; DEVICE-TEST 29/43/64 bijgewerkt); bijvangst uit 13c
  hersteld (negen `cook.cmd.*Say`-sleutels terug, allowlist in tests/i18n.test.ts); `dict.mergeAllConfirm` zonder valse
  Ongedaan-belofte; keuzes UI-bouwer en stijlkeuzes akkoord; spec §2.2 zonder "Ook als …". **Voor Stijn (opschoonlijst):** de
  schakelaar Experimenten doet niets meer (weghalen, of bewaren voor een volgende proeffunctie); de knopjes pass/fail in de
  Apparaatcheck zijn Engels. Markdown-uitvoer: docs/HANDLEIDING.md en docs/HANDBOOK.md (217 rijen). docs/ACHTER-DE-SCHERMEN.md
  is de versie voor Stijn (Fable).
## 8 nov (Opus): 6D-F — lijsten (frames) en vrijere achtergronden
Gebouwd volgens docs/specs/frames.md (bouwer A domein/validator/tests/contactblad, bouwer B data, bouwer C maker/i18n, integrator;
lichte modus). Geen dependency, geen Dexie-versie, geen setting, geen fragmentsleutel; `#f=`/`#x=` dragen een `frame-*`-id als gewoon
onderdeel. Bibliotheek 126 → 154 onderdelen (11 lijsten, 17 achtergronden waarvan 12 `covers`; 11 legendarisch = 7 %).
- **Renderer:** laag `frame` als laatste in `LAYER_ORDER` (`REQUIRED_LAYERS`/`isComplete` ongewijzigd); velden `clip`/`accent`/`covers`
  (tolerant genormaliseerd); vaste structuur `<defs>clip</defs><g clip><rect profielkleur/>lagen</g>RING FRAME`; met lijst is de
  niveauring de clipvorm gestrookt (dikte 2); kleurregel: `--accent` = profielkleur bij een dekkende achtergrond, anders het accent van
  de lijst; **zonder lijst ontbreekt `--accent` in de style** (vorm gepind in de test); dekkend zonder lijst → impliciete `frame-ring`.
- **Validator:** frame eist `clip` (één vorm, alleen geometrie) en `accent` `#rrggbb` en `var(--accent)` in de svg; `covers` alleen op
  `bg`, boolean, met dekkend eerste element. Badges: `uitdager` → `frame-laurel` (tier 3), `vaste-klant` → `frame-basket` (tier 5).
- **Tests:** structuurtests van `renderAvatarSvg` bewust aangepast (rect in de clip); de ronde-2-test "level 3–60" sluit de 28 nieuwe
  onderdelen uit (kleinste wijziging); kleurregel als kruisproduct 30 achtergronden × (11 lijsten + geen) met `#aa3366`;
  tests/badges.test.ts pint `vaste-klant` nu met zijn `unlock` (integrator). Groen: check, test (1750), build, build:next,
  validate:data (154 onderdelen, 0 fouten).
- **Contactblad:** `node --experimental-strip-types tools/avatar-sheet.ts` → `scratch/avatar-sheet.html` (sectie Lijsten: elke lijst
  op doorschijnend en op `bg-kitchen`, met niveauring van level 30 alleen voor het blad; achtergronden met markering "dekkend").
- **Gecontroleerd in de dev-app (375 px, NL en EN, licht en donker):** tab Lijst/Frame na Achtergrond met "geen" en de vier groepen,
  slotjes met level of badge; Zeshoek (op level 33; Houten plank en Sterrennacht zitten boven dat level) op Verloop → eigen accent,
  op Keukentegels → `--accent` = profielkleur; lijst "geen" op Keukentegels → impliciete ring in de profielkleur; terug op Verloop →
  ring weg. Mijn profiel (206 px), Home (72 px), Profielen beheren (48 px) tonen de lijst. Het testprofiel is teruggezet op de letter.
  DEVICE-TEST rij 108 (NL nieuw, EN gecorrigeerd: de maker zit sinds 6D-S onder Jouw stijl → Avatar, niet onder Naam & kleur).
- **Open voor Fable/Stijn (niet zelf beslist):**
  1. **Ronde schijf in de profielkleur rond een lijst.** De `.avatar`-span (ProfilesScreen.tsx `Avatar`) heeft `background:
     profielkleur` en `border-radius: 999px`; buiten een niet-ronde of kleinere lijst (Zeshoek, Gouden lijst, Bord r 40) blijft
     overal behalve in de maker een blauwe cirkel zichtbaar, dus de lijst "vervangt de ronde rand" niet helemaal. Voorstel:
     `.avatar.has-svg { background: transparent }` (zonder lijst verandert dan alleen de band r 46–50 onder level 5). Niet gedaan:
     buiten de bestandsverdeling en een ontwerpkeuze.
  2. **Rand en Stippelrand zijn als tegel bijna onzichtbaar** (accent #f4ede4/#ffffff op de lichte tegel); Bord toont als tegel
     alleen het dunne blauwe lijntje (witte rand op wit). Accentkleuren komen uit §3; niet aangepast.
  3. **bg-gold en bg-sunset** beginnen met een dekkende rect maar hebben geen `covers` (§4: de 13 bestaande blijven zoals ze zijn);
     zonder lijst is de profielkleur daar onzichtbaar (vanaf level 5 dekt de niveauring ook de band r 46–50 van de span); mét een
     lijst evenmin, want `--accent` is dan de accent van de lijst (bv. frame-board #a9743f). Gereproduceerd (review 8 nov) met
     profielkleur #aa3366 op level 30: '#aa3366' staat precies één keer in de string, in de rect binnen de clip, die de dekkende rect
     van de achtergrond meteen overschildert. De kleurregeltest (§6.3) mist het, want hij kijkt bij een niet-`covers`-achtergrond
     alleen naar `fill` van die rect. Spec botst met zichzelf (Kritische lezer 2 / §2c "geen combinatie" tegenover §4 "de 13
     bestaande krijgen geen `covers`" en de feitencheck "alle doorschijnend"); §7 laat dit bij Fable. Niet zelf beslist, twee opties:
     (a) `"covers": true` op bg-gold en bg-sunset (tekening blijft; validator accepteert het, het eerste element is al een dekkende
     rect; lijsten nemen dan de profielkleur over, zonder lijst verschijnt de impliciete ring; 14 dekkende achtergronden i.p.v. 12);
     (b) de eerste rect van beide doorschijnend maken (bv. `opacity=".55"` of de rect weglaten, zodat de profielkleur doorschijnt
     zoals bij de andere 11; Goud en Zonsondergang zien er dan per profielkleur anders uit). Bij beide hoort een test die bij een
     niet-`covers`-achtergrond eist dat geen ondoorzichtige rect 0 0 100 100 de profielkleur bedekt.
  4. **Tekenkeuzes van bouwer B:** frame-scallop schulpen op r 43 i.p.v. r 46 (r 46 + 7 valt buiten 0–100; §7: eenvoudiger tekenen
     en melden); frame-plate volgt de tabel (witte rand, accentlijn 1,5) terwijl de regel "accent op het grootste vlak" iets anders
     vraagt, dus bij een dekkende achtergrond is de profielkleur daar alleen een dunne lijn; frame-chefhat kreeg een randring
     (r 46,5, dikte 5, accent) onder plofjes en band; verder vrije details (steel pan 8 breed, maten gouden lijst, kleuren van
     planeet/zon/takken). Bevestigen of aanpassen.
  5. Het kaartje `#f=` op een tweede telefoon is niet in de dev-app bekeken (staat in rij 108).
- **Besluit Fable (8 nov, na de lens):** `bg-gold`/`bg-sunset` krijgen `covers: true` (14 dekkend) en de validator eist het omgekeerde
  (dekkend eerste element zonder `covers` = fout; kruisproduct-test aangescherpt); de ronde schijf in de profielkleur achter een
  niet-ronde lijst buiten de maker is weg (`.avatar.has-svg`); lijst-tegels op eigen tegelkleur `#b7c0cc`; Bord met het accent op de
  brede rand en een vaste blauwe lijn; overige bouwerskeuzes akkoord (schulpen r 43, koksmuts-randring, `--accent` weg zonder lijst,
  contactblad level 30). Nabewerking door een Opus-fixer (gate groen: 1751 tests). Nog klein, voor later: de ronde
  `box-shadow`-ring van een gekozen chip in "Stuur nieuwe naar …" (`.delta .partner-chip.on .avatar`) blijft rond bij een zeshoek of
  gouden lijst. Spec: besluitalinea + Gebouwd-regel met run-id.

## 8 nov (Fable): spec 6D-F — lijsten (frames) en vrijere achtergronden
Spec docs/specs/frames.md geschreven (twaalfde laag `frame` buiten de clip, eigen clipvorm, niveauring langs de vorm, harde
kleurregel met impliciete ring in de profielkleur bij een dekkende achtergrond, 11 lijsten en 17 achtergronden met id/naam/
zeldzaamheid/level/accent vastgelegd; `uitdager` → frame-laurel tier 3, `vaste-klant` → frame-basket tier 5). Bouw gestart.

## 8 nov (Opus): 13c — Opschoonronde
Gebouwd volgens docs/specs/opschoonronde.md (bouwer A tekst en rust, bouwer B losse eindjes, integrator; workflow wf_8661b993-08c). Geen dependency, geen Dexie-versie, geen fragmentsleutel; `XP_RULES_VERSION` en `DATA_VERSION` ongewijzigd.
- **Tekst en rust (A):** de zeven hints uit §2A.1 weg (NL en EN), de blijvende hints één zin van hoogstens ±60 tekens; level-up-venster
  toont twee avatar-onderdelen en dan "+{n}" (`levelup.moreParts`); enkelvoud voor `badges.secretCountOne`, `more.householdValueOne`,
  `progress.cookDays30One`, `progress.streakBadgesOne` (de laatste twee door de integrator aangesloten in HouseholdScreen.tsx,
  voortgangskaartje); kookkalender zonder inline stijlen (`.cal-*` in xp.css, kleur via `--dot`) en zonder "bijgewerkt" en de
  sync-regel als badges uit staan; 59 ongebruikte sleutels weg (56 van §2A.5 plus `shop.collapse/expand/for` door de integrator);
  `.profile-chip*`, dubbele `--rarity-*`-tokens en vijf dode avatar-maten weg, `.home-hello`-regels naar home.css.
- **Losse eindjes (B):** lange boodschappenlijst houdt link (`LIST_LINK_MESSAGE_LIMIT = 20000`, tekst-deling ongewijzigd); `variant`
  reist optioneel mee in `#l=` (één nieuw bevroren token in tests/token.test.ts, oude tokens byte-gelijk), "rode ui" komt naast "ui";
  `buildListEnvelope` naar `src/domain/share-list.ts`, gedeelde chunk van de landing gzip 29,64 → 25,14 kB (som 37,36 → 32,85 kB);
  `SheetPortal` `onEscape` alleen op het houd-menu en MetaSheet (met `stopPropagation`, zodat Escape bij Labels de selectie laat
  staan); pure kernen `clearChecksIn`/`adoptStandingAdjustmentIn` met tests; `variant.checkSwap` zonder parameters.
- **Gecontroleerd in de dev-app (375 px, NL en EN):** Meer zonder hint onder Taal/Confetti/°F, korte hints; kalender met stippen in
  de kleur van de persoon en zonder level/sync-regel bij badges uit; Escape sluit houd-menu en labels-venster; Home-avatar 72 px,
  niveauregel 84 px; rarity-tokens licht en donker gelijk. Groen: check, test (78 bestanden, 1719 tests), build, build:next,
  validate:data. Geen DEVICE-TEST-rij (spec §4).
- **Open voor Fable/Stijn:** (1) ruim 50 `{n}`-teksten zonder `…One`-zuster waarvan de aanroep buiten bouwer A lag (o.a.
  `challenge.daysLeft` "nog 1 dagen", `shop.shareTitleServings` EN "1 people", `list.count`, `inbox.*`, `delta.*`, `week.dishes`);
  de spec geeft daar geen letterlijke tekst, dus niet gebouwd. (2) `filter.clear`/`filter.label` bleven staan (samengesteld
  `t('filter.' + id)`). (3) README §2b-regel voor het tokenveld `variant` op `#l=` niet gezet: spec §3 vraagt het de integrator,
  README §3a.9 verbiedt wijzigingen in docs/specs/. (4) Het nieuwe bevroren `#l=`-token staat inline in tests/token.test.ts, niet in
  tests/fixtures/frozen-share-tokens.ts. (5) Een onbekende ontvangen `variant`-id wordt niet aan het woordenboek getoetst.
- **Besluit Fable (8 nov, na de lens en de fixer):** enkelvoud centraal in `t()`/`tIn()` (`vars.n === 1` → `<key>One` als die bestaat);
  een Opus-afronder voegde de zusters toe voor de zichtbare teksten buiten bouwer A en herformuleerde `shop.list.putSnack` ("…, {m}
  al aanwezig"; DEVICE-TEST 106 volgt); `filter.clear`/`filter.label` weg; Escape op Labels sluit alleen de sheet (akkoord); bevroren
  token inline in token.test.ts (akkoord); eigen transactie van `adoptStandingAdjustment` (akkoord); ontvangen `variant` niet
  getoetst (aanvaard); kalender zonder sync-regel bij badges uit (akkoord); tests/i18n.test.ts bewaakt voortaan dode sleutels;
  README §2b heeft het tokenveld `variant`. Beeldvergelijking §2A.6 niet als screenshots: Stijn kijkt mee bij het testen.
  Opschoonronde-lijst hieronder (sectie "Opschoonronde — lijst"): alles afgevinkt behalve wat in de handleiding (Z) opgaat.

## 8 nov (Opus): 6E — Uitdagingen, vrij op level 20
Gebouwd volgens docs/specs/challenges.md (bouwer A domein, B data en app-laag, C UI, integrator). Gecommit 8 nov (15e3364), live op main. Geen dependency,
geen Dexie-versie, geen fragmentsleutel; `XP_RULES_VERSION` blijft 3 (zonder gehaalde uitdagingen is `deriveXp` byte-gelijk).
- **Domein (A):** `src/domain/challenges.ts` (negen regelsoorten, `offerFor` deterministisch via hash32(weekKey + lid) met één per
  zwaarte en niets wat in de laatste 8 weken gehaald is, `termDeadline` week/maand/seizoen incl. jaarwissel, `progressFor` altijd uit de
  feiten in [startedAt, min(deadline, nu)]); `deriveXp` kent event 'challenge' (geen crit, geen cap); badgeregel `challenges`;
  `validateChallenges` in tools/validate-data.ts.
- **Data en app-laag (B):** data/challenges.json (30, letterlijk de lijst van §2; namen/omschrijvingen NL+EN en iconen door B
  geschreven, ter keuring), badge `uitdager` na vaste-klant (146 badges), unlock `challenges` level 20 rare (16 unlocks);
  `src/challenges.ts` (signals, `startChallenge`, `giveUp`, `settleChallenges` na elke settleXp, `loadChallenges` bij boot, stille
  settle bij terugkomen naar de voorgrond); repo leest/schrijft `challenges.active` en `challenges.done` (done wordt bij terugzetten
  samengevoegd op id+startedAt, zodat een oude back-up geen gehaalde uitdaging wist).
- **UI (C):** ChallengeCard (onder de XP-balk, alleen eigen actief profiel, badges aan én `isActive('challenges')`), ChallengeOfferSheet
  (SheetPortal, Sluit rechts), `celebrate('challenge')`, 27 `challenge.*`-keys NL+EN.
- **Integrator:** tests/unlocks.test.ts bijgewerkt (15 → 16 unlocks, `challenges` in de vaste lijst, omschrijvingen en zeldzaamheid);
  `src/badges.ts` vult `BadgeFacts.challengesDone` (per lid, 'all' = totaal) — anders was Uitdager nooit te halen; `<ChallengeToast/>`
  in de shell (app.tsx, xp-toast-look, 6 s, schuift boven een tegelijk verschijnende badge-toast; CSS in xp.css).
- **Groen:** check, 1687 tests (74 bestanden), build, build:next, validate:data (challenges 30/0 fouten, unlocks 16, badges 146).
- **Dev-app (375 px, NL en EN):** testprofiel met 190 backdated kookbeurten → level 33; kaart zichtbaar, Kies → sheet met drie kaarten
  (Sluit rechts, termijn "tot zondag" / "hele herfst", 🌶), Start → "0 van 2"; pasta gekookt + settleXp → "1 van 2" → "gehaald": confetti,
  toast "🎯 Uitdaging gehaald: Pastaweek · +150 XP", XP-pop +150, badge Uitdager niveau 1, kaart terug op Kies met "Gehaald: 1";
  Opgeven (bevestiging) → weg zonder geschiedenisregel, aanbod blijft; verlopen termijn → stille regel `challenge.expired`; badges uit →
  geen kaart; level-up 19→20 noemt Uitdagingen; ander weekKey → ander aanbod. Geen consolefouten. DEVICE-TEST rij 107 (NL en EN) na 106.
- **Open voor Fable/Stijn:** (1) **surpriseCooks is niet exact te tellen:** `features.log` bewaart per feature alleen n, first, last
  (huishoudbreed) en een telling per lid, geen tijdstip per event; `CookLogEntry` heeft geen plan-herkomst en `PlanItem` geen
  Verras-me-merk. De eerste bouw (surprise + planCook op dezelfde dag via first/last) telde andermans momenten mee en maakte
  'verras-me-kookt' (2) onhaalbaar; vervangen door de planCook-variant uit de opdracht: een kookbeurt van dit lid in het venster
  telt als ze past bij een weekgerecht dat als gekookt is afgevinkt (zelfde recept, `addedAt` vóór de kookbeurt; elk weekgerecht
  één keer). Telt per lid, nooit andermans tik; wel telt een met de hand in de week gezet gerecht ook mee (PlanItem kent geen
  herkomst), en een gewiste week verliest het bewijs. Kiezen: (a) zo laten en de tekst van 'verras-me-kookt' naar "uit je week"
  zetten, of (b) een optioneel herkomstveld op PlanItem (`via: 'surprise'`, geen Dexie-versie) en alleen die tellen. (2)
  **everyWeekday:** "elke dag ma–zo" botst met "alleen feiten binnen de termijn"; gestart na maandag is 'elke-dag-koken' niet te halen.
  Kiezen: alleen op maandag aanbieden, de hele ISO-week tellen, of het doel = resterende dagen. (3) zwaartes: §2 zegt "gelijk verdeeld",
  de lijst geeft 8×🌶, 15×🌶🌶, 7×🌶🌶🌶 (lijst gevolgd). (4) `isActive('challenges')` is telefoonbreed (§3), §1a zegt "onder level 20 geen
  kaart": een profiel onder 20 ziet de kaart als een ander profiel op de telefoon 20 haalde. (5) een gehaalde uitdaging verdwijnt
  meteen uit het aanbod van die week (8-wekenregel incl. huidige week), dus na "gehaald" verandert één van de drie. (6) teksten van B
  en C ter keuring (30 namen/omschrijvingen, iconen, opgeef-bevestiging, seizoensnamen, resterende-tijd-teksten; "Vijf nieuwe recepten"
  voor vijf-nieuwe-klassiekers omdat de regel niet op klassiekers filtert). (7) README §2b-register (`challenges.active`,
  `challenges.done` met merge bij restore) en xp-levels.md §2b (event 'challenge') nog bijwerken: docs/specs/ mocht de integrator
  niet aanraken.

- **Besluit Fable (8 nov, na de lens):** `distinctDays` (Vijf dagen koken) i.p.v. everyWeekday; `plannedCooks` ("Uit je week") i.p.v.
  surpriseCooks; kaart alleen bij eigen level ≥ 20; rest akkoord. Register §2b en xp-levels §2b bijgewerkt. Fixer draait; daarna commit.
## 8 nov (Opus): 13J — iPhone-sheets: Annuleer/Bewaar of Sluit bovenaan in elke resterende sheet
Gebouwd volgens README §1a (geen eigen spec; bouwer A de kiezers, bouwer B de menu's en panelen, integrator). Niet gecommit. Geen
datamodel, geen setting, geen nieuwe i18n-key, geen dependency.
- **Inventaris (grep `sheet-backdrop` / `class="sheet`):** al met het patroon en ongemoeid: AvatarSheet, CookedSheet, LevelUpSheet,
  MissingSheet, SideSheet, StandingSheet, VariantSheet, badge-sheet. Omgebouwd (× weg, `.sheet-head.with-actions`): **bewaren** →
  Annuleer links + bewaarknop rechts met de bestaande tekst: WordPicker (Koppel zo), PickSheet (Kies een gerecht / Voeg N toe; de
  `.pick-foot` is weg), IngredientPicker-formulier (Bewaar en koppel / Zet in woordenboek, submit via `form=`), SelectBar-MetaSheet
  (Toepassen; de knop onderin blijft). **Kiezers zonder Bewaar** → Sluit rechts met een lege plek links: IngredientPicker (zoeken en
  "Variant van …"), AddMenu, FeedbackSheet en LinksSheet (Meer), het houd-menu op Boodschappen (menu, Aantal aanpassen, Waarvoor is
  dit?), "Bewaar of deel" (Opslag), VoiceHelp (kookstand). Filterpanelen als sheet bestaan niet; de foto-viewer is geen sheet.
- **Integrator:** de zes panelen die nog in `.screen` stonden (houd-menu, Feedback, Links, Opslag-menu, VoiceHelp, MetaSheet) gaan nu
  ook via `SheetPortal`, zodat de onderkant op de iPhone niet meer wegvalt (§1a "datzelfde patroon", rij 101 "niets valt onderaan uit
  beeld"). Geen CSS hing aan de ouder; pulldown/RecipeScreen kijken alleen of een tik in `.sheet-backdrop` begon. base.css:
  `.sheet-head.with-actions h2` kreeg `min-width: 0; overflow-wrap: break-word` (lange titel breekt af i.p.v. knoppen uit beeld).
- **Groen:** check, 1649 tests (73 bestanden), build, build:next, validate:data (bekende 4 swaps-waarschuwingen).
- **Dev-app (375 en 360 px, NL en EN):** woordkiezer, kies-7-kiezer, nieuw ingrediënt, feedback, links, houd-menu (+ Aantal
  aanpassen): kop klopt, knoppen 44 px, sheet buiten `.screen` tot de onderrand, geen horizontaal schuiven; Escape, ernaast tikken en
  Annuleer sluiten zonder te bewaren; bewaarknoppen grijs zonder keuze. Geen consolefouten. DEVICE-TEST rij 101 (NL en EN) staat na
  rij 100 (de tabel loopt niet op volgorde: 102–106 staan vóór 92–100).
- **Open voor Fable/Stijn (niet in §1a beslist):** (1) focus bij openen: de bestaande focus (eerste woord, zoekveld, Variant-knop) is
  gebleven; Variant/CookedSheet zetten hem op Annuleer, AddMenu/Links op Sluit — één lijn kiezen? (2) feedbackvenster: Sluit rechts,
  Verstuur/Kopieer onderin gebleven; of Verstuur in de kop hoort, beslist §1a niet. (3) lange bewaarteksten in de kop ("Kies een
  gerecht", "Zet in woordenboek", "Bewaar en koppel") houden de titel smal (op 375 px "Kies gerechten 0 van 7" over drie regels);
  `common.save` zou korter zijn. (4) `picker.cancel` ("Terug naar zoeken") wordt niet meer gebruikt (de kop zegt Annuleer, zelfde
  gedrag); key blijft staan. (5) het houd-menu en MetaSheet reageren nog niet op Escape (niet toegevoegd; gedrag). (6) geen sleepgebaar
  toegevoegd op de nieuwe koppen (alleen AddMenu had er al een). (7) IngredientPicker's Sluit is vet (`save`, zoals StandingSheet),
  de andere Sluit-knoppen niet (zoals LevelUp/SideSheet/badge).

- **Besluit Fable (8 nov, commit van 13J):** 'Terug naar zoeken' terug als linkerknop in het Nieuw-ingrediënt-formulier (niet
  newOnly); overige keuzes akkoord; Escape op houd-menu/MetaSheet en kortere bewaarteksten → opschoonronde. 13J is compleet.
## 8 nov (Opus): 13Q — QR en link overal, de boodschappenlijst als link
Gebouwd volgens docs/specs/qr-link.md (bouwer A contract en ontvangstpad, B `QrPanel` en de knoppen, C de lijst delen en ontvangen;
integrator). Niet gecommit. Geen Dexie-versie, geen setting, geen dependency; `v` blijft 2.
- **Zichtbaar:** **Toon QR** als derde knop op zes plekken, allemaal via `QrPanel` (wit vlak, ook donker; tik nogmaals of op het blok
  → dicht): recept (ShareScreen, de Experimenten-vlag is eraf), selectie/Exporteer op Recepten (één `#b=`, in een strook boven de
  selectiebalk omdat SelectBar.tsx niet in de bestandsverdeling stond), weekplan, kaartje, voortgang en de boodschappenlijst. Boven
  `QR_MAX_URL_CHARS = 1200` toont het blok "Te groot voor een QR-code. Deel de link." Boodschappen → Deel lijst heeft nu ook **Deel
  link** / **Kopieer link** / **Toon QR** (`#l=`, `buildListEnvelope` over dezelfde regels als de tekst); In & uit toont "🛒 Lijst van
  {name} · {n} regels" met **Zet op mijn lijst** (`addListLinesFromShare`: handmatige regels, al aanwezige overgeslagen, niets
  opgeteld); de iPhone-landing toont de lijst als tekst met Kopieer code.
- **Contract:** sleutel `l` op de vijf plekken (token.ts, boot.ts, router.ts, landing.ts, pwa.ts); bevroren `FROZEN_TOKEN_L`/`_FFLATE`
  (alleen toegevoegd); `Collected.lists` (als `ReceivedList = ListShare & { by?, at? }`), `PasteSummary.listNames`, `paste.list`.
  ADR-0004 kreeg de regel voor `l`. **Nog voor Fable:** CLAUDE.md invariant 7 + tokenregel (`#l=`) en README §2b-register
  (sleutel `l`, `Collected.lists`, `paste.list`) — docs/specs/ en CLAUDE.md mocht de integrator niet aanraken.
- **Groen:** check, 1649 tests (73 bestanden; nieuw qr-fit, paste, list-share), build, build:next, validate:data (bekende 4
  swaps-waarschuwingen). De Safari-landing laadt een grotere `share`-chunk (71 → 85 kB, gzip 25 → 30 kB) omdat share.ts nu
  aggregate.ts importeert.
- **Dev-app (375 px, NL en EN):** QR op alle zes plekken gezien; selectie van 20 recepten → te-groot-regel; Kopieer link → plakken in
  In & uit → kaart → Zet op mijn lijst ("0 regels op je lijst gezet, 11 stonden er al"; een lijst met citroen, vrije regel en eieren →
  "2 … gezet, 1 stonden er al"); `#l=` als link geopend → In & uit; landing.ts met `#l=` → lijst + Kopieer code, geen storage.
- **Let op (Fable):** de spec schat een los recept op ±600–1.100 tekens, maar de ingebouwde recepten zijn tweetalig: in een steekproef
  van 50 paste maar 4 onder 1.200 (mediaan ±1.700, max ±2.700). Toon QR bij een recept geeft dus meestal de te-groot-regel.
- **Open (door bouwers gekozen, niet in de spec):** Engelse teksten van `shop.shareLink`, `shop.copyLink`, `shop.list.received`,
  `shop.list.put`, `shop.list.putSnack` (spec gaf alleen NL; geen enkelvoud); landingteksten voor de lijst; de tekstdeling logt geen
  'out'-rij (alleen de linkdeling, §2 dubbelzinnig); te lang bericht → link-knoppen uit; kaart zonder afzender zonder terugvalnaam;
  één selectie gebruikt `#b=`, ook bij één recept; `more.experimentsHint` noemt de QR nog (MoreScreen hoorde bij niemand);
  `share.qrShow`/`qrHide`/`household.cardQrHint` worden niet meer gelezen (blijven staan).

- **Besluit Fable (8 nov, commit van 13Q):** QR-grens 1.600 tekens met foutniveau L op 320 px (recepten passen ±de helft van de
  keren; de link werkt altijd); lange lijst zonder link en verloren kwalificatie op een gedeelde regel → afwerkronde; CLAUDE.md
  invariant 7 en de tokenregel hebben `#l=`; register §2b bijgewerkt; Experimenten-hint zonder QR.
## 8 nov (Opus): 6C blok 3 — vaste lijst: vaste regels in de weeklijst, Ook voortaan, Klaar; badge Vaste klant
Gebouwd volgens docs/specs/vaste-lijst.md "Blok 3" (bouwer A `StandingProtoRow.tsx` + `.spr-actions`, B ShoppingScreen proto-blok /
Ook voortaan / Klaar-undo + ListRow, C tests, D Fable's besluiten (1) en (2) na blok 2; integrator). Niet gecommit. Geen Dexie-versie,
geen dependency, geen tokenwijziging, geen nieuwe i18n-keys (alle keys van §1d stonden er sinds blok 2, NL en EN).
- **Zichtbaar:** in "Controleer de lijst" staan de vaste regels niet meer in hun gangpad maar in een eigen blok **Vaste lijst** (EN
  Every week) ná de gangpaden en vóór Voorraad, met de uitleg `shop.standing.protoHint`; per regel −/+ (alleen deze lijst), **Heb ik al**
  (alleen deze lijst, nooit de voorraadkast) en, alleen bij een aangepast aantal ≠ 0, **Ook voortaan** → `adoptStandingAdjustment` + snack
  "Nieuw standaardaantal: 2 potten mayonaise"; onder het blok "Beheer de vaste lijst ›" naar het tabblad. In de afvinklijst staan vaste
  regels in hun gangpad met 📌 (ListRow toont het nu alleen bij `standing`, niet meer bij het oude `pinned`). Menu → Aantal aanpassen
  heeft bij een vaste regel een knop **Ook voortaan**, grijs zolang het aantal niet is aangepast. **Klaar** wist bij vaste regels ook Heb
  ik al en het aangepaste aantal (`clearChecks`, blok 1); Ongedaan zet vinkjes, Heb ik al en het aantal terug. Delen als tekst zonder
  weekplan: geen codewijziging nodig (vaste regels zitten in `items`; titel zonder "— gerechten").
- **Besluiten Fable na blok 2:** (1) `removeStandingItem` geeft `{ item, line? }`; `restoreStandingItem(item, line?)` zet de regel terug
  met checked / inHouse / adjusted / section (ShoppingScreen `fromStanding` en StandingTab). (2) Badge **Vaste klant** / **Regular** 📌
  (`vaste-klant`, groep koken, feature `standingList`, ladder 1-3-5-10-15-20-30-50) in data/badges.json; tellingen 144 → 145 actief, koken
  34 → 35, zichtbaar totaal op de badgepagina 116 → 117.
- **Integrator:** één CSS-regel `.pr:has(+ .spr-actions) { border-bottom: 0 }` (geen streep tussen een vaste proto-regel en zijn
  knopregel).
- **Groen:** check, 1624 tests (70 bestanden; nieuw tests/standing-list.test.ts, uitbreiding aggregate.test.ts), build, build:next,
  validate:data (alleen de bekende 4 swaps-waarschuwingen).
- **Dev-app (375 px, NL en EN):** proto-blok staat tussen de gangpaden en Voorraad; + op mayonaise → "2 potten mayonaise" + Ook voortaan
  verschijnt; tik → snack "Nieuw standaardaantal: 2 potten mayonaise", vast item qty 2, knop weg; Heb ik al op boter → boter naar In huis;
  Bevestig lijst → vaste regels in hun gangpad met 📌; Klaar → melk/mayonaise terug op standaard, niet in huis; Ongedaan → vinkje, Heb ik
  al en aangepast aantal terug; EN-teksten (Every week, Already have it, Also from now on, Manage Every week ›) kloppen; de link opent het
  tabblad; geen horizontaal scrollen. Het vasthouden-menu (Ook voortaan in Aantal aanpassen) niet met de hand geprobeerd (lang drukken
  gaat niet in het paneel): op de telefoon via rij 90. De testgegevens staan nog in de dev-database (localhost).
- **DEVICE-TEST:** rijen 90 en 91 (NL + EN) nieuw na rij 89. Blok 6C is daarmee compleet (blok 1–3).
- **Open voor Fable (niet zelf beslist):** (1) Plaats van `vaste-klant` in badges.json: ná `hele-cirkel` i.p.v. direct na
  `boodschapper`, omdat een 6D-2c-test eist dat `hele-cirkel` direct na `boodschapper` komt; de spec zegt niets over de plaats.
  (2) Ongedaan na Klaar zet `section: 'inHouse'` niet letterlijk terug (`ListItemPatch` kent geen `section`); `inHouse` komt wel terug
  en het scherm sorteert daarop, dus zichtbaar klopt het. (3) Ook voortaan heeft geen Ongedaan (spec noemt alleen een snack).
  (4) `clearChecks` en `adoptStandingAdjustment` hebben geen eigen test (schrijven in Dexie); de tests bouwen hun regel na. Een pure
  helper zoals `emptiedList` zou ze testbaar maken. (5) Remove/restore met staat is alleen door de typecheck en de dev-app gedekt.

- **Besluit Fable (8 nov, commit van blok 3):** alle keuzes akkoord; 6C is compleet. Volgende: 13Q (spec qr-link.md), dan 13J.
## 8 nov (Opus): 6C blok 2 — vaste lijst: tabblad, bewerkvenster, menu
Gebouwd volgens docs/specs/vaste-lijst.md "Blok 2" (bouwer A `StandingSheet.tsx`, B `StandingTab.tsx` + `placeholder`-prop van
ExtraField, C ShoppingScreen-tabbladen/menu + i18n + CSS + Storage-telregel + Home-link, D Fable's besluiten (1) en (2) na blok 1;
integrator). Niet gecommit. Geen Dexie-versie, geen dependency, geen tokenwijziging.
- **Zichtbaar:** Boodschappen heeft onder de kookbalk twee tabbladen **Deze week** / **Vaste lijst** (EN This week / Every week; niet
  onthouden, `#/shopping?tab=standing` opent het tweede, de proto-stap toont geen tabbladen). Tabblad Vaste lijst: introzin, ExtraField met
  eigen placeholder, regels per gangpad (uitgezet grijs met "(staat uit)"), tik-hint of lege tekst; toevoegen met snack + Ongedaan en
  `recordFeature('standingList')` (besluit 8). `StandingSheet` (SheetPortal, Sluit in de kop, geen Bewaar): stepper met `standingStep`,
  tien eenheid-pillen (vreemde eenheid = geen pil), Even niet meenemen / Weer meenemen, Verwijder met snack + Ongedaan. Menu bij vasthouden:
  gewone regel → **Zet op de vaste lijst** (met uitleg; niet bij een Controleer-zelf-regel); vaste regel → subregel "Staat op je vaste
  lijst", Heb ik al met "Alleen deze lijst; niet onthouden." (raakt de voorraadkast niet meer), Aantal aanpassen, **Haal van de vaste
  lijst**; geen Waarvoor/Verwijder. `togglePinned` en de vijf pin-keys zijn weg; ListRow leest voor het 📌 nu `shop.standing.badge`
  (integrator: anders bleef `shop.pinned` nodig, terwijl blok 2 de vijf keys weg wil; de voorwaarde `pinned || standing` laat blok 3
  staan). `shop.noPlan` heeft de nieuwe tekst; Opslag & back-up telt "Vaste lijst (regels)"; de lege weekkaart op Home heeft de link
  "Alleen de vaste lijst ›". Besluiten Fable (1)/(2): `adjusted` gaat niet meer mee naar een nieuwe `s|`-regel (zit in het vaste
  aantal); een gepinde extra waarvan het ingrediënt al vast staat verdwijnt en geeft zijn status door; `absorbPins` geeft ook `changed`.
- **Groen:** check, 1609 tests (69 bestanden), build, build:next, validate:data (alleen de bekende 4 swaps-waarschuwingen).
- **Dev-app (375 en 360 px, NL en EN):** "2 melk" → "2 l melk", "200 gram boter" → "200 g boter" onder Zuivel & eieren; venster: Sluit
  heeft de focus, + → "3 l melk", − tot "zonder aantal" (− grijs), + vanuit niets → "1 l", ernaast tikken en Escape sluiten; "mayonaise"
  uit het lijstje → "1 mayonaise" (pil stuks), pot → "1 pot mayonaise", Even niet meenemen → grijs "(staat uit)" en weg uit Deze week;
  Deze week zonder weekplan toont de vaste regels met 📌 en de nieuwe noPlan-tekst; menu van een vaste en een gewone regel zoals hierboven;
  Haal van de vaste lijst + Ongedaan, Zet op de vaste lijst + Ongedaan (extra komt terug); Heb ik al op vaste melk laat "In huis
  (voorraad)" op 0; Opslag-telregel klopt; Home-link opent het tabblad; 360 px: tabbladen 2 × 160 px, pillen in twee rijen, geen
  horizontaal scrollen, rijen 44 px, invoer 16 px. Geen consolefouten. Checks 5–6 (proto-blok, Ook voortaan, Klaar) horen bij blok 3.
  De testgegevens staan nog in de dev-database (localhost).
- **DEVICE-TEST:** rij 89 (NL + EN) nieuw na rij 88; rij 28 (NL + EN) noemt in het menu nu "Zet op de vaste lijst" / "Put on Every week".
- **Open voor Fable (niet zelf beslist):** (1) De badge `vaste-klant` (regel feature `standingList`) staat niet in data/badges.json;
  de hook vuurt dus zonder badge (besluit 8: melden). (2) Iets typen of "Zet op de vaste lijst" tikken wat al vast staat: snack
  "Op de vaste lijst gezet: …" zónder Ongedaan en zonder `recordFeature` (anders haalt Ongedaan het bestaande item weg); de spec zegt
  niets. (3) De × per regel (ListRow onRemove, nieuwer dan de spec) haalt een vaste regel alleen uit deze lijst; bij de volgende keer
  Bijwerken komt hij terug. (4) Heb ik al op een vaste regel roept nog `recordFeature('pantry')` aan (voorraad-badge; de voorraadkast
  zelf wordt niet geraakt). (5) Besluit (2): een gepinde **receptregel** waarvan het ingrediënt al vast staat verliest alleen `pinned`
  (status gaat niet mee); staat het bestaande vaste item uit, dan verdwijnt de gepinde extra zonder regel om zijn status naar door te
  zetten (deze week dan niet op de lijst). (6) Wisselen van eenheid in het venster laat het getal staan (geen omrekening; spec zegt
  niets). (7) ListRow-kopcommentaar en het label bijgewerkt; de rest van ListRow (alleen `standing`) blijft voor blok 3.

- **Besluit Fable (8 nov, commit van blok 2):** Ongedaan zet de vaste regel terug mét staat (blok 3 D); badge `vaste-klant`
  komt in blok 3 (ladder 1…50, 📌); overige keuzes akkoord. Alles in vaste-lijst.md onder "Besluiten Fable na blok 2".
## 8 nov (Opus): 6C blok 1 — vaste lijst: model, aggregate, repo en pin-migratie (onzichtbaar)
Gebouwd volgens docs/specs/vaste-lijst.md "Blok 1" (bouwer A `src/domain/standing.ts` + tests/standing.test.ts, B `aggregate.ts`
+ tests/aggregate.test.ts, C repo/model; integrator). Niet gecommit. Geen Dexie-versie (blijft v7), geen dependency, geen tokenwijziging.
Nieuw: setting `standing.list` (`STANDING_LIST_KEY`, `{ v: 1, items, updatedAt }`), `ListItem.standing`, `AggregateInput.standing`,
lijstregels met key `s|<id>` (nooit opgeteld bij receptregels, nooit de voorraadkast; een vaste regel zonder aantal toont geen "(pm)").
Repo: `getStandingList`, `addStandingItem`, `updateStandingItem`, `removeStandingItem`, `restoreStandingItem`, `addLineToStanding`,
`adoptStandingAdjustment`, `migratePinsToStanding`; `generateList` migreert eerst en geeft de aanstaande vaste items mee; `clearChecks`
(Klaar) wist bij vaste regels ook `inHouse` en `adjusted`; `weekCounts` geeft `standing`; `importBundle` voegt `standing.list` samen
via `mergeStandingLists`. ShoppingScreen roept bij mount `migratePinsToStanding()` aan met de snack `shop.standing.migratedSnack` /
`…One` (NL + EN letterlijk uit §1d); ListRow toont 📌 bij `pinned || standing`. "Elke week" in het menu en `togglePinned` bestaan nog
(blok 2 haalt ze weg). Groen: check, 1607 tests (69 bestanden), build, build:next, validate:data (alleen de bekende 4 swaps-waarschuwingen).
- **Dev-app (375 px, NL en EN):** twee gepinde extra's (melk afgevinkt, postzegels) → bij openen van Boodschappen staan ze als `s|`-regels
  met 📌, het vinkje ging mee, snack "2 ‘Elke week’-regels staan nu op de vaste lijst" / EN "1 ‘Every week’ line is now on the Every week
  list"; tweede keer openen verhuist niets; "postzegels" zonder "(pm)"; `generateList` houdt de vaste regels met hun vinkje/"in huis";
  Klaar wist vinkje, "in huis" en aanpassing; uitzetten haalt de regel weg; `weekCounts.standing` telt ook uitgezette. Testgegevens daarna
  weer opgeruimd. DEVICE-TEST ongewijzigd (blok 1 is onzichtbaar behalve de pin-verhuizing; rijen 89–91 komen in blok 2/3).
- **Open voor Fable (niet zelf beslist):** (1) Spec §2 (absorbPins) en §3 (addLineToStanding) zetten het vaste aantal op
  `effectiveQty(regel)` (= qty + adjusted) én geven de nieuwe `s|`-regel de `adjusted` van de oude regel mee: het aantal telt dan dubbel
  ("4 uien" +2 → vast item 6, de regel toont 8 tot Klaar). Letterlijk zo gebouwd en getest; de voor de hand liggende oplossing is
  `adjusted` niet meenemen. (2) Een pin waarvan het ingrediënt al op de vaste lijst staat: absorbPins haalt alleen `pinned` weg en meldt
  moved 0, en `migratePinsToStanding` schrijft volgens de spec alleen bij moved > 0, dus die pin (en zijn 📌) blijft staan. Kan in blok 1
  ontstaan door "Elke week" te tikken op een `s|`-regel; verdwijnt in blok 2 met het menu-item. (3) `restoreStandingItem` zet niets terug
  als intussen hetzelfde ingrediënt/dezelfde tekst is toegevoegd (geen dubbelen, §5 punt 8). (4) Tot blok 2 roept "Heb ik al" in het
  menu op een vaste regel met ingrediënt nog `setInHouse` aan (voorraadkast); de spec legt de `!it.standing`-regel in blok 2.
  (5) normalizeStandingList: een item zonder geldig `s:`-id valt weg, bij een dubbele id wint de eerste (lezing van de §6-testregel).

- **Besluit Fable (8 nov, commit van blok 1):** geen dubbel aantal (vast aantal = effectiveQty, `adjusted` niet overnemen);
  een pin die al op de vaste lijst staat verdwijnt als extra en de lijst wordt geschreven zodra er iets veranderde (blok 2 D);
  Klaar-undo-beperking tot blok 3 aanvaard; overige lezingen akkoord. Alles in vaste-lijst.md onder "Besluiten Fable na blok 1".
## 8 nov (Opus): 6D-S — Mijn profiel en Jouw stijl
Gebouwd volgens docs/specs/badges-avatar.md "Blok 6D-S" (bouwer S-A Mijn profiel/Home/Meer/Profielen beheren, S-B Jouw stijl +
zeldzaamheid van ontgrendelingen + opruimen; integrator). Niet gecommit. Geen Dexie-versie, geen dependency. Nieuw: setting
`confetti.style` (toestel-lokaal, in `DEVICE_LOCAL_SETTINGS`), localStorage `recepten.style.tab`; `#/more/unlocks` is nu een
doorverwijzing (replace) naar `#/more/style?tab=confetti`. Groen: check, 1573 tests (68 bestanden; nieuw tests/pulldown.test.ts,
tests/celebrate.test.ts, tests/style-screen.test.ts), build, build:next, validate:data (unlocks.json 15, 0 fouten; alleen de bekende
4 swaps-waarschuwingen).
- **Mijn profiel** (`#/more/profile`, `?id=` voor een ander profiel): grote avatar (60 %, max 220 px), naam, XP-balk met leveltitel en
  reeks, vijf tegels (Jouw stijl · Badges · Deel mijn kaartje · Sync mijn voortgang · Naam & kleur). Ander profiel: alleen "Maak actief".
  `ProfileEditFields` (naam, taal, kleur, avatar-rij, Verwijder) is uit ProfilesScreen gelicht. Home: `.home-hello` is één knop naar
  Mijn profiel, plus pull-down (`src/pulldown.ts`, `usePullDown`). Meer: bovenaan één rij Mijn profiel, nieuwe rij 🎨 Jouw stijl;
  het profiel-blok, Vrijgespeeld, Thema, Timergeluid, Lettertype kookstand en Geluid bij Gekookt! zijn weg. Profielen beheren is alleen
  de lijst (rij → Mijn profiel van dat profiel).
- **Jouw stijl** (`#/more/style`): tabs Avatar · Geluiden · Confetti · Letters · Thema, tegels in het maker-raster met zeldzaamheidsstipje
  en slotje; tik op een geluid speelt het meteen, tik op een confettistijl zet `confetti.style` en speelt een voorproefje, lange druk of
  het ☑/☐-hoekje zet een stijl in/uit de mix van Verras me. Zeldzaamheid op ontgrendelingen (`src/domain/rarity.ts`, `Unlock.rarity`,
  alle 15 in data/unlocks.json expliciet), stipje in het level-up-venster. UnlocksScreen.tsx verwijderd, ongebruikte `unlocks.*`-keys weg.
- **Dev-app (375 en 360 px, licht en donker, NL en EN):** Home-avatar → Mijn profiel; tegels 56 px; Naam & kleur klapt uit met de
  avatar-knop; Meer en Profielen beheren zoals de spec; `#/more/unlocks` → Jouw stijl op Confetti; alle vijf tabs, vergrendelde tegel geeft
  "Episch · Komt vrij op level 25."; Thema Donker/Licht werkt meteen; nergens horizontaal scrollen; geen consolefouten. Pull-down alleen
  op een echte telefoon te testen. DEVICE-TEST: rij 96 en 98 aangepast, nieuwe rij 105.
- **Open voor Fable/Stijn (niet zelf beslist):** (1) de spec zegt bij `confetti.style` zowel "is die stijl actief (`isActive`)" als "de
  gekozen vaste stijl negeert de mix"; gebouwd is het tweede (een gekozen stijl blijft, ook uit de mix). (2) De knop in het level-up-venster
  heet nog "Bekijk Vrijgespeeld" / "See Unlocked" maar gaat naar Jouw stijl: nieuwe tekst nodig. (3) Badges uit: Jouw stijl toont alleen
  Thema, dus timergeluid en lettertype zijn dan niet instelbaar (botst met "alle oude instellingen … nog instelbaar"). (4) "`vt`-stijl
  stipje voor badges" niet gebouwd (onduidelijk). (5) De levelregel op Home (`LevelLine`) linkt nog naar Profielen beheren. (6) De spec
  noemt bij rij 105 "kookwekker … Lv 20"; in de data is Keukenwekker Lv 15 (Tadaa Lv 20): rij 105 volgt de data. (7) README §2b-register
  (`confetti.style`, `recepten.style.tab`, `#/more/unlocks`) nog bijwerken (docs/specs/ is niet van de integrator). (8) DEVICE-TEST 97
  stap 1 en 104 stap 3/6 noemen nog Profielen beheren → Deel mijn kaartje en "het rondje bij je profiel" in Meer: nu Mijn profiel.
  Opschoonronde: ongebruikte keys (`more.profile`, `more.switchTo`, `more.unlocks*`, `profiles.intro/use/edit`, `more.cookFont*`,
  `more.cookedSound*`), `.profile-chip(s)` in CSS, dubbele `--rarity-*` in avatar.css.

- **Besluit Fable (8 nov, commit van 6D-S):** badges uit → Jouw stijl met Geluiden (basis) en Thema; gekozen confetti wint van de mix;
  level-up-knop "Naar Jouw stijl"; levelregel op Home → Mijn profiel; fixer-fixes (pull-down alleen echt bovenaan, gekozen maar
  vergrendelde tegel blijft gekozen) akkoord; DEVICE-TEST 97/104 op de nieuwe route; register §2b bijgewerkt.
## 8 nov (Opus): 13D blok 4 — varianten als tabs: tip van de maker, eigen versie, delen
Gebouwd volgens docs/specs/varianten-tabs.md "Blok 4" (bouwer A editor + recept, B deelscherm, C i18n + In & uit + opruimen,
extra bouwer D de besluiten 1 en 2 uit "Besluiten Fable na blok 3"; integrator). Niet gecommit. Geen Dexie-versie, geen setting,
geen localStorage-sleutel, geen dependency. Groen: check, 1541 tests (65 bestanden, nieuw: tests/share-note-tip.test.ts 10 en
tests/import-preview-extras.test.ts 3), build, build:next, validate:data (alleen de bekende 4 swaps-waarschuwingen). Landing-chunk
`share-*.js` 24,9 kB gzip (ongewijzigd). Eerst naar `/next/` (spec §4).
- **Editor + recept (A):** in EditScreen onder "Serveertip" het veld "Tip van de maker" (NL/EN, eigen state `makerTipNl`/
  `makerTipEn`; `tipNl`/`tipEn` blijven de serveertip), hint en placeholder uit §1g; leeg in beide talen = geen `tip`. In de
  override-stand zet `buildOverridePatch` `tip` als hij afwijkt van het origineel (`prev.variants` blijft staan). Op het recept
  onder de stappen het kaartje `.detail-tip` "💡 Tip van {naam}" (maker van eigen/ontvangen recept, `override.by` bij een
  klassieker met tip in de patch, anders "Tip van de maker"); op een persoonlijke-versie-tab de tip van de versie (zoals besluit 6
  na blok 2). Onder het notitievak de grijze regel `recipe.notesTipHint`. Onderaan §1h: **Recept bewerken** (klassieker: de
  override-stand, nu dus ook zonder de EN-badge bereikbaar) · **Eigen versie maken** (`makeOwnVersion` → editor; dubbeltik-slot)
  · Verwijder (alleen eigen/ontvangen), met `version.hint` of zonder profiel `version.noProfile`. `onCopy`/`duplicateAsOwn` weg uit
  RecipeScreen.
- **Deelscherm (B):** leest (nooit schrijft) `getNote(id, profiel)`; met een notitie staat boven het voorbeeld de schakelrij
  "Mijn notitie meesturen als tip van de maker" (standaard uit, terug uit bij ander recept/profiel). Aan → `withNoteTip` plakt de
  notitie in de UI-taal onder een bestaande tip (lege regel ertussen) op een **kopie**: `r.tip` bij `#r=`, `p.patch.tip` bij `#p=`
  (ook de lege linksOnly-patch); dezelfde tip op een kopie van `effective` voor de leesbare tekst. `buildShareEnvelope` is
  geëxporteerd en getest (zonder schakelaar envelop als vóór blok 4; geladen recept/override onveranderd).
- **i18n, In & uit, opruimen (C):** alle keys van §1g/§1h in `src/i18n/variants.ts` (NL en EN letterlijk), ook
  `recipe.notesTipHint` (stond niet in C's keylijst maar wel in §1g); `recipe.copy`, `recipe.copyHint`, `recipe.copyNoProfile` weg
  (`recipe.copyAsText`/`recipe.copyFailed` blijven). ImportPreview: onder de telregel "met een tip van de maker" en/of "met een
  goedgekeurde versie" / "met {n} goedgekeurde versies" (alleen bekende diëten met `approved === true`), ook bij een `#p=`-patch.
- **Besluiten na blok 3 (D):** (1) CookScreen zonder `?v=` kookt de versie van de lopende kooksessie van dit recept (door
  `parseVariantParam`, dus alleen als die tab nog goedgekeurd is); zolang er niets bekend is geeft hij `undefined` aan
  `touchCooking` (de sessie houdt haar versie bij een koude start). (2) `dietChipsFor` toont geen "-optie"-chip voor een dieet dat
  al als gewone chip staat; het filter (`tagsWithVariants`) kent beide nog.
- **Integrator:** de knop Koken op de tab **Origineel** stuurt nu een expliciet lege `&v=` (= origineel), anders kookte hij na
  besluit 1 de versie van een lopende glutenvrije sessie (`parseVariantParam('')` = origineel, en de sessie wordt op origineel
  gezet). `db.notes` komt alleen via de schakelaar in een envelop (grep: alleen RecipeScreen en ShareScreen lezen `getNote`).
- **Dev-app (375 px, NL en EN, vers profiel "Test"):** klassieker Spaghettischotel: onderaan Recept bewerken · Eigen versie maken
  (44 px, geen Verwijder), hint, notitiehint. Eigen versie maken → editor `/edit/u:…` met "… (versie van Test)" / "Spaghetti bake
  (Test's version)"; tip "Proef eerst" → bewaar → kaartje "💡 Tip van Test / Proef eerst", "Versie van Spaghettischotel uit de
  oven", Verwijder erbij; op het origineel tabrij Origineel · Glutenvrij · Vegetarisch · Vegan · Lactosevrij · Test. Notitie
  "alleen voor mij" → Deel: schakelrij verschijnt; leesbare tekst eindigt met "💡 Tip van de maker: Proef eerst"; aan → token
  gedecodeerd: `r.tip = {nl: "Proef eerst

alleen voor mij"}`; opgeslagen recept nog `{nl: "Proef eerst"}`, notitie
  ongewijzigd. Link in In & uit → "met een tip van de maker" (status "Heb je al": `contentFingerprint` kijkt niet naar `tip`, zie
  open punt 2). Klassieker → Recept bewerken → EN-tip → override `{patch: {tip: {en: …}}, by: "Test"}`, kaartje "Tip van Test".
  EN: "Tip from Test", "Edit this recipe · Make my own version · Delete", hint, notitiehint, "Send my note along as the maker's
  tip …", "with a tip from the maker". Viewport terug, server gestopt; de testdata blijft in de dev-database.
- **DEVICE-TEST:** rij 88 (NL en EN) direct na rij 87, letterlijk uit §6c.
- **Open voor Fable/Stijn:** (1) **Klassieker zonder override en zonder koppelingen** reist als `#r=`: de notitie-als-tip staat
  dan op `r.tip`, maar bij de ontvanger is dat recept "Heb je al" en komt de tip niet aan. Moet de schakelaar dan een `#p=` met
  alleen `patch.tip` maken (zoals linksOnly)? Niet zelf beslist. (2) Hetzelfde bij een eigen recept dat de ontvanger al heeft:
  alleen een tip erbij geeft "Heb je al" (`contentFingerprint` = naam + regels); rij 88 stap 6 werkt alleen bij een ontvanger die
  de versie nog niet heeft. (3) `recipe.notesTipHint` staat onder élk notitievak (elk recept heeft nu "Recept bewerken"); de spec
  zegt "bij een bewerkbaar recept". (4) Mislukt `makeOwnVersion`, dan alleen `console.error` (de spec noemt geen foutsleutel).
  (5) De "met …"-regels verschijnen ook bij een `#p=`-patch; §1g zegt "van een recept". (6) `dietChipsFor` (D) laat de -optie-
  chip ook vallen als de gewone chip uit de ingrediënten is afgeleid (ook een onzekere). (7) Kookstand bij een koude start zonder
  `?v=`: Klaarzetten kan heel even het origineel tonen tot de sessies geladen zijn. (8) Geen tests voor D's twee punten (logica
  in de schermen). (9) Uit blok 3 nog open: `checkedIngs` in README §2b; `variant.onlyCheck`/`recipe.variants` opschonen.

- **Besluit Fable (8 nov, commit van blok 4):** alle keuzes akkoord (zie "Besluiten Fable na blok 4" in de spec); 13D is
  compleet. Eerlijke beperking: een eigen recept dat de ontvanger al heeft met alleen een andere tip blijft "Heb je al".
  Volgende: 6D-S "Jouw stijl" + "Mijn profiel" (Fable schrijft eerst de spec), daarna 6C.
## 30 okt (Opus): 13D blok 3 — varianten als tabs: kookstand, lijst, week en filters volgen de tab
Gebouwd volgens docs/specs/varianten-tabs.md "Blok 3" (bouwer A kookstand + CookedSheet + cooklog + badges + kookbalk, B week en
In & uit, C filters en dieetchips, extra bouwer D de punten 2, 4 en 7 uit "Besluiten Fable na blok 2"; integrator). Niet
gecommit. Geen Dexie-versie, geen setting, geen localStorage-sleutel, geen dependency. Nieuwe velden: `CookingSession.variant`
(register README §2b) en `RecipeVariant.checkedIngs` (Fable-besluit 2; staat nog níet in het register §2b, zie open punt 9).
Groen: check, 1528 tests (63 bestanden), build, build:next, validate:data (alleen de bekende 4 swaps-waarschuwingen). Eerst naar
`/next/` (spec §4). Landing-chunk `share-*.js` ±24,9 kB gzip (was 24,7).
- **Kookstand (A):** Koken vanaf een goedgekeurde dieettab (`?v=<dieet>`, één keer per bezoek gelezen zoals `?srv=`) toont
  boven "Klaarzetten" en "stap N van M" de regel "Glutenvrije versie" en gebruikt `variantView(…).lines` voor Klaarzetten
  (lijst, afvinken, voorlezen), de groene stapwoorden, "hoeveel?" en "Toon hoeveelheden"; vervangen regels zijn vergrendeld. Een
  `?v=` die niet (meer) goedgekeurd is kookt stil het origineel. Gekookt! logt `variant`. Kookbalk: `CookingSession.variant`,
  `touchCooking(recipe, page, servings, variant?)` (weggelaten = houd die van de sessie, null = origineel), `cookPath` zet
  `&v=<dieet>` (zonder variant byte-gelijk, test). Badges: een logregel met `variant` telt ook voor de tags van dat dieet
  (`DIET_TAGS_FOR`, vegan ook voor vegetarisch, als set); `recipe.tags` verandert niet; een niet-gekookte tab telt nooit (tests).
- **Week en In & uit (B):** onder de naam van een slot een kleine chip met de huidige versie (alleen als het origineel ≥ 1
  goedgekeurde dieettab of ≥ 1 persoonlijke versie heeft): "Origineel", het dieet in zijn kleur of de voornaam in de
  persoonlijke kleur. Tik → rij keuzes (`role="radiogroup"`, "Versie voor dit gerecht") met de hint "Alleen goedgekeurde
  versies; keur ze goed op het recept."; dieet → `setPlanVariant`, versie → `setPlanRecipe`, Origineel vanuit een versie →
  terug naar `variantOf`. "Goedgekeurd" wordt bepaald op de effectieve regels (met regel-overrides), net als `generateList`.
  Tik op de naam van een slot met een dieetversie → `/recipe/<id>?v=<dieet>`. De deelsleutel kent nu de variant (anders reisde
  een oude `vr`). Overnemen/Toevoegen in In & uit: een slot krijgt de ontvangen `vr` alleen als die tab hier goedgekeurd is.
- **Filters (C):** `hasTag`, `tagIdsIn` en `applyPickFilter` (PickSheet: Recepten, Kies N, Home-dobbelsteen) en `dietChipsFor`
  lezen `tagsWithVariants(r)`: een goedgekeurde glutenvrije tab telt als `glutenvrij-optie`. "Waarvoor is dit?" zet
  "(glutenvrije versie)" achter de gerechtnaam (`ListSource.diet`, `vt.version.<dieet>` in kleine letters).
- **Fable-besluiten na blok 2 (D):** (2) `RecipeVariant.checkedIngs` parallel aan `checked`: de sheet schrijft per afgevinkte
  index het `ing` van de getoonde regel; `variantView` telt een index alleen als die regel nog hetzelfde `ing` heeft, anders
  `stale`; `readVariant` leest het tolerant (alleen de aaneengesloten strings/null vooraan, afgekapt op `checked`); zonder het
  veld het oude gedrag, bevroren tokens ongewijzigd (15 nieuwe tests). (4) "+ Deze week" op een voorstel- of stale-tab zet het
  origineel (geen `variant`). (7) `variant.checkHint` en `variant.checkSwap` hebben de nieuwe tekst ("Dit ingrediënt past niet
  bij dit dieet. Controleer of vervang het zelf en vink het af." · EN idem) in NL en EN.
- **Integrator:** RecipeScreen geeft ✓ Gekookt nu `variant` mee en een ⏱-chip op het recept geeft de kooksessie de versie,
  allebei alleen op een **goedgekeurde** dieettab (zoals de kookstand en besluit 4); op andere tabs laat de ⏱-chip de variant
  weg (de sessie houdt de hare). Geen bouwer meldde een ontbrekende i18n-key.
- **Dev-app (375 px, NL en EN, profiel Testkok):** "+ Deze week" op de stippeltab Glutenvrij → slot zonder `variant` (besluit 4).
  Goedgekeurd → Koken: "GLUTENVRIJE VERSIE / KLAARZETTEN", "400 g glutenvrije pasta"; stap 1 "Spaghetti" → "(400 g glutenvrije
  pasta)", ook met Toon hoeveelheden; balkpad `…?step=1&srv=4&v=glutenvrij`; Gekookt! → logregel met `variant`,
  Glutenvrijbuiter 0/3 → 1/3, `recipe.tags` ongewijzigd; ✓ Gekookt op het recept → 2/3; ⏱-chip op de tab → sessie met variant.
  Dieetchip "glutenvrij-optie" onder de titel. "+ Deze week" → week-chip "Glutenvrij" (geel, geen zijwaartse scroll) → rij
  Origineel · Glutenvrij met hint → Boodschappenlijst maken: "400 g glutenvrije pasta", geen spaghetti; "Waarvoor is dit?" →
  "… — Spaghettischotel uit de oven (glutenvrije versie)"; Origineel kiezen → Boodschappen "Weekplan gewijzigd / Bijwerken".
  Naam tikken → recept op tab Glutenvrij. Filter glutenvrij: alleen met "ook als optie" (74 i.p.v. 73). `#w=` draagt `vr`;
  Overnemen → slot met `variant`; na intrekken hetzelfde token → slot zonder. Vegan goedgekeurd met gehakt afgevinkt
  (`checkedIngs: ['gehakt']`, nieuwe hinttekst in de sheet) → regel 7 via override naar spekblokjes → stale, Opnieuw controleren
  opent die regel uitgevinkt; override weg → weer goedgekeurd. EN: "GLUTEN-FREE VERSION / GET READY", "Cook the spaghetti (400 g
  gluten-free pasta)", "Gluten-free"-chip, "Version for this dish", "Only approved versions; …", "(gluten-free version)".
  Opgeruimd: de twee test-kookbeurten, goedkeuringen, plan, de gegenereerde lijstregels (extra's bleven), `recepten.vtab`; taal
  terug op NL, viewport terug, server gestopt. In de dev-database blijven de level-ups en de geheime badge Weegschaal die tijdens
  de test vielen.
- **DEVICE-TEST:** rij 87 (NL en EN) direct na rij 86, letterlijk uit §6; knopnamen gecontroleerd in de app.
- **Open voor Fable/Stijn:** (1) **Timermelding / timerregel in de balk** opent `/cook/<id>?step=N` zonder `&v=` (src/timers.ts
  `timerPath`, dat `@/cooking` niet mag importeren, README §4.7): de kookstand toont dan het origineel en zet de variant van de
  sessie op null. Binnen een open kookstand gaat het goed. Oplossen vraagt een besluit (terugvallen op de sessie botst met
  Koken vanaf Origineel, dat ook geen `v` stuurt). (2) Besluit 4 "toont de bestaande snack": op het recept bestaat geen snack na
  "+ Deze week" (de knop wordt "✓ Staat in je week"); `recipe.addedToWeek` bestaat maar is ongebruikt; niets toegevoegd.
  (3) Staat het gerecht al in de week en tik je "+ Deze week" op een niet-goedgekeurde tab, dan blijft het slot zoals het was
  (geen terugzetten naar het origineel). (4) Ingrediënt-badges tellen bij een gekookte variant nog de regels van het origineel
  (§3 noemt alleen tags). (5) Acceptatie 5 zegt "Glutenvrijbuiter 1/5"; sinds de badge-ladder is het 1/3. (6) Week: bijgerecht-
  slots krijgen ook de chip (§1e "`.week-slot`" letterlijk); een dieet kiezen terwijl het slot een persoonlijke versie heeft =
  eerst terug naar het origineel; de eigen dieettabs van een persoonlijke versie biedt de rij niet aan; tik op de naam van een
  versie-slot opent de versie zelf; een niet meer goedgekeurde `variant` blijft op het slot staan (chip zegt Origineel); open
  rijen blijven open binnen de sessie (zoals N en het filter). (7) In & uit koppelt `vr` aan de nieuwe slots in InboxScreen
  (plan-import.ts was van niemand); netter in `planItemsFromShare` via de derde parameter van `newPlanItem`. (8) Dieetchips:
  een vegetarisch recept met goedgekeurde vegan-tab toont "vegetarisch" én "vega-optie" (besluit 3 na blok 1); de proto-stap
  (ProtoRow `sourceLines`) zet geen "(glutenvrije versie)"; `search.ts` en `planner.isVegetarian` lezen nog `recipe.tags`
  (isVegetarian bewust). "Waarvoor is dit?" toont in het Engels de Nederlandse bronregel ("400 g glutenvrije pasta"), zoals al
  voor elke bronregel gold; elke bronregel van een dieet-slot krijgt het achtervoegsel. (9) `checkedIngs` staat niet in het
  veldenregister README §2b (README §4 punt 2); de tolerantieregel (aaneengesloten strings/null vooraan, eerste dubbele index
  beslist, vergelijking met de effectieve regel) is de invulling van bouwer D; goedkeuringen van vóór blok 3 houden het
  index-gedrag tot ze opnieuw worden goedgekeurd. (10) `variant.checkSwap` heeft geen `{from}`/`{to}` meer (VariantSheet geeft ze
  nog mee, onschadelijk); `variant.onlyCheck` en `recipe.variants` ongebruikt → opschoonronde.

- **Besluit Fable (30 okt, commit van blok 3; sessie gestopt op de 5-uurslimiet):** kookstand zonder ?v= valt terug op de
  variant van de lopende sessie (blok 4 D); geen "-optie"-chip voor een dieet dat het recept al heeft (blok 4 D); rest akkoord.
  Weekbudget ±48 %: volgende sessie nog blok 4 (±5 %) en dan stoppen tot de reset van 5 nov. Timeline bijwerken (v26).
## 30 okt (Opus): 13D blok 2 — varianten als tabs: tabrij, goedkeuren, markeringen
Gebouwd volgens docs/specs/varianten-tabs.md "Blok 2" (bouwer A tabrij + vegen + geheugen, B goedkeur-sheet + regelmarkeringen,
C RecipeScreen/CSS/i18n, extra bouwer D de domeinpunten 2, 3 en 6 uit "Besluiten Fable na blok 1"; integrator). Niet gecommit.
Geen Dexie-versie, geen setting, geen dependency; één localStorage-sleutel `recepten.vtab` (staat in het register, README §2b).
Gate groen: check, 1505 tests (63 bestanden), build, build:next, validate:data. Eerst naar `/next/` (spec §4).
- **Tabrij (A):** nieuw src/components/VariantTabs.tsx: boven "Ingrediënten" één zijwaarts scrollende rij pillen (de `.chip`-vorm,
  44 px, 8 px tussenruimte): Origineel · per dieet (stippel = voorstel/stale, vol = goedgekeurd, "✓ Glutenvrij" = van nature,
  niet kiesbaar; tik → "Dit recept is al glutenvrij.") · persoonlijke versies (voornaam, "Dino 2" bij een tweede). Alleen als er
  iets te kiezen valt (`variantTabs(…).show`). Keuze: `?v=` → onthouden per recept (src/vtab-memory.ts, max 200, try/catch) →
  Origineel; een tik of veeg zet beide. src/swipe.ts `useHorizontalSwipe` (60 px, 12 px, horizontaal > verticaal) op de nieuwe
  `section.detail-ingredients` (`touch-action: pan-y`); een veeg die op een knop begint is geen tik.
- **Goedkeur-sheet (B):** VariantSheet herbouwd met SheetPortal, Annuleer/Goedkeuren in de kop, greepbalk + omlaag vegen (patroon
  CookedSheet); eerst de vervangingen (vinkje aan), dan "controleer zelf" met `!` en een vakje "Gecontroleerd". Goedkeuren pas
  actief met profiel én elke controleer-zelf-regel afgevinkt ("Vink eerst elke ‘controleer zelf’-regel af."). Besluit (1): een
  uitgevinkte vervanging gaat als regelindex in `checked` ("laat ik zo"), dus de tab is `approved`, niet `stale`. De oude
  `swapsData`-export is weg (src/swaps.ts). LineView: `LineMark` (gekleurde balk = vervangen, oranje stip = controleer zelf, ✓
  erachter bij goedgekeurd) en `lockedIndexes` (geen "?" en geen lange druk op vervangen regels).
- **Recept (C):** statusregel per tab ("Nog niet bevestigd …" + Controleer en keur goed / "Het recept is veranderd …" + Opnieuw
  controleren / "Goedgekeurd door {name} op {date}" + Intrekken met bevestiging); de regels van `variantView` met markeringen en
  daaronder de legenda; de stappen krijgen dezelfde regels (groen "Spaghetti" → "(400 g glutenvrije pasta)"). Persoonlijke
  versie: "Versie van {name}" + Open als recept, regels/stappen/serveertip van de versie. Koken (`&v=<dieet>` of de versie-id),
  ✓ Gekookt, Deel en + Deze week volgen de tab (§1d); Kopieer als tekst en print zetten "(glutenvrije versie)" achter de naam
  (nooit in de opgeslagen naam). Weg: de knoppen "Maak … versie", de chips "Ook als:", `variantChipLabel`/`offerDiets`. Tokens
  `--diet-*` (licht + twee identieke donkerblokken) in base.css; `.vtab*`, `.vtab-status`, `.ing-item.swapped/.check-self`.
- **Domein (D):** `src/domain/diets.ts` (zonder runtime-imports) met `VariantDiet`/`VARIANT_DIETS`/`DIET_SUFFIX`/`DIET_TAGS_FOR`/
  `OPTIE_TAGS_FOR`; variants.ts exporteert ze opnieuw, share.ts en recipe-io.ts importeren diets.ts. Gedeelde chunk van de
  Safari-landing (`share-*.js`) 29,3 → 24,7 kB gzip (doel ±24). `swappedAlt` naast `swappedFrom` (alleen in `applyStoredSwap`,
  display-only) en `findStepIngredients` matcht ook die naamvormen. `tagsWithVariants`: goedgekeurd vegan geeft ook `vega-optie`.
- **i18n:** nieuw src/i18n/variants.ts (na badges in index.ts) met alle `vt.*`-keys van §1a–§1d letterlijk in NL en EN. Uit
  browse.ts: `variant.make.*`, `variant.title.*`, `variant.intro`, `variant.foot`, `variant.save`, `variant.saving`,
  `recipe.alsoAs` (nergens meer gebruikt). Geen bouwer meldde een ontbrekende key.
- **Dev-app (375 en 360 px, licht en donker, NL en EN):** Spaghettischotel: vijf tabs (Lactosevrij ook, sinds 6B), geen
  zijwaarts scrollen van de pagina; Ratatouille geen rij; Aardappel-broccoli gratin "✓ Glutenvrij"/"✓ Vegetarisch" met snack.
  Glutenvrij: statusregel, "400 g glutenvrije pasta" met balk, sheet omlaag geveegd → niets bewaard, Goedkeuren → vol + snack
  "Glutenvrij versie goedgekeurd", herladen → nog vol met `?v=glutenvrij`; override zonder `swappedFrom`. Vegan: gehakt met
  stip, kaas vervangen, Goedkeuren grijs tot afgevinkt. Vegen links/rechts wisselt tabs, ook vanaf de porties-kiezer (die blijft
  op 4). Intrekken → weer stippel. Persoonlijke versie (via `makeOwnVersion` in de console): tab "Testkok" verschijnt meteen,
  "Versie van Testkok" + Open als recept, `?v=u:…` overleeft herladen. Acceptatie 7 op die versie: regel 1 → penne → stale →
  Opnieuw controleren → vol. Besluit (1): vegan met kaas uitgevinkt → goedgekeurd, kaas en gehakt met stip en ✓. Geen
  consolefouten. Opgeruimd: testversie verwijderd, goedkeuringen ingetrokken (override weer weg), `recepten.vtab` gewist, taal
  terug op NL, viewport terug, server gestopt. In de dev-database blijven alleen `features.log`-regels 'variant' (en de
  badge-toast die daarbij hoorde).
- **DEVICE-TEST:** rij 86 (NL en EN) direct na rij 81, uit §6c. Twee afwijkingen van de letterlijke tekst: bij 1 vijf knopjes
  (met Lactosevrij, "de laatste vier"), want 6B maakte lactosevrij actief (kritische lezer: "vier tabs vanaf blok 2"); bij 2
  "geel streepje links (in het lichte thema donker goudgeel)", want §1f zet de balk in `--diet-glutenvrij-ink` (#5c4a05 licht).
- **Open voor Fable/Stijn:** (1) **Groene chipstijl** (Stijn 30 okt) tegenover §1f: de tabs hebben de pilvorm van de chips, maar
  de kleuren per dieet uit §1f (geel/lichtbruin/groen/wit/blauw) en de gekozen tab een 2 px inktrand; kleuren zijn §5 punt 2,
  dus niet aangepast. Groen gevuld of groene rand voor de gekozen tab = besluit. (2) Rij 86/§1f: balk in de inktkleur (licht
  donker goudgeel) of in de achtergrondkleur (licht geel)? (3) §1c stale "eerder afgevinkte indexen weer aan als die regel nog
  hetzelfde `ing` heeft": `checked` bewaart alleen indexen, dus de sheet gebruikt `view.checked` (indexen die het dieet nog
  breken); exact kan alleen met een modelwijziging. Na een ingevoegde of verwijderde regel kan zo'n index dus een vinkje
  zetten bij een andere "controleer zelf"-regel. Keuze voor Fable: (a) zo laten (index + "breekt het dieet nog"), of
  (b) naast elke afgevinkte index het `ing` bewaren (nieuw veld in `RecipeVariant`, register README §2b), dan exact.
  (4) Stale en besluit (1) — **gerepareerd na de review**: de sheet zette een vervanging uit als haar index in `checked`
  stond; na een ingevoegde regel boven de kaas (vegan Spaghettischotel) opende de goedgekeurde kaas-vervanging zo
  UITgevinkt en ging ze bij opnieuw goedkeuren stil verloren (tab "goedgekeurd" met echte kaas). Nu volgt de sheet §1c letterlijk: elke
  vervanging die nog past staat aan; een eerder "laat ik zo" vinkt de gebruiker opnieuw uit (test in
  tests/variant-sheet.test.ts). Keuze voor Fable: (a) zo laten, of (b) "laat ik zo" exact terugzetten, wat hetzelfde
  `ing`-veld als bij (3b) vraagt. (4b) **Escalatie (review, §5 punt 5, niet door de bouwer op te lossen):** een goedgekeurde
  tab blijft `approved` ("Goedgekeurd door …") als een "controleer zelf"- of "laat ik zo"-regel daarna in een ánder
  dieet-brekend ingrediënt verandert (vegan: gehakt → spekblokjes, kaas → mozzarella), want `approvedView` kijkt alleen of
  `unresolved ⊆ checked` (indexen). Dat botst met §5 "Eerlijk" ("valt terug op stippellijn"). Keuze voor Fable: (a) het
  `ing` naast elke `checked`-index bewaren en een index alleen laten tellen als `lines[i].ing` nog gelijk is (hetzelfde
  veld als bij 3b en 4b; lost alle drie op), of (b) bij goedkeuren een vingerafdruk van de regels bewaren en bij elke
  afwijking `stale` (strenger: ook een andere hoeveelheid paprika maakt hem stale). Beide raken de §2c-regels en het model.
  (5) `variant.checkHint`/`variant.checkSwap` zeggen
  nog "pas hem na het opslaan aan" (kopie-tijdperk); `variant.onlyCheck` en `recipe.variants` worden niet meer gebruikt (spec
  houdt ze). (6) `recordFeature('variant')` vuurt nu bij goedkeuren (was: kopie bewaren). (7) + Deze week op een niet-
  goedgekeurde tab zet `variant` op het slot (§1d letterlijk; `generateList` negeert het, besluit 5); de weekchip van blok 3 mag
  hem niet als keuze tonen. Koken zet `&v=` op elke dieettab (CookScreen leest het pas in blok 3); ✓ Gekookt geeft nog geen
  `variant` mee (CookedSheet-prop is blok 3). (8) Op een versie-tab gebruiken ook ⏱-chips/kookbalk, serveertip en Kopieer als
  tekst de versie. (9) Eigen toevoegingen: aria-label "Versie van Dino" op een versie-tab, "Versie 2" bij twee naamloze versies,
  de van-nature-snack in de component, de gekozen pil zijwaarts in beeld schuiven, een klik na ≥ 12 px zijwaarts wordt
  ingeslikt (strenger dan CookScreen). (10) `swappedAlt` = het eerste opgeloste alternatief; doet in de klassiekers alleen iets
  bij warme pastasalade (glutenvrij) en koolraapstamppot (vegan/lactosevrij: "boter of crème fraîche" beide groen). (11) Een
  goedkeuring zonder `approvedAt` (vreemde data) toont "Goedgekeurd door X op " met lege datum. (12) IngredientPicker zit niet
  in een portal: RecipeScreen negeert gebaren die in een `.sheet-backdrop` beginnen.

- **Besluit Fable (30 okt, na de lens; commit van blok 2):** tabkleuren blijven §1f (per dieet), pilvorm van de chips;
  eerlijkheid van `approved` via `checkedIngs` (blok 3 bouwer D); stale-sheet opent passende vervangingen aangevinkt; "+ Deze
  week" op een niet-goedgekeurde tab zet het origineel; hintteksten herschreven (blok 3 D); overige keuzes akkoord. Alles in
  varianten-tabs.md onder "Besluiten Fable na blok 2". Landing-chunk terug naar 24,7 kB gzip.
## 30 okt (Opus): 6D-B — badgepagina als tegels, kleur in plaats van kleurnaam
Gebouwd volgens docs/specs/badges-avatar.md "Blok 6D-B" (bouwer B-A badgepagina + sheet + badges.css, B-B punt 6 buiten de
pagina: toast, avatar-maker, gedeeld stipje; integrator). Niet gecommit. Geen Dexie-versie, geen setting, geen
localStorage-sleutel, geen dependency, geen wijziging aan `badgePageModel`/`isShown` of tests/badges-page.test.ts. Gate
groen: check, 1474 tests (61 bestanden), build, build:next, validate:data.
- **Tegels (B-A, punt 1):** de kaarten zijn weg; per groep een omlopend raster (`repeat(auto-fill, minmax(64px, 1fr))`,
  tegel 64 px, 8 px tussenruimte; 4 kolommen op 360 en 375 px). Een tegel = alleen het icoon (28 px) in een cirkel van
  56 px: ladder = ring in de kleur van het bereikte niveau (niveau 0 grijze stippelring), eenmalig verdiend = gouden rand
  (`--lvl-7`), niet verdiend = gedempt (opacity .55, grijze rand), "?"-tegel = stippelrand, icoon vol, geen knop,
  aria-label "???". Geen tekst op de tegel; de aria-label is "Huiskok, niveau 2 van 8" / "Eerste hap, verdiend" /
  "…, nog niet verdiend".
- **Sheet (punt 2):** tik op een tegel opent een `SheetPortal` met **Sluit** bovenaan: icoon 64 px met ring, naam,
  omschrijving met {n}, bij een ladder de acht stipjes + "● Niveau {k}" (of "Nog geen niveau") + "{current}/{target}" +
  balk + "Volgende: {n} ●" (op platina "✓ Platina"), bij eenmalig "✓ Verdiend" / "{current}/{target} · nog niet verdiend",
  dan seizoen, "hele huishouden" en "Geeft: {part} ● op niveau {k}". Sluiten met Sluit, omlaag vegen, tik ernaast,
  Escape; de focus gaat naar Sluit en terug naar de tegel. Geen zijwaarts vegen (`useHorizontalSwipe` bestaat nog niet),
  geen hash-state. Geheim (punt 3) ongewijzigd: telregel boven het raster, gevonden eerst, dan de "?"-tegels.
- **CSS (punt 4):** alle oude kaartstijlen uit badges.css (niets gebruikt ze nog); nieuw `.badge-tiles`/`.badge-tile`/
  `.badge-coin` en `.badge-sheet`. De ringkleuren gelden ook onder `.badge-sheet` (portal buiten `.badges`).
- **Kleur in plaats van kleurnaam (punt 6, B-B + B-A):** gedeeld stipje `.tier-dot` (10 px, `lvl-1…8`) in base.css,
  markup `<i class="tier-dot lvl-{k}" role="img" aria-label="{badges.tier.k}">`; de kleurnamen staan alleen nog als
  aria-tekst. Toast "🏆 Huiskok · ● niveau 2" / "🏆 Home cook · ● tier 2" (`badgeToastText` geeft nu markup terug);
  avatar-maker "Episch · Komt vrij met de badge Huiskok op ● niveau 5." / "Epic · Unlocks with the badge Home cook at ● tier 5.";
  ook de aria-label van een maker-tegel noemt geen kleur meer. Eigen keuze B-B: op de kobaltblauwe toast krijgt het stipje
  een dunne rand in `--on-cobalt` (anders valt blauw weg).
- **i18n:** nieuw alleen `badges.tileLabel` (NL "{name}, niveau {k} van {max}" · EN "{name}, tier {k} of {max}"). Letterlijk
  uit punt 6: `badges.toastTier`, `badges.unlocksTier`, `avatar.lockedBadgeTier`. Zonder kleurdeel (afgeleid uit punt 6,
  niet letterlijk gegeven): `badges.tierLabel` NL "Niveau {k}" · EN "Level {k}" en `badges.tierNext` NL "Volgende: {n}" ·
  EN "Next: {n}". `badges.secretHint` wordt niet meer getoond (de "?"-tegel heeft geen tekst) maar bestaat nog.
- **Acceptatie in de dev-app** (375 en 360 px, licht en donker, NL en EN): geen horizontaal scrollen; tegels en
  aria-labels zoals hierboven; sheet van een ladder op niveau 2 (Herfstpot: groene ring, "● Niveau 2", 3/5, "Volgende: 5 ●"
  blauw, seizoensregel), van Huiskok op niveau 0 ("Nog geen niveau", "Geeft: Steelpan ● op niveau 5", brons stipje) en
  van eenmalige badges; "?"-tegel opent niets; Escape/achtergrond/Sluit sluiten, focus terug op de tegel. Toast via het
  signaal gezet (NL en EN, stipje met rand zichtbaar); maker-uitlegregel in NL en EN met het bronzen stipje. Taal na
  afloop terug op NL, viewport teruggezet, server gestopt.
- **DEVICE-TEST:** rij 94 en 95 (NL en EN) op tegels en de sheet gezet (welke tegel: het icoon erbij, want de naam staat
  er niet meer op). De kleurnaam-teksten stonden in 94, 96 en 103, niet in 95 en 104 zoals de spec zegt: in 94, 96 en 103
  is elke verwachte tekst met "geel"/"blauw" vervangen door de tekst met een stipje ("● niveau 1", "op ● niveau 3",
  "Volgende: 10 ●"). In 104 staan alleen de kleuren van de zeldzaamheidskopjes (grijs/blauw/paars/goud): die kloppen nog
  en bleven; daar alleen "kaarten" → "tegels". Bij het herschrijven ook gecorrigeerd: de badgemelding staat onderaan,
  boven de menubalk (de rijen zeiden "bovenaan"), in 94, 95 en 103.
- **Open voor Fable:** (1) EN van de sheet zegt "● Level 2" / "No level yet", de rest van 6D-B zegt "tier" (toast,
  tileLabel, "at tier 5"); laten zo of "Tier {k}"? (2) "✓ Platina" noemt nog een kleur (punt 2 houdt hem, punt 6 zegt
  nergens een kleurnaam). (3) Plek van het stipje: sheet "Geeft: Steelpan ● op niveau 5" (B-A, naar het voorbeeld
  "Geeft: Steelpan ●"), maker "op ● niveau 3" (B-B, naar "vóór het woord niveau"): dezelfde zinsbouw met het stipje op
  twee plekken. (4) "Icoon groot (64 px)" gelezen als een cirkel van 64 px met een emoji van 32 px. (5) De split-helper
  staat twee keer (app.tsx en AvatarSheet.tsx; geen gedeelde module in de bestandsverdeling). (6) Rand om het stipje op de
  toast (eigen keuze B-B).

- **Besluit Fable (30 okt, commit van 6D-B):** "✓ Hoogste niveau"/"✓ Top tier" i.p.v. Platina; EN overal "tier" voor badgeniveaus;
  stipje overal direct vóór niveau/tier ("Geeft: Steelpan op ● niveau 5"); toast-randje blijft; rij 104 mag kleurnamen van
  zeldzaamheid noemen. Weekbudget na dit blok: 41 % (afspraak tot ±55 %): 13D blok 2 en waarschijnlijk blok 3 passen nog.
## 30 okt (Opus): 6D-R — zeldzaamheid van avatar-onderdelen (gewoon · zeldzaam · episch · legendarisch)
Gebouwd volgens docs/specs/badges-avatar.md "Blok 6D-R" (bouwer R-A domein/data/validator/contactblad/tests, R-B maker en
teksten, integrator). Niet gecommit. Geen Dexie-versie, geen setting, geen localStorage-sleutel, geen dependency; vier
nieuwe i18n-keys `avatar.rarity.common/rare/epic/legendary` (NL "Gewoon/Zeldzaam/Episch/Legendarisch", EN "Common/Rare/
Epic/Legendary", letterlijk uit R-B.5). Gate groen: check, 1474 tests (61 bestanden), build, build:next, validate:data
(avatar-parts.json 126 onderdelen, 0 fouten, 0 waarschuwingen). Let op: de werkmap bevat ook een losse, niet-gecommitte
wijziging van een andere sessie in src/domain/xp.ts en tests/xp.test.ts (`XP_RULES_VERSION` 3, `earlyBoostLevels`; niet
van dit blok, niet aangeraakt; die test stond tijdens de integratie even rood). HEAD plus alleen de acht 6D-R-bestanden
in een losse kopie: check groen, 1471 tests (61 bestanden) groen.
- **Domein (R-A, alleen toegevoegd):** `Rarity`, `RARITIES` (gewoon → legendarisch), `AvatarPart.rarity`, en de pure regel
  `rarityFor(unlock, badge?)`: level ≤ 20 gewoon · 21–50 zeldzaam · 51–80 episch · 81–100 legendarisch; badge tier ≤ 2 of
  eenmalig zichtbaar zeldzaam · tier 3–5 episch · ≥ 6 legendarisch; geheime badge minstens episch.
  `normalizeAvatarParts`: een geldige `rarity` uit de data wint, ontbreekt hij (of is hij onbekend) dan de regel; het
  onderdeel blijft bruikbaar. `renderAvatarSvg`, `isSafePartSvg` en de rest ongewijzigd.
- **Data:** alleen `"rarity"` op alle 126 onderdelen (script-controle: verder byte-gelijk). Eerst de regel, dan de
  besluiten van Fable letterlijk (7 legendarisch, 12 episch) en "gewone kleding, haar, simpel attribuut = gewoon".
  29 onderdelen wijken af van de regel (lijst op het contactblad).
- **Validator:** `rarity` is een toegestane sleutel; een ongeldige waarde is een fout, een afwijking van de regel nooit
  een waarschuwing; ontbreken mag (valt terug op de regel). `AVATAR_RARITIES` spiegelt `RARITIES`.
- **Contactblad:** `node --experimental-strip-types tools/avatar-sheet.ts` → scratch/avatar-sheet.html: per onderdeel een
  gekleurd hoekje + de naam (met "(regel: …)" als Fable anders zette), bovenaan de sectie "Zeldzaamheid" met de tabel,
  de badge-onderdelen per zeldzaamheid en de 29 afwijkingen; de tabel ook in de console. Opnieuw gemaakt op 30 okt:

  | Zeldzaamheid | Aantal | Aandeel (richtlijn) | Via level | Via badge | Vóór level |
  |---|---|---|---|---|---|
  | Gewoon | 70 | 56 % (±50 %) | 70 | 0 | t/m level 20: 55 van 70 |
  | Zeldzaam | 25 | 20 % (±30 %) | 16 | 9 | t/m level 50: 16 van 16 |
  | Episch | 24 | 19 % (±15 %) | 12 | 12 | t/m level 80: 12 van 12 |
  | Legendarisch | 7 | 6 % (±5 %) | 6 | 1 | – |
  | Totaal | 126 | | 104 | 22 | |

  Badge-onderdelen: zeldzaam 9 (o.a. hat-santa, prop-baguette, pin-medal-gold), episch 12 (o.a. eyes-sleepy, hat-pan,
  pin-heart, pin-globe), legendarisch 1 (hair-flame, op-dreef @4).
- **Tests:** geldige rarity op elk onderdeel en expliciet in de data; `rarityFor` op 20/21, 50/51, 80/81, tier 1/2/3/5/6/8
  en hidden; expliciet wint, ontbrekend/onbekend → regel; Fable's lijsten letterlijk; balans ≥ 75 % (commons ≤ 20,
  rares ≤ 50); legendarisch ≥ 3 en ≤ 10 %; tekenbudget per zeldzaamheid (gewoon/zeldzaam 14 el · 1,5 kB, episch 20 · 2 kB,
  legendarisch 26 · 2,5 kB; vervangt de vaste 14/1,5 kB-test); validator-test.
- **Maker (R-B):** tokens `--rarity-common` (= `--muted`), `--rarity-rare` #2b6fd6/#6f9fe8, `--rarity-epic` #7a5aa8/#ab93d8,
  `--rarity-legendary` #c9a227/#e4c45a (systeem- en geforceerd donker). Een onderdelentab: "geen" in een eigen raster,
  dan per zeldzaamheid een groepje met een 13 px-kopje in die kleur ("Zeldzaam · 6", `role="group"`) boven een eigen
  raster; binnen een groepje op level, dan id; lege groepjes weg; Huid en Haarkleur zonder groepjes. 8 px-stipje
  linksboven op niet-gewone tegels, ook vergrendeld. Title/aria-label beginnen met de zeldzaamheid ("Zeldzaam ·
  Pannenkoekhoed. Komt vrij op level 28."); de uitlegregel ook ("Zeldzaam · Komt vrij op level 28.").
- **Dev-app (integrator; 375 en 360 px, licht en donker, NL en EN):** Hoofddeksel: geen → Gewoon · 5 → Zeldzaam · 6 →
  Episch · 6 → Legendarisch · 2, stipjes alleen buiten Gewoon; kleuren gemeten precies de spec-waarden (licht #2b6fd6/
  #7a5aa8/#c9a227, donker #6f9fe8/#ab93d8/#e4c45a); stipje 8 × 8 px linksboven, kopje 13 px; Accessoire: geen, dan
  Houten lepel als eerste onder Gewoon (DEVICE-TEST 104 stap 3 klopt nog); geheim speldje zonder naam ("Episch · Komt
  vrij met een geheime badge."); EN "Common · 5 / Rare · 6 / Epic · 6 / Legendary · 2", "Rare · Unlocks at level 28.";
  pagina nooit horizontaal scrollbaar (scrollWidth = 360/375); geen consolefouten. Daarna terug op NL, Annuleer, viewport
  terug en server gestopt. DEVICE-TEST rij 104 aangevuld (stap 6, NL en EN).
- **Open voor Fable (niets zelf besloten):** (1) Welke onderdelen "gewoon" zijn: R-A las de gewoon-regel als élk
  level-onderdeel van haar, kleding en attribuut dat Fable niet episch/legendarisch noemde (15 stuks: hair-braid,
  hair-ponytail, hair-afro, body-dress, body-raincoat, body-tee-avocado, body-orange-shirt, body-christmas-jumper,
  prop-frying-pan, prop-ice-cream, prop-cupcake, prop-herbs, prop-chopsticks, prop-egg-timer, prop-leek). Twijfelgevallen
  (regel gaf episch of zeldzaam): body-christmas-jumper (Lv 57), body-orange-shirt (52), prop-egg-timer (53), prop-leek
  (59), body-tee-avocado (48). Niet toegepast op badge-onderdelen (prop-baguette/-carrot-ear/-aubergine blijven
  zeldzaam) en niet op andere lagen (facial-sideburns, facial-milk, hat-hairnet blijven zeldzaam). (2) Verdeling t.o.v. de
  richtlijn: zeldzaam laag (20 %), episch hoog (19 %), vooral door (1) en de badge-onderdelen met tier ≥ 3; niets
  bijgesteld. (3) "Vóór level N" is geteld als t/m N (zelfde grens als de regel en de 75 %-test). (4) Badge-onderdelen
  hebben geen level: R-B zet ze ná de level-onderdelen van hun groepje, op id. (5) De uitlegregel staat onder het raster
  van het groepje van het getikte onderdeel (niet één keer onderaan het paneel). (6) Ook gewone tegels beginnen hun
  title/aria-label met "Gewoon · " (spec letterlijk; alleen het stipje vervalt); de vergrendelde geheime tegel heeft nu
  title "Episch" (had geen title). (7) Binnen Gezicht staat Ovaal nu vóór Rond (beide Lv 3, dan op id). (8) Het contactblad
  geeft meer dan de spec vraagt ("(regel: …)" per onderdeel, de lijst van 29 afwijkingen, de tabel in de console).
- **Stijns bericht (30 okt) "de avatar naar beneden slepen mixen met profiel":** staat al als 6D-S punt 4 (Mijn profiel =
  de pull-down); niets voor gebouwd in dit blok.
- **Volgende:** Fable-blik op de verdeling (contactblad), dan commit; daarna 13D blok 2.

- **Besluit Fable (30 okt, commit van 6D-R):** bouwerskeuzes akkoord (zie "Na de lens" in de spec); verdeling 56/20/19/6 %
  bijsturen in ronde 3. Tegelijk door Fable: het 🎲-icoon is overal een eigen schud-icoon (`ShuffleIcon`, zes plekken),
  DEVICE-TEST rij 92 zegt 315 XP, XpBar-commentaar op de nieuwe curve. Weekbudget na dit blok: 39 % (afspraak: tot ±55 %).
## 30 okt (Opus): 13D blok 1 — varianten als tabs: model, domein, repo en deelformaat (onzichtbaar)
Gebouwd volgens docs/specs/varianten-tabs.md "Blok 1" (bouwer A domein, B deelformaat en normalisatie, C repo,
integrator). Niet gecommit. Onzichtbaar voor Stijn (§4), dus geen DEVICE-TEST-rij: geen UI-bestand geraakt
(VariantSheet.tsx houdt zijn eigen `swapsData`), geen i18n-key, geen Dexie-versie, geen setting of localStorage-sleutel,
geen dependency; `v` blijft 2, geen nieuwe fragmentsleutel. 13F is vervallen: geen id-migratie, `variantOf`/`origin.basedOn`
zoals de code nu is. Gate groen: check, 1462 tests (61 bestanden), build, build:next, validate:data (0 fouten).
- **Domein (A):** types `StoredSwap`, `RecipeVariant`, `RecipeVariants`, `VariantStatus`, `VariantView`; `variantView`
  (natural → approved/stale → proposed; stale vult ook `plan`), `applyStoredSwap` (+ `swappedFrom`, alleen weergave),
  `storedSwapsFrom`, `variantTabs`, `tagsWithVariants` + `OPTIE_TAG_FOR`, `versionName`, `versionAuthor`,
  `parseVariantParam`, `activeVariantDiets` (vier tabs); `OPTIE_TAGS_FOR`/`DIET_TAGS_FOR` nu geëxporteerd. Velden
  `Recipe.variants`, `Recipe.tip`, `CookLogEntry.variant`, `PlanItem.variant`; `newPlanItem(…, variant)`. `planHash`
  zet `#<diet>` achter een paar en is zonder variant byte-gelijk (vaste testwaarde `'2:d27734a2'`). Stapingrediënten:
  een vervangen regel matcht ook de namen van het oude product (`viaSwap`); "hoeveel?" zegt dan "400 g glutenvrije pasta".
- **Deelformaat (B):** `normalizeRecipe` leest `tip` (`readOptionalText`) en `variants` (`readVariants`/`readVariant`/
  `readQty`; onbekende dieet-keys blijven staan); `readPatchPayload` normaliseert `patch.variants`/`patch.tip`; `#w=`
  draagt `vr` (alleen een VARIANT_DIETS-waarde wordt gelezen); `RECIPE_PATCH_KEYS` + `variants`, `tip`; de leesbare tekst
  krijgt "💡 Tip van de maker: …" / "💡 Maker's tip: …" na de serveertip. Drie nieuwe bevroren tokens (R, P en W, beide
  engines, eenmalig gemaakt op 30 okt); de oude tokens zijn ongewijzigd (git diff: alleen toevoegingen); `recipeFingerprint`
  en `contentFingerprint` ongewijzigd.
- **Repo (C):** nieuw `src/swaps.ts`; `approveVariant`, `revokeVariant`, `setTip`, `makeOwnVersion`, `setPlanVariant`,
  `setPlanRecipe`; `addToPlan(…, variant)`, `logCooked` met `variant`, `savePlan` gooit een onbekende `variant` weg;
  `generateList` geeft per slot de regels van een goedgekeurde versie (bron krijgt `ListSource.diet`); `aggregate`
  krijgt `lines(recipeId, item)`.
- **Dev-app (375 px, NL en EN):** via de modules van de draaiende app op de klassieker Spaghettischotel uit de oven:
  alle vier de dieettabs "proposed"; glutenvrij → regel 1 "400 g glutenvrije pasta" (`swappedFrom` spaghetti); vegan →
  kaas vervangen ("125 g geraspte vegan kaas"), gehakt "controleer zelf"; `approveVariant` → override-patch met
  `variants.glutenvrij`, status approved, géén `swappedFrom` in de opgeslagen rij (§7.6); slot met `variant: 'glutenvrij'`
  → lijst "400 g glutenvrije pasta" met `diet`, geen spaghetti; terug naar Origineel → `planHash` anders en lijst
  verouderd (§7.11); een slot met een niet-goedgekeurde vegan-versie → originele regels zonder `diet`; eigen versie
  "… (versie van Testkok)" / "… (Testkok's version)" met `variantOf` en `origin.basedOn`, zonder variants/tip;
  goedkeuring + tip op die versie, "penne" op regel 1 → stale; intrekken en tip wissen → keys weg; intrekken op de
  klassieker → override weg; `logCooked` bewaart `glutenvrij` en laat 'bogus' weg; onbekend id → `not-found`. Daarna is
  de dev-database teruggezet. Receptpagina (nog de oude blok-F-knoppen, zoals bedoeld), Week, Boodschappen, Recepten
  en Home: geen fouten, nergens horizontaal scrollen.
- **Open (voor Fable/Stijn; niet zelf beslist):** (1) Tegenspraak in de spec over `tip` als platte string: §2e zegt
  "als description/servingTip" (`readOptionalText` → `{nl: …}`), §6 zegt "key weg". Gebouwd volgens §2e; de test legt
  `{nl}` vast. Anders krijgt `tip` een eigen lezer (recipe-io én `readPatch` in share.ts). (2) "hoeveel?" via `viaSwap`
  zegt niets als de staptekst zelf een hoeveelheid noemt (`qtyInText`) of de vervangen regel geen hoeveelheid heeft:
  de tik zegt dan niet wat het product werd. (3) `tagsWithVariants` voegt per goedgekeurd dieet één tag toe
  (`OPTIE_TAG_FOR`): een goedgekeurde vegan-tab geeft `vegan-optie`, niet ook `vega-optie`, dus "vegetarisch (ook als
  optie)" vindt dat recept niet; hij krijgt geen regels mee en telt dus ook een stale goedkeuring mee. Beslissen vóór
  blok 3 (filters). (4) Keuzes van bouwer C: `setPlanRecipe` haalt `variant` van het slot weg (de tab hoorde bij het
  vorige recept); `generateList` geeft een slot met een niet (meer) goedgekeurde versie zónder `variant` aan
  `aggregate`, zodat originele regels nooit "(glutenvrije versie)" heten; `addToPlan` geeft een bestaand slot
  ongewijzigd terug (blok 2/3 roept dan `setPlanVariant`); `revokeVariant`/`setTip` gooien ook `not-found`;
  `approveVariant`/`revokeVariant`/`setTip` vouwen bij een eigen recept eerst losse `lineOverrides` in de regels.
  (5) `storedSwapsFrom(plan, off)`: `off` bevat regelindexen, net als `checked`. (6) Kleine leeskeuzes van bouwer B: een
  aanwezig maar kapot optioneel swapveld (`name`, `grams`) laat de hele swap vallen; een `variants`-object dat na het
  opschonen leeg is blijft `{}`. (7) De gedeelde chunk die ook de Safari-landingspagina laadt groeit van 23,6 naar
  28,7 kB gzip: recipe-io.ts en share.ts importeren `VARIANT_DIETS` uit variants.ts, dus die hele module zit nu in die
  chunk. Op te lossen door de constante later in een klein eigen bestand te zetten (geen spec-besluit, niet gedaan).
- **Volgende:** 6D-R (zeldzaamheid avatar-onderdelen, Stijn 30 okt), daarna 13D blok 2 (tabrij en goedkeuren, eerst `/next/`).

- **Besluit Fable (30 okt, na de lens; commit van blok 1):** uitgevinkte vervanging = "laat ik zo" → in `checked` (blok 2
  sheet); `swappedAlt` zodat het alternatief op de tab ook groen wordt; vegan-goedkeuring geeft ook `vega-optie`; platte
  `tip`-string = `{nl}`; bouwer C-keuzes akkoord; `src/domain/diets.ts` tegen de groei van de landing-chunk (23,6 → 28,7 kB).
  Alles in varianten-tabs.md onder "Besluiten Fable na blok 1"; blok 2 krijgt een extra bouwer D voor (2), (3) en (6).
## 30 okt (Opus): 6D-UI — tabs voor badges en avatar-maker, avatar ronde 2
Gebouwd volgens docs/specs/badges-avatar.md "Blok 6D-UI" (bouwers UI-A badgepagina, UI-B maker, UI-C avatar ronde 2,
integrator). Niet gecommit. Geen Dexie-versie, geen setting, geen dependency; één localStorage-sleutel wisselt
(`recepten.badges.groups` → `recepten.badges.tab`). Gate groen: check, 1402 tests (61 bestanden), build, build:next,
validate:data (126 avatar-onderdelen, 0 fouten). **Vóór main: Fable-blik op het contactblad** (spec UI-C.6, zoals 13F/13D).
- **Badgepagina (UI-A):** de acht inklapbare groepen zijn een horizontaal scrollende tabstrook (48 px, scroll-snap,
  `role="tablist"`, pijltjes/Home/End met roving tabindex): icoon + naam + "2/31" in een pil, Geheim "{n} gevonden"
  (nooit een totaal). Eén groep tegelijk; een lege groep toont `badges.groupEmpty`. De laatste tab staat in
  `recepten.badges.tab`; de oude sleutel wordt bij het laden één keer verwijderd. `?group=<id>` opent een groep; de
  badge-toast in app.tsx linkt nu met `?tab=…&group=…` (integrator). `badgePageModel` ongewijzigd.
- **Avatar-maker (UI-B):** voorbeeld 160 px vast bovenaan; kleurhint en 🎲 bovenaan de scrollende body; daaronder een
  sticky tabstrook met de dertien lagen (bestaande `avatar.layer.*`-namen, onderrand in de profielkleur, cobalt stipje
  + `avatar.tabNew` als een laag nieuwe vrije onderdelen heeft); per tab een omlopend raster van 64 px-tegels, de
  slot-uitleg onder het raster. Opent altijd op Gezicht; bij een tabwissel springt het paneel naar boven.
- **Avatar ronde 2 (UI-C):** alle 66 onderdelen opnieuw getekend op de nieuwe geometrie (hoofd (50,42) r 30, attribuut
  op (84,80)), de acht referenties letterlijk, 60 nieuwe (126 totaal; per laag ≥ het doel van UI-C.4), ids en
  ontgrendelingen van ronde 1 ongewijzigd. Maten: Home 72 · Meer 64 · Profielen 56 · Huishouden/In & uit 48 · chips
  36 px (overrides in avatar.css). Contactblad: `node --experimental-strip-types tools/avatar-sheet.ts` →
  scratch/avatar-sheet.html (+ screenshots per laag scratch/avatar-sheet-<laag>.png, gitignored). Nieuwe tests in
  tests/avatar.test.ts; tests/validate-badges.test.ts telt nu "≥ 120, de 22 badge-onderdelen, elk level van ronde 1"
  (integrator).
- **Dev-app (375 en 360 px, licht en donker, NL en EN):** pagina nooit horizontaal scrollbaar (scrollWidth = breedte),
  strook wel (±1500 px); Geheim gekozen → na herladen weer Geheim; `?tab=all&group=foto` opent Samen + Fotografie;
  pijl rechts verplaatst tab en focus; onderrand cobalt in licht en donker. Maker: strook 48 px, tabs 44 px, raster
  4 × 76 px op 360 px, tegels 64 px, strook plakt tegen de bovenkant van de body, tabwissel zet het paneel bovenaan;
  NL- en EN-tabnamen. Avatar-maten gemeten: Home 72, Meer 64, Profielen 56, Huishouden 48.
- **Na de review (fixer):** drie tekeningen opnieuw volgens UI-C.1. `hat-hairnet`: het elastiek liep door de ogen
  (y ≈ 38,6 bij x 39/61); nu volgen net en elastiek de haarlijn (y 29 in het midden, 36 aan de zijkant). `prop-camera`:
  was 19 hoog en zweefde naast de schouder; nu een grotere camera op een handgreep in de hand (getBBox x 67–92,
  y 49–82, dus 33 hoog en door (84, 80)). `facial-beard`: liep tot y 82 over het speldje; volgt nu de kaaklijn tot y 72,5
  (snor erin ongewijzigd). Gemeten in Chrome (canvas-probe met clip r 46): ogen onder het haarnetje 0 % bedekt (was
  11–46 %), speldjes onder de baard ≤ 5 % (was tot 31 %, gouden medaille), camera 6 % geknipt (andere attributen 0–7 %).
  De baard zit daarmee op y 42–72,5, net als stoppels (50–72) en sikje (61–74); "gezichtshaar y 50–64" uit UI-C.1
  haalt een volle baard op een kin op y 72 niet.
- **Open voor Fable / de hoofdsessie (niets zelf besloten):** (1) README §2b-register: `recepten.badges.groups` →
  `recepten.badges.tab` — de spec geeft dat aan de integrator, maar deze run mocht docs/specs/ alleen de Gebouwd-regel
  geven. (2) De pil op Geheim gebruikt nieuwe key `badges.groupFound`: NL "{n} gevonden" uit de spec, EN "{n} found"
  niet in de spec (eigen vertaling van UI-A); ook de keynaam staat niet in de spec. Opties: (a) EN "{n} found" en de
  keynaam bevestigen, (b) Fable/Stijn geeft een andere EN-tekst (alleen die regel verandert). (3) `--accent` bestaat
  niet in base.css: de onderrand is `var(--accent, var(--cobalt))`. (4) Geen enkel nieuw onderdeel komt van een badge:
  UI-C.4 wil ze ook over bestaande badge-ids (met laddertier) spreiden, maar dat vraagt `unlock.part` in
  data/badges.json (niet toegewezen) en de koppeling is een keuze; UI-C stelde 16 paren voor (o.a. halloween →
  hat-pumpkin, uienhuiler → eyes-onion-tears, stamppotstamper → prop-leek), zonder tier. Een badge heeft maar één
  `unlock.part` (validator), dus alleen badges zonder onderdeel komen in aanmerking. Opties: (a) Fable kiest de paren
  (met tier bij een ladder) en wijst data/badges.json toe aan een vervolgronde, (b) de badge-spreiding van UI-C.4
  vervalt voor deze ronde (alles via een level). (5) De letterlijke referentie prop-wooden-spoon valt grotendeels
  buiten de clip (r 46): 63 % van de lepel valt weg, van de schep blijft een smal randje (ook prop-leek 28 %,
  prop-baguette 16 %); avatar.ts en de referentie mogen niet veranderen, en UI-C.1 "mag over de rand uitsteken" botst
  met de clip. DEVICE-TEST 104 stap 3 hangt hiervan af. Opties: (a) Fable verschuift de referentielepel (en prei en
  stokbrood) binnen de clip, (b) Fable staat een wijziging in avatar.ts toe zodat de attribuutlaag ruimer geknipt
  wordt. (6) Interpretatie UI-C: "hair-cap" = svg van hair-short, "body-shirt" = svg van body-tee (samen met de andere
  drie precies `defaultAvatar()`). (7) Doelen per laag tellen op tot 120 (66 + 54), terwijl er "≥ 60 nieuwe" staat:
  het werden er 60 (126). (8) De teken-regels (elementen, attributen, ≤ 1,5 kB, ≤ 14 elementen) staan in de tests,
  niet in `validateAvatarParts`. (9) Het besluitblok noemt de tabs "Gezichtshaar"/"Attribuut", UI-B zegt "de bestaande
  namen": het blijft "Baard & snor"/"Accessoire" (DEVICE-TEST 104 zegt dus Accessoire). (10) body-tee (#4a5d78) is
  precies profielkleur "slate": daar valt het shirt weg op de omlijning na. Opties bij (6)/(10): (a) zo laten, Fable
  kiest eventueel een andere shirtkleur in de referentie, (b) `hair-cap` en `body-shirt` worden eigen nieuwe ids met
  de referentie-svg, en hair-short/body-tee houden hun eigen kleur (body-tee was #2b6fd6). (11) De oude 6D-3-maten in
  settings.css en edit.css staan er nog (overschreven door avatar.css), plus
  `.home-hello + .home-level { margin-left: 84px }` in avatar.css. (12) Bij sluiten worden alle vrije onderdelen
  "gezien", ook van tabs die je niet opende (gedrag van 6D-3). §1b.5 zegt "alle nu zichtbare vrije ids"; met tabs is
  maar één paneel zichtbaar, dus het tabstipje (UI-B.2) verdwijnt na één keer openen, ook op een tab die je oversloeg.
  Opties: (a) alleen de vrije ids van de tabs die je deze keer opende worden gezien, (b) zo laten: alles bij sluiten.
  (13) data/avatar-parts.json groeide van 19,7 naar 72,4 kB (14,4 kB gzip), alleen in de main-chunk. DEVICE-TEST: rij
  94/95/96 aangepast (tabs), rij 104 nieuw (NL en EN); tools/README.md kreeg een regel voor avatar-sheet.ts.

- **Besluit Fable (30 okt, na contactblad en lens):** tekeningen akkoord. Referenties aangepast in de spec: eyes-dots met
  oogwit, body-shirt crème (#f1e9dc; #4a5d78 was de profielkleur leisteen), prop-wooden-spoon binnen de clip; regel: geen
  attribuut meer dan 15 % buiten de clip r 46 (prei en stokbrood ook naar binnen), hair-bun 3 lager. Bij sluiten alleen de
  geopende tabs als gezien. Badge-koppelingen van nieuwe onderdelen → volgende avatar-ronde (met `unlock.part` in
  data/badges.json). `badges.groupFound` EN akkoord; bestaande tabnamen blijven. Register §2b bijgewerkt. Fixer doet de
  data- en AvatarSheet-wijzigingen; daarna gate, contactblad opnieuw en commit.
## 30 okt (Opus): 6D-4b — Sync mijn voortgang (#x=) en kookkalender
Gebouwd volgens docs/specs/xp-levels.md "Blok 6D-4" (= 6D-4b in README §1; bouwer A contract, bouwer B ontvangst,
bouwer C UI, integrator). Niet gecommit. Geen Dexie-versie, geen nieuwe dependency; wel een **nieuwe fragmentsleutel
`x`** (invariant 4: bestaande tokens ongewijzigd, `v` blijft 2). Gate groen: check, 1395 tests (61 bestanden), build,
build:next, validate:data. **Vóór main: korte Fable-blik op src/domain/share.ts en src/domain/token.ts** (§4 stap 4,
README §1); daarna de 6D-UI-ronde (tabs voor badges en avatar-maker, avatar ronde 2).
- **Contract:** `TokenKey` 'x' in token.ts (`TOKEN_KEYS`, `TOKEN_RE` `[rpwbfx]`) en op de vier andere plekken (router.ts,
  boot.ts `(r|p|w|b|f|x)`, landing.ts, pwa.ts `urlForChrome`). share.ts: `ProgressCard`, `buildProgressEnvelope`,
  `readProgressPayload` (tolerant volgens §2h: level 1…100, xp/streak ≥ 0, rv ≥ 1, badges `id`/`id@k` max 400,
  cookDays geldig/oplopend/laatste 90, `r` max 5), `parseEnvelope` → `kind 'progress'` (een `x` zonder object =
  invalid-token), `buildProgressShareMessage` (NL/EN letterlijk, URL alleen op de laatste regel), `planMessages`-tak,
  `combineEnvelopes`/`envelopeItemCount` laten `x` vallen. src/domain/progress.ts: `progressCardFor`,
  `normalizeSnapshots`, `calendarMonth` (lokaal wint). Bevroren `FROZEN_TOKEN_X`/`_FFLATE`/`FROZEN_ENVELOPE_X`
  (exact de §2h-envelop, eenmalig gemaakt op 30 okt met beide engines); de "unknown kind"-tests gebruiken nu `'z'`;
  een nieuwe pin: de oude sleutelset `[rpwbf]` ziet `#x=` helemaal niet. tests/progress.test.ts nieuw; tests/pwa.test.ts
  neemt `x` mee in "keeps every token kind" (integrator).
- **Ontvangst:** In & uit en de plakbox op Huishouden tonen een kaart "Voortgang van <naam>" met de drie uitkomsten
  (lid → "Werk … bij"; profiel hier → "… is een profiel op deze telefoon"; onbekend → "Voeg … toe" / "Bewaar als
  vriend"); opslaan schrijft `progress.snapshots` (repo.ts `getProgressSnapshots`/`putProgressSnapshot`/
  `removeProgressSnapshot`) en logt één 'in'-rij (kind 'progress'). Huishouden: levelregel per lid (lokaal live, anders
  uit de snapshot met "· bijgewerkt …") en een kaart Vrienden met Verwijder. Landingspagina: "Voortgang van <naam>",
  "Level N · titel" (titels lazy, eigen chunk `levels`; de bundel schrijft niets) en de kaartjes-overdracht.
- **UI:** "Sync mijn voortgang" op de actieve profielkaart en onder Huishouden → Mijn kaartje (paneel met Deel / Kopieer
  link, één tekstveld; na 'shared' één 'out'-rij "Mijn voortgang"). Kookkalender `#/more/calendar` (rij "📅 Kookkalender"
  in Meer, altijd zichtbaar): maandrooster ma–zo, max 3 stipjes, vandaag omrand, dagenlijst, legenda, eerlijke regel.
- **Dev-app (375 px, NL en EN; 360 px zonder horizontaal scrollen):** eigen link geplakt in In & uit → "is een profiel op
  deze telefoon", niets opgeslagen; het bevroren `#x=` als link geopend → In & uit, "Bewaar als vriend" → snapshot
  `friend: true`, stipjes op 19/20/22 okt, Vrienden-kaart; een kaart van lid Anna in de plakbox → "Werk Anna bij" →
  "Anna is bijgewerkt." en de levelregel met "bijgewerkt 30 okt"; Deel (navigator.share nagebootst) → precies `{text}`,
  'out'-rij; landingspagina in NL en EN (los gemount in de dev-pagina, geen iOS-UA-emulatie beschikbaar; localStorage
  ongemoeid). Testdata in de dev-database van het browserpaneel (Testkok, Anna, Bram) is van de bouwers; de
  vriend-snapshot van de test is weer verwijderd.
- **Niet gedaan, voor de hoofdsessie/Stijn:** CLAUDE.md is niet aangeraakt (een workflow-agent past geen projectinstructies
  aan). Nodig volgens README §2c: invariant 7 "hash token (`#r=`/`#p=`/`#w=`/`#b=`/`#f=`/`#x=`)" en de regel "share tokens
  are `#r=`, `#p=`, `#w=`, `#b=`, `#f=` (member card, block F), `#x=` (shared progress, 6D-4b)". ADR-0004 heeft de regel
  voor `x` (gedateerd 30 okt, de echte datum; de spec noemde 22 okt).
- **Keuzes die de spec open liet (voor Fable):** badges op de kaart: niveau 1 als kaal `id` (ook bij een ladder, zoals
  in de bevroren envelop), `id@k` vanaf 2; titel in `planMessages` via lazy `import('./levels.ts')`; `calendarMonth`
  met maand 1–12, één `CalendarDay` per dag, lokaal wint per persoon én per dag; kookbeurten na vandaag tellen niet;
  snapshots zonder geldige `receivedAt` vallen weg. "{n} kookdagen in de laatste 30 dagen" telt de 30 dagen tot en met
  de deeldatum (`at`); "gedeeld op" komt uit `at` via `Collected.progressAt`/`FoundCards.progressAt`. Na "Bewaar als
  vriend" staat "Bewaard", na "Voeg toe" de bestaande "… is toegevoegd aan je huishouden." Badges uit: geen
  Sync-knop/paneel, geen regel 2 op de ontvangen kaart, geen levelregels; de kalender blijft (in de legenda staat
  "· bijgewerkt …" dan wél, op Huishouden niet: kleine ongelijkheid). Een lid verwijderen wist ook zijn snapshot;
  vrienden op naam gesorteerd, verwijderen zonder bevestiging; een vriend die lid werd staat niet dubbel. Een geplakte
  `#x=` telt als kaartje in `memberNames` (in de editor biedt de plakbox dan "Voeg toe aan je huishouden"). Kalender:
  één stip per persoon per dag, alleen te benoemen mensen krijgen stipjes, maandkop met jaartal, inline stijlen (dit
  blok had geen stylesheet; kan later naar xp.css), `more.calendar*` in src/i18n/xp.ts. "1 badges" / "1 kookdagen":
  de spec kent geen enkelvoud (iets voor de opschoonronde).

- **Besluit Fable (30 okt, Fable-blik gedaan, commit van 6D-4b):** share.ts/token.ts akkoord (nieuwe sleutel, bevroren
  tokens ongewijzigd, tolerant lezen, lazy titels, landing zonder storage, één deelveld). Alle open keuzes akkoord zoals
  gebouwd. CLAUDE.md invariant 7 en de tokenregel hebben nu `#x=` (Fable). Voor de opschoonronde: enkelvoud "1 badge" /
  "1 kookdag", kalender-legenda zonder "bijgewerkt" bij badges uit, inline kalender-stijlen naar xp.css.
## 29 okt (Opus): 6D-4a — ontgrendelingen: Vrijgespeeld, confetti-stijlen, geluiden, lettertypes
Gebouwd volgens docs/specs/xp-levels.md "Blok 6D-3 — ontgrendelingen" (= 6D-4a in README §1; bouwer A domein en
app-laag, bouwer B motoren, bouwer C schermen, integrator). Niet gecommit. Geen Dexie-versie, geen nieuwe dependency,
geen nieuwe fragmentsleutel. Gate groen: check, 1366 tests (60 bestanden), build, build:next, validate:data
("data/unlocks.json: OK — 15 unlocks", 0 fouten). **Niet gebouwd:** de challenges op level 20 en de gouden modus
(Stijn: "nog niet level 20 challenges"; §2e "Gereserveerd, NIET bouwen"). Ze staan ook niet in data/unlocks.json: een
extra rij breekt de vaste tellingen "15 unlocks" (§7.6) en "level 25 → 11 ids" (§6a); die rij komt in het eigen blok.
- **Domein en data:** src/domain/unlocks.ts (framework-vrij; `normalizeUnlocks` tolerant zoals normalizeBadges,
  `unlockedIds`, `unlocksForLevels(from, to]`, `unlocksForBadge` met optioneel badge-niveau, `UNLOCK_KINDS` als
  kaartvolgorde). data/unlocks.json: de 15 rijen van §2e letterlijk (ids, soorten, levels, badge op-dreef, values,
  namen, beschrijvingen); avatar-maker op level 3. `validateUnlocks` in tools/validate-data.ts (na levels, krijgt de
  badge-ids). tests/unlocks.test.ts: 29 tests. De verwachtingen van §6a ("level 3 → {confetti-double}",
  "(1, 3] → [confetti-double]", "(3, 8] → avatar-maker, …") zijn van vóór de avatar-maker naar level 3 ging; de tests
  volgen de kritische lezer: level 3 → {confetti-double, avatar-maker}, (3, 8] → koebel, groente, krijtbord.
- **App-laag (src/unlocks.ts):** de exports van §3: `unlockedOnPhone` = vereniging over de lokale profielen (level uit
  `xpStateFor`, badges van het eigen tabblad), `disabledUnlocks` (`unlocks.disabled`), `refreshUnlocks` (samengevoegd,
  na elke settle-reeks en bij boot via `checkRulesVersion`), `isActive`, `setUnlockEnabled` (uitgezet gekozen
  timergeluid → 'beeps', uitgezet gekozen lettertype → `cook.font` 'default'), `active…()` (badges uit = alleen de
  standaardkeuzes) en `announceUnlocks` (schrijft `unlocks.announced`). src/xp.ts vult `LevelUpInfo.unlocked`;
  meerdere level-ups in één sheet voegen hun ontgrendelingen samen.
- **Motoren:** src/sounds.ts: koebel, gong, keukenwekker, fanfare en het tadaa bij Gekookt! volgens de recepten van §3
  (`note()` kreeg een golfvorm-parameter achteraan; beeps/bell/melody klinken als voorheen), `cooked.sound` (standaard
  aan), `previewCookedSound()` en `tapAudioContext()` (het `previewCtx`-patroon; de context van timers.ts is privé).
  Het tadaa wordt in `recordCooked` en CookScreen.onCooked vóór de eerste await gewekt en na het opslaan gespeeld.
  src/celebrate.ts: `celebrate(kind, { style? })`, rotatie `hash32(String(at)) % n` over de actieve stijlen, 'stars'
  altijd de kleine standaard. Confetti.tsx: double (160), veggies/party/trex/fire/stars als emoji-snippers (18 px),
  gold. Lettertypes public/fonts/patrick-hand.woff2 + cabin-sketch.woff2 (samen 102.852 B, OFL, latin-subset; alleen
  gewicht 400 van Cabin Sketch, anders over de 120 kB); beide staan in de precache van dist/ en dist-next/, de CSS wijst
  naar /recepten/fonts/ resp. /recepten/next/fonts/. Kookstand: `data-font` op `.cook-card`, Krijtbord #2f4f3a met
  gebroken-witte letters (#f3efe4) in beide thema's.
- **Schermen:** `#/more/unlocks` (UnlocksScreen): XpBar, kaarten per soort, schakelaar en "Probeer" bij ontgrendeld,
  🔒 "Level n" / "Badge: Op dreef" bij nog niet, onderaan `unlocks.phoneWide`; badges uit = alleen `badges.disabled`.
  Meer: rij "🎁 Vrijgespeeld" onder Badges (badges aan); de timergeluidenkiezer biedt de vier + de actieve; schakelaar
  "Geluid bij Gekookt!" zodra `sound-cooked-tada` actief is; "Lettertype kookstand" zodra ≥ 1 lettertype actief is.
  LevelUpSheet: kop "Ontgrendeld" met de rijen, één regel "Nieuw voor je avatar: …" met de avatar-onderdelen van de
  tussenliggende levels (badges-avatar §3d), "Bekijk Vrijgespeeld" alleen als er iets ontgrendeld werd. Alle keys van
  §1d/§1f/§1g letterlijk in NL en EN; geen bouwer meldde een ontbrekende key.
- **Integrator:** `unlocks.disabled` in `DEVICE_LOCAL_SETTINGS` (src/db/repo.ts; §2g, kritische lezer; geen bouwer bezat
  repo.ts). Inline styles van UnlocksScreen en LevelUpSheet naar src/styles/xp.css. `COOK_FONT_SETTING`/`CookFont` één
  export in src/unlocks.ts (stond drie keer los). Krijtbordkaart: de cobalt accenten (kopje "Klaarzetten"/"Stap 1 van
  4", "Alles klaar ✓", de gekozen portiepil) stonden met ±1,5:1 contrast op het groen; in de krijtkaart is `--cobalt` nu
  het gebroken wit (met groene tekst erop) en tomaat/rozemarijn/oranje hun donkere-thema-tint. Eén regel in
  docs/adr/0001-runtime.md over de lettertypes (OFL, herkomst; ADR-0008 is al bezet door het iOS-pad). DEVICE-TEST rij
  98 uit §6c, NL en EN, direct na rij 97; bij resultaat 2 één zin erbij: wie al andere confetti heeft (Groenteconfetti
  vanaf level 7), ziet die afwisselen, maar de dubbele niet meer.
- **Dev-app (375 px, NL en EN):** pagina zonder zijwaarts scrollen; dev-profiel level 6: Dubbele confetti, Koebel en de
  avatar-maker vrij, de rest met slotje en "Level n" / "Badge: Op dreef" ("Badge: On a roll"). Dubbele confetti uit →
  `celebrate('cooked')` geeft de standaardburst (80, `data-style="default"`); weer aan, "Probeer" → 160 snippers. "Probeer"
  bij Koebel → 12 oscillatoren (stil gerenderd in een OfflineAudioContext). Meer: Koebel in de geluidenkiezer;
  lettertype- en Gekookt!-rij pas met alles tijdelijk vrij (alleen het signaal, geen database); Krijtbord → groene kaart
  met Cabin Sketch, Handschrift → Patrick Hand, daarna terug op Standaard. Echte kookbeurt op het dev-profiel: 6 → 7,
  sheet "🎉 Level 7!" met Groenteconfetti en Vlammetjes (op-dreef had dit profiel al) en "Nieuw voor je avatar: Volle
  baard, Garde"; "Bekijk Vrijgespeeld" opent `#/more/unlocks`. Badges uit (signaal): alleen de badges-uit-tekst, geen
  rij in Meer, geen XpBar. Geen consolefouten. In de dev-database blijven: die kookbeurt, de badge Stap voor stap,
  `unlocks.announced` van het dev-profiel, `cook.font` 'default', `unlocks.disabled` [] (kooksessie gesloten, groep
  Instellingen weer ingeklapt).
- **Graag beslissen (Stijn/Fable):** (1) **Iconen:** §2e heeft geen icoonkolom, `Unlock.icon` is verplicht; bouwer A
  koos 🎊 🙂 🐄 🥕 🖍️ 🔔 🐔 ⏲️ ✍️ 🎉 🦖 🎺 🥇 ⭐ 🔥 (waar de beschrijving een emoji had, die). Alleen data. (2) **Badges uit
  en het tadaa:** `isActive` is letterlijk "ontgrendeld én niet uitgezet"; wie met badges uit level 20 haalt, hoort
  daarna het tadaa (standaard aan), en de schakelaar in Meer blijft zichtbaar zolang het actief is (anders kun je het
  niet uitzetten). Een momentopname "wat actief was toen badges uitgingen" staat niet in de spec. (3) **Vrijgespeeld en
  avatar-onderdelen:** badges-avatar §3d noemt de onderdelen per level alleen voor het level-up-overzicht; op
  Vrijgespeeld staat alleen de rij Avatar-maker (knop "Avatar aanpassen"; de maker toont "Lv n" op vergrendelde tegels).
  Een lijst per level daar heeft geen plek of key in de spec. (4) **Feature-rij zonder schakelaar:** de avatar-maker
  "linkt" (§1f) en heeft dus geen aan/uit; onder level 3 voor het actieve profiel staat `avatar.lockedHint`. (5) De regel
  in het level-up-overzicht hergebruikt `badges.toastUnlock` ("Nieuw voor je avatar: {part}"); de spec geeft er geen
  eigen key voor. Die onderdelen worden niet in `unlocks.announced` bijgehouden (zakt het level na een herstel en klimt
  het weer, dan worden ze opnieuw genoemd). (6) **"Probeer" naast "Geluid bij Gekookt!" in Meer** (bouwer C; §1g noemt
  alleen schakelaar + sub). (7) Een badge-ontgrendeling (Vlammetjes) wordt pas bij de eerstvolgende level-up
  aangekondigd; zonder level-up staat hij alleen op Vrijgespeeld. (8) **Validatorregel "elk level ≥ 1 ontgrendeling"**
  (badges-avatar, "zodra de bibliotheek groot genoeg is"; STATUS noemde hem bij 6D-4a) niet gebouwd: §2e zegt "niet elk
  level geeft iets, dat is aanvaard". (9) Geluidskeuzes van bouwer B waar de recepten niets zeggen: akkoorden van
  fanfare en tadaa delen samen piek 0,5; tadaa-loopje piek 0,35, uitklinken 0,1 s; gong-boventonen klinken 3 s uit
  (samen piek 0,54, zonder vervorming). (10) Randgeval: staat `timer.sound` op 'off' en is het uitgezette geluid het
  onthouden laatste (`timer.soundLast`), dan brengt het 🔔-knopje dat geluid terug. (11) Of het tadaa op de iPhone
  klinkt (gewekt vóór de eerste await, gespeeld na het opslaan) kan alleen op het toestel; rij 98 dekt het niet (het
  komt pas op level 20).

- **Besluit Fable (29 okt, na de lens; zelf aangepast, commit van 6D-4a):** badges uit = niets van de ontgrendelingen
  zichtbaar óf hoorbaar (schakelaar "Geluid bij Gekookt!" en de tadaa hangen ook aan `badgesEnabled`; MoreScreen en
  `wakeCookedSound` in src/cooklog.ts). Iconen akkoord; §6a-getallen aangepast (avatar-maker op level 3); Vrijgespeeld
  noemt geen avatar-onderdelen per level (genoeg via de maker en het level-up-venster); "Probeer" blijft; de
  validatorregel "elk level iets" pas vanaf de eerste uitbreidingsronde; geluidskeuzes en de 🔔-fix akkoord. Alles in
  xp-levels.md onder "Na de lens van 6D-4a".

## PAUZE (29 okt, avond) — volgende stap: 6D-4b sync + kookkalender (Fable-blik vóór main)
**Stijn, 30 okt (avond, 7): oude dieetknoppen op het recept** ("Maak glutenvrije versie" staat er nog terwijl hij die versie al
heeft; de drie knoppen mogen compacter, groen zoals de chips, één 'Maak … versie' met keuze van wat er nog niet is; 'Eigen versie'
erbij maar het is druk) → wordt opgelost door **13D blok 2** (tabrij vervangt de knoppen; een bestaande kopie staat als
versie-tab) en **blok 4** (knoppenrij 'Recept bewerken' / 'Eigen versie maken' §1h). Input voor de bouwers van blok 2: de tabrij
compact en in de groene chipstijl; geen aparte knop per dieet meer.

**Stijn, 30 okt (avond, 6): frames als verzamellaag + vrije achtergronden** (profielkleur altijd ergens zichtbaar: achtergrond
óf frame) → plan **6D-F** (badges-avatar.md), ná 6D-S. En: het dobbelsteentje 🎲 bij "Verras me" is "zo Claude-standaard" →
vervangen door een eigen schud-icoon (SVG) op alle zes plekken (PickSheet, TonightCard, WeekScreen, AvatarSheet) — Fable doet dat
zodra 6D-R binnen is (AvatarSheet is nu bezet).

**Stijn, 30 okt (avond, 5): badgepagina nog te groot** → blok **6D-B**: alleen de iconen als tegels van 64 px (ring/rand/gedempt/"?"),
tik opent een sheet met de details; direct ná 6D-R (spec in badges-avatar.md).

**Stijn, 30 okt (avond, 4): pull-down-avatar en profielpagina samenvoegen** → ja, kan, en het ruimt op: blok 6D-S krijgt
het scherm **Mijn profiel** (pull-down op Home of tik op je avatar; avatar groot, level, knoppen Jouw stijl · Badges · Deel
kaartje · Sync · Naam & kleur); Profielen beheren wordt alleen de lijst, het profiel-blok in Meer verdwijnt (IDEAS 5 gaat erin op).

**Stijn, 30 okt (avond, 3): elke deelknop ook als QR** (recepten, boodschappenlijsten, kaartje: "deel via link of QR"). Stand:
QR bestaat al voor het kaartje en voor een recept (ShareScreen, achter Experimenten; ADR-0007, `qrcode` lazy, alleen
encoderen). Een boodschappenlijst heeft nog geen link (alleen tekst) → nieuwe sleutel `#l=` nodig (invariant 4, ADR-0004).
Lange recepten passen niet in een QR (±1,2 kB praktisch) → eerlijk "te groot voor QR, deel de link". Gepland als blok
**13Q** ná 6C (README §1 rij 13a); scannen gebeurt met de camera van de telefoon, niet in de app.

**Stijn, 30 okt (avond, 2): zeldzaamheid = moeilijkheid én uitstraling** ("je mag meer uitpakken op mooiere of gekkere dingen");
de levels zijn maar een indicatie. Spec 6D-R aangepast (handmatig veld, regel alleen terugval, tekenbudget per zeldzaamheid).
En: de belletjes en lettertypes verdienen een betere plek, "misschien achter de avatar als algemeen customize-menu" →
plan **6D-S "Jouw stijl"** (badges-avatar.md): één menu met tabs Avatar · Geluiden · Confetti · Letters · Thema, zeldzaamheid
ook op ontgrendelingen, Vrijgespeeld gaat erin op, Meer wordt rustiger; ná 13D, vóór 6C.

**Stijn, 30 okt (avond): zeldzaamheid voor avatar-onderdelen** (common/rare/epic/legendary, op moeilijkheid van vrijspelen;
vóór level 20 ±alle commons, vóór 50 ±alle rares; uitschieters mogen). Fable: klein blok 6D-R direct ná 13D blok 1 (spec
bovenaan badges-avatar.md), zodat Stijn de verdeling kan beoordelen terwijl 13D doorloopt.

**Stijn, 30 okt: 13F vervalt** ("skip het 22 recepten van Stijn's export toevoegen … niet nodig"): geen id-migratie, geen
Dexie v8, DATA_VERSION blijft 9, 216 klassiekers; de 8 woordenboek-entries → IDEAS 8 (ingrediënten-upgrade). README §1/§2a,
inbouwen.md en de timeline (v24) zijn aangepast.

**Stijn, 30 okt: "je mag weer even door".** 6D-4b bouwt (workflow wf_01ac42d8-28f). Nieuwe wensen van Stijn, gepland
(README §1 "Bijgewerkt 30 okt", besluitblok 30 okt in badges-avatar.md): **6D-UI** direct ná 6D-4b (tabs per categorie
voor de badgepagina en de avatar-maker; avatar mooier, groter, gedetailleerder; attribuut valt weg) en een
**opschoonronde** aan het eind (minder uitleg en tekst, bv. niet overal "geel = niveau 1"; rustiger). Lijstje voor die
ronde hieronder.

### Opschoonronde — lijst (Fable vult aan tijdens het testen; spec: docs/specs/opschoonronde.md, 8 nov)
- ✔ Gedaan in 6D-B (30 okt): badgekaart "Niveau 1 · geel" → alleen de gekleurde stip; de kleurnaam alleen als aria-tekst.
- ✔ Gedaan in 13c (8 nov): Meer zonder hints die het label herhalen, de rest één korte zin. ✔ Het profiel-blok bovenaan is weg sinds 6D-S (één rij Mijn profiel).
- ✔ Gedaan in 13c (8 nov): level-up-venster toont twee avatar-onderdelen en dan "+n" met uitklappen.
- ✔ Gedaan in 13c (8 nov): enkelvoud via `<key>One` in `t()`; kalender zonder sync-regel bij badges uit; kalender-stijlen in xp.css.
- ✔ Gedaan 30 okt (Fable, direct): Home zei drie keer "vanavond" (kop "Vanavond?", begroeting, kaart). De kop is nu de dag
  ("Donderdag 30 oktober"), de begroeting alleen je naam; de kaart houdt "Vanavond". Keys home.title/home.greeting
  ongebruikt → opschoonronde.
- ✔ Gedaan 30 okt (Fable, direct): Boodschapper telt nu boodschappenrondes waarop je iets afvinkt (eerste vinkje op een lijst
  zonder vinkjes), niet meer "Maak de lijst"; omschrijving aangepast. Het chipje "nieuw" achter nieuwe regels is weg
  (`fresh` blijft op het item). Stijn: "voelde makkelijk … stoort met de boodschappen-ervaring".
- ✔ Gedaan 30 okt (Fable, direct): een stil × rechts op elke boodschappenregel (44 px, `.lr-x`, ListRow `onRemove`)
  verwijdert de regel zonder af te vinken, met Ongedaan in de snack (zelfde `remove` als het houd-menu); i18n
  `shop.removeRow`. Stijn: "ketchup heb ik niet meer nodig".
- ✔ Gedaan 30 okt (Fable, direct): categorie-bijschrift gecentreerd tussen twee lijnen; per categorie een zachte kleur
  (16 tokens `--aisle-*` in shopping.css, licht én donker) op bijschrift, lijn en vinkvakjes; geen onderstreep na de laatste
  regel. Overig/onbekend blijft --muted.
- ✔ Gedaan 30 okt (Fable, direct): boodschappenlijst compacter — de categorie is een klein grijs bijschrift rechts met
  een lijntje ervoor (30 px, tikdoel blijft 44 px via ::after), regels 44 px i.p.v. 48. Stijn: "5 categorieën, 5 dingen,
  vult bijna mijn hele pagina".

Vandaag gebouwd en live op main (allemaal lichte modus, Opus-bouwers, Fable-nabewerking): 6D-2b (badgepagina),
6D-2c (?-kaartjes, Hele cirkel, boodschappenspoor, stille registratie bij start), 6D-3 (avatar ronde 1, 66
onderdelen, elf lagen) en 6D-4a (Vrijgespeeld, confetti-stijlen, geluiden, lettertypes). Stijn (29 okt): "doe het
unlocks block nog maar, nog niet level 20 challenges. daarna pauze."
- **Volgende blokken in volgorde (README §1):** 6D-4b sync `#x=` + kookkalender (xp-levels.md "Blok 6D-4"; Fable kijkt
  vóór main naar share/token, invariant 4 en 7, CLAUDE.md-regel over `#x=`) → 13F (DATA_VERSION 10, Fable-blik) → 13D
  (Fable-blik) → 6C (vaste lijst; voegt het haakje `standingList` en de badge `vaste-klant` toe) → 13J → Z handleiding →
  challenges-blok (level 20, Fable ontwerpt de eerste set; IDEAS 3) → Fable-eindcontrole (kleiner).
- **Open voor Stijn bij het testen:** DEVICE-TEST 94–98 (badges, ?-kaartjes, Hele cirkel rij 103, avatar 96–97,
  Vrijgespeeld 98). Of de tadaa op de iPhone klinkt, is alleen op het toestel te zien (vanaf level 20).
- **Ideeën genoteerd (docs/IDEAS.md):** 4 boodschappen-badges over de 1600 ingrediënten (spoor telt al), 5 pull-down-
  profiel met grote avatar (en Meer rustiger), 6 horizontaal swipen tussen de hoofdtabs.
- **Budget:** weeklimiet ±17 % na vier blokken; per licht blok ±4–5 % (1,2–1,6 M subagent-tokens).
## 29 okt (Opus): 6D-3 — avatar-maker, 66 onderdelen (ronde 1), avatar op het kaartje en in de schermen
Gebouwd volgens docs/specs/badges-avatar.md blok 6D-3 (bouwer A domein en contract, bouwer B maker, bouwer C schermen,
integrator). Niet gecommit. Geen Dexie-versie, geen nieuwe dependency, geen nieuwe fragmentsleutel (`v` blijft 2). Gate
groen: check, 1337 tests (59 bestanden), build, build:next, validate:data (0 fouten; 66 avatar-onderdelen, 144 badges).
- **Domein (src/domain/avatar.ts, nieuw, framework-vrij):** alle exports van §2f: lagen en tekenvolgorde, verplichte
  lagen, paletten, `AVATAR_MAKER_LEVEL = 3`, `normalizeAvatarParts`, `normalizeAvatarSpec`, `isComplete`, `isUnlocked`,
  `ringForLevel` (rand vanaf level 5), `defaultAvatar`, `randomAvatar` (vaste seed, geen `Math.random`) en
  `renderAvatarSvg` (precies de structuur van §2f; vervangt elke `__u`, slaat onbekende ids over, de randkleur als hex
  van `--lvl-1` … `--lvl-8`). Een onderdeel met `<script`, `href=`, een `on…=` of een andere style dan de twee fills
  wordt nooit getekend (bovenop de validator). `Profile.avatar?: AvatarSpec | null`, `Member.avatar`, en
  `memberFromProfile` geeft de avatar mee (besluit kritische lezer). tests/avatar.test.ts (27 tests, alle 66 delen).
- **Kaartje `#f=`:** `MemberCard.avatar` is optioneel; `cardFromMember` zet hem alleen als het profiel er een bruikbare
  heeft, `buildMemberEnvelope`/`readMemberPayload`/`memberFromCard` lezen hem via `normalizeAvatarSpec`; een kapotte
  avatar valt weg, het kaartje blijft geldig. Nieuw bevroren: `FROZEN_TOKEN_F_AVATAR`, `FROZEN_TOKEN_F_AVATAR_FFLATE`,
  `FROZEN_ENVELOPE_F_AVATAR` (de avatar van §2g); `FROZEN_TOKEN_F` levert nog een lid zonder avatar. De Safari-landing
  blijft 16,5 kB en het share-stuk 65 kB: data/badges.json zit er niet in (src/domain/avatar.ts importeert alleen types).
- **Maker (src/components/AvatarSheet.tsx, src/avatar.ts, src/styles/avatar.css, src/i18n/avatar.ts):** sheet via
  SheetPortal met Annuleer · "Jouw avatar" · Bewaar; voorbeeld 120 px op de profielkleur met de rand van je level;
  "🎲 Verras me"; 13 rijen in de volgorde van §1b (tegels 56 px, `radiogroup`, "geen" bij de zes optionele lagen);
  vergrendeld = grijs met 🔒 en "Lv n", het badge-icoon of ❓ (geheime badge), tik = één uitlegregel onder de rij;
  cobalt stipje op nieuw vrijgespeelde delen tot de sheet sluit (`avatar.seen`, toestel-lokaal); onderaan "Terug naar de
  beginletter" (Bewaar zet `avatar: null`) en "Alleen Bewaar bewaart". Een bewaard deel dat hier op slot zit blijft
  gekozen en getekend, met de uitleg eronder. Alle `avatar.*`-keys van §1b letterlijk in NL en EN.
- **Schermen:** `Avatar` (ProfilesScreen.tsx) tekent een complete avatar als SVG in het bestaande rondje (eigen uid per
  rondje), anders het letterrondje; de rand alleen op de Home-begroeting, de Meer-profielkaart en Profielen. Meer: het
  grote rondje is vanaf level 3 (badges aan) een knop "Avatar aanpassen"; daaronder geen knop. Profielen → Bewerk
  (alleen het actieve profiel, badges aan): rij "Avatar" onder Kleur met "Maak je avatar" / "Pas je avatar aan", onder
  level 3 uitgeschakeld met "Komt vrij op level 3, na je eerste kookbeurt." Het kaartje-paneel bouwt de link opnieuw
  als de avatar verandert. DeltaShareScreen geeft `avatar` mee aan zijn handgebouwde leden. Badges uit: geen maker,
  geen rij, geen rand; de getekende avatar blijft staan (§5b).
- **Integrator:** in src/badges.ts het voorlopige `AvatarPart`-type vervangen door het type en `normalizeAvatarParts`
  uit src/domain/avatar.ts (eigen kleine cache, want src/avatar.ts importeert src/badges.ts: geen importkring);
  BadgesScreen "Geeft: {part}" leest nu `avatarParts()`. DEVICE-TEST rijen 96 en 97 letterlijk uit §6d, NL en EN, direct
  na rij 95. Geen bouwer meldde een ontbrekende i18n-key.
- **Dev-app (375 px, licht en donker, NL en EN):** Meer → rondje opent de sheet; 86 tegels, de pagina scrolt niet
  opzij; "Kaasblokhoed" → "Komt vrij met de badge Kaaskop op niveau blauw." / "Unlocks with the badge Cheesehead at
  level blue."; "Slaperig" → ❓ en "Komt vrij met een geheime badge."; "Hanenkam" → "Lv 12"; acht keer Verras me = acht
  complete avatars; Escape, Annuleer en ernaast tikken bewaren niets; Bewaar → SVG op Meer (gele rand, level 6),
  Profielen, Home (met rand) en Huishouden (zonder rand); geen dubbele ids, geen `__u` over, alle 66 delen tekenen iets
  (alleen "Je profielkleur" is leeg, zoals bedoeld). Tijdelijk testprofiel: onder level 3 is het rondje geen knop en de
  knop in Bewerk uitgeschakeld met de uitleg; na één kookbeurt actief. Kaartje van een tweede (verzonnen) persoon met de
  avatar van §2g geplakt in In & uit: de kaart toont de avatar; na toevoegen staat die in Huishouden, zonder rand.
  Badges uit: rondje geen knop, geen rij in Bewerk, avatar blijft. Daarna teruggezet: avatar weer `null`, testprofiel,
  zijn kookbeurt en het testlid weg (in de dev-database blijven alleen wat `avatar.seen`-ids en tellers staan).
- **Graag beslissen (Stijn/Fable):** (1) **Haar heeft geen "geen"-tegel**, maar is geen verplichte laag. De spec
  spreekt zichzelf hier tegen: §2f "de rest mag leeg" en §1b.2 "optionele 50% kans" tegenover §1b.3, dat alleen
  facial, glasses, hat, prop, pin en bg een "geen"-tegel geeft. Verras me laat het haar zo ongeveer de helft van de
  keren weg (lens-probe: 95 van 200 seeds over de 13 L3-delen), en "geen haar" kun je daarna niet zelf kiezen; gekozen
  haar weghalen kan alleen via Verras me of de beginletter. Niet zelf beslist (§5d.7). Twee opties: (a) haar krijgt
  ook een "geen"-tegel (§1b.3 aanpassen), of (b) `randomAvatar` vult haar altijd (§2f/§1b.2 aanpassen).
  (2) **Na de eerste kookbeurt zit een nieuw profiel op level 4, niet 3** (dev-app: 223 XP; lens-probe met `deriveXp`:
  één kookbeurt + Eerste hap + seizoensbadge niveau 1 = 196–218 XP, en die seizoens-XP komt er altijd bij, want de
  vier seizoensladders dekken samen elke datum; level 4 begint bij 171). Dan is Schort (L4) al vrij, terwijl
  acceptatiecheck §6c.9 ("Schort vergrendeld met Lv 4") en DEVICE-TEST 96 stap 4 ("Komt vrij op level 4." / "Unlocks
  at level 4.") uitgaan van level 3. Geen codefout; `avatar.lockedHint` ("… level 3, na je eerste kookbeurt") blijft
  waar. Rij 96 staat er letterlijk uit §6d. Twee opties voor stap 4 (NL én EN) en §6c.9: (a) een vaste tegel ver boven
  het beginlevel noemen, bv. Koksbuis ("Lv 15") → "Komt vrij op level 15." / "Unlocks at level 15."; of (b) algemeen
  "Onder de rij verschijnt 'Komt vrij op level …' met het getal dat op de tegel stond."
  (3) **DEVICE-TEST 97 stap 4 kan niet slagen:** In & uit bewaart geen regel voor een kaartje. De kaartjesrijen
  bestaan alleen zolang de geplakte tekst er staat (InboxScreen `cards`, alleen gevuld door het lezen van de
  plaktekst), dus na stap 3 (Huishouden en terug) is er niets meer om naar te kijken. In & uit toont de avatar op de
  kaart direct na het plakken (stap 2) en bij recepten die dat lid stuurt (lijst Ontvangen, `memberByName`). Rij 97
  staat er letterlijk uit §6d. Twee opties: (a) stap 4 en resultaat 4 schrappen (stap 2 en 3 laten de avatar al
  zien), of (b) stap 4 wordt "stuur vanaf de eerste telefoon een recept en kijk op de andere in Meer → In & uit bij
  dat recept", met als resultaat de avatar naast het recept (NL én EN).
  (4) **Niveau van een badge-onderdeel:** `isUnlocked(part, {level, badgeTiers})` kan niet weten op welk niveau een
  ladder-badge het deel geeft (dat staat alleen in data/badges.json). Daarom kreeg `AvatarUnlock` een optioneel `tier`,
  dat `normalizeAvatarParts(data, badges)` uit de meegegeven catalogus haalt (de app geeft `badgeData()` mee). De
  catalogus in het domein inlezen zou data/badges.json in de Safari-landing trekken (65 → 126 kB).
  (5) **Zeven lagen of elf:** het besluit van 24 okt ("Ambitie 6D omhoog") spreekt van zeven lagen die je apart kiest,
  en Fable mocht de zeven definitief maken. De code volgt §2f en §5d.7: LAYER_ORDER met elf lagen (de 66 delen van
  6D-2a staan al over elf lagen verdeeld) plus de twee kleurrijen, dus 13 rijen in de maker. Niet zelf beslist. Twee
  opties: (a) de elf lagen blijven en het besluitblok gaat "elf lagen" zeggen (geen code), of (b) de maker zet de elf
  lagen onder zeven kopjes die Fable kiest (alleen AvatarSheet en i18n; data en LAYER_ORDER blijven).
  (6) **Na de lens gerepareerd: het hartje noemde zichzelf.** De vergrendelde tegel van `pin-heart` had als title
  "Hartje" en als aria-label "Hartje. Komt vrij met een geheime badge." (EN "Little heart"): precies de naam van de
  verborgen badge `hartje`, terwijl §1b.4 en §7.10 zeggen dat zo'n tegel de badgenaam niet toont. Nu krijgt een
  vergrendeld deel van een geheime badge geen naam als die naam de badgenaam bevat (pure helper `makerTileName` in
  src/domain/avatar.ts, 2 tests in tests/avatar.test.ts): de tegel heet dan alleen "Komt vrij met een geheime badge.",
  zonder title. "Slaperig" (nachtbraker) houdt zijn naam. Dat is de kleinste ingreep die §1b.4 letterlijk volgt;
  graag bevestigen, of kiezen voor (a) geen naam op élke vergrendelde tegel van een geheime badge (dus ook niet
  "Slaperig"), of (b) `pin-heart` een andere naam in data/avatar-parts.json (het id blijft).
- **Keuzes die de spec niet letterlijk maakte (graag bevestigen):** (a) `normalizeAvatarSpec`: per laag wint het eerste
  deel, ids zonder bekende laag vallen weg, onbekende ids mét bekende laag blijven (deel van een nieuwere telefoon),
  geen deel over = `null`, onbekende sleutels blijven; (b) Verras me kiest ook huid en haarkleur; (c) een opnieuw
  gestuurd kaartje zonder avatar wist de avatar van dat lid (zoals de rest van het kaartje het lid vervangt); (d) na
  "Terug naar de beginletter" is in de rijen niets gekozen, en een nieuwe keuze begint bij `defaultAvatar()` plus die
  keuze; (e) het voorbeeld blijft vast boven de scrollende rijen; (f) de tegel "Je profielkleur" ziet eruit als "geen"
  (lege SVG op de neutrale cirkel, volgens §1b); (g) kleurrondjes heten voor schermlezers "Huid 1 … 6" en "Haarkleur
  1 … 8"; (h) een niet-actief profiel krijgt in Bewerk géén Avatar-rij (geen uitgeschakelde); (i) met badges uit
  krijgt niemand een rand (geen XP-spoor); (j) twee bestaande tests in tests/share.test.ts gebruikten `avatar: 'cat'` als
  voorbeeld van een onbekende sleutel en gebruiken nu `mood: 'cat'`.
- **Ter info:** de tijdtest in tests/xp.test.ts (30 jaar `deriveXp` onder 50 ms, 6D-1) faalt soms in de volle
  parallelle run (53–61 ms); los draait hij in 24 ms. Niet door 6D-3 (die code is ongewijzigd); de volle run is daarna
  weer groen.

- **Besluit Fable (29 okt, na de lens; zelf aangepast, commit van 6D-3):** (1) haar krijgt een "geen"-tegel
  (`OPTIONAL` in AvatarSheet.tsx). (2) §6c.9 en DEVICE-TEST 96 stap 4 noemen nu het level op de tegel (bv. Lv 15) in
  plaats van Schort Lv 4. (3) DEVICE-TEST 97 stap 4 kijkt naar een recept dat die persoon stuurt (In & uit bewaart geen
  kaartje-regel). (4) randgeval (4)/(a) en alle "bevestigen"-keuzes akkoord zoals gebouwd. (5) elf lagen definitief; het
  24-okt-blok in de spec zegt dat nu. (6) pin-heart-fix van de fixer blijft. Extra: de tijdsgrens van de 30-jaar-XP-test
  is 100 ms (vals rood bij parallelle bouwers). Alles in de spec onder "Na de lens van 6D-3".
## 29 okt (Opus): 6D-2c — ?-kaartjes, Hele cirkel, boodschappenspoor en stille registratie bij start
Gebouwd volgens docs/specs/badges-avatar.md blok 6D-2c (bouwer 2c-A pagina en registratie, bouwer 2c-B domein, data en
sporen, integrator). Niet gecommit. Geen Dexie-versie, geen nieuwe dependency. Gate groen: check, 1299 tests (58
bestanden), build, build:next, validate:data (0 fouten; 144 badges, 28 verborgen, plus 6 retired).
- **"?"-kaartjes (besluit 29 okt):** elke geheime badge die je nog niet hebt, staat als kaartje in zijn eigen groep: in
  Geheim alle 27, in Samen & delen het hartje (als laatste). Op het kaartje staat alleen het echte icoon (volle kleur),
  "???" en "Nog te ontdekken." / "Still to discover.", met een gestippelde rand; geen balkje, geen niveau, tikken doet
  niets. Naam en uitleg komen niet in de pagina (ook niet in de DOM). Tellingen ongewijzigd: Geheim-kop zonder telling,
  "{n} geheime badges gevonden" telt alleen gevonden, de groepstellingen tellen geen "?"-kaartjes. In Geheim eerst de
  gevonden kaarten, dan de "?"-kaartjes in catalogusvolgorde. Eén nieuwe key `badges.secretHint`.
- **Stille registratie verhuisd (besluit Fable na de lens van 6D-2b):** `registerEarnedSilently()` in src/badges.ts
  registreert voor alle lokale profielen en Samen wat al behaald is, zonder toast of confetti. Hij draait bij het
  opstarten (direct na `loadProfiles`, alleen met badges aan en zolang `badges.catalogSynced` < 2; een verse installatie
  zet alleen de vlag), bij de badges-schakelaar van uit naar aan (zelfde voorwaarde) en na elk herstel van een back-up
  (altijd, vóór `recordFeature('restore')`). De badgecontrole zelf doet het alleen nog als vangnet (vlag toch < 2) en
  meldt dat met een console-waarschuwing.
- **Hele cirkel (🔄, groep Koken, achter Boodschapper):** ladder 1 · 2 · 3 · 5 · 8 · 12 · 20 · 30 recepten. Een recept telt
  als het een eigen recept is dat via de AI-prompt is gemaakt (nieuw veld `origin.via`, alleen gezet bij het aanmaken in
  de editor: 'ai', 'website', 'paste' of 'manual'), gedeeld is (een 'out'-regel in In & uit), op het boodschappenspoor
  staat, gekookt is en een foto heeft (die twee per lid; op Samen van wie dan ook). Oude recepten hebben geen `via` en
  tellen niet. Nieuwe regelsoort `fullCycle`; de validator kent hem.
- **Boodschappenspoor:** nieuwe setting `shop.bought` (src/domain/shopbought.ts): per recept de eerste keer dat een regel
  ervan werd afgevinkt, per ingrediënt hoe vaak (samen en per lid). Bijgewerkt in `setListItem` alleen op de overgang
  niet-afgevinkt → afgevinkt, in dezelfde transactie als de lijst; niet bij "Heb ik al", "Leeg de lijst" of
  `restoreListItem`. Gaat mee in de back-up. `ings` heeft nog geen badge (docs/IDEAS.md idee 4).
- **`dictEdit`** telt nu ook bij "Zet in woordenboek" (MissingSheet in Woordenboek), na succes.
- **Integrator:** tests/badges-page.test.ts kreeg drie tests voor de "?"-kaartjes (niets verdiend: Geheim 27 en Samen
  alleen het hartje; één gevonden: die vooraan, de rest "?" in volgorde; hartje verdiend: geen "?" meer in Samen).
  DEVICE-TEST: rij 94 (resultaat 1: verdiend/totaal behalve bij Geheim) en rij 95 ("?"-kaartjes, hartje) aangevuld,
  nieuwe rij 103 "Hele cirkel" direct na rij 102, NL en EN. Bouwer 2c-B paste tests/validate-badges.test.ts aan (Koken
  33 → 34, 143 → 144 actieve badges): akkoord, nodig door de nieuwe badge.
- **Dev-app (375 px en 360 px, licht en donker, NL en EN), op een tijdelijk lege database:** verse installatie → nieuw
  profiel → één keer ✓ Gekookt → toast "🏆 Nieuwe badge: Eerste hap" (bevinding 2 weg). Geheim toont 27 "?"-kaartjes met
  icoon, "0 geheime badges gevonden"; na de taalwissel staat Taalknobbel (EN Polyglot) vooraan, daarna 26 "?"-kaartjes; Samen & delen
  eindigt met het ❤️-kaartje; geen geheime naam in de DOM; geen horizontaal scrollen. Herstel van een kunstmatige oude
  back-up (oude `badges.earned`, geen vlag): alleen "🤫 Geheime badge: Terug van weggeweest" als toast; elf oude
  registraties voor Samen en die van het tweede profiel kwamen stil binnen (bevinding 1 weg). Hele cirkel: recept via
  "Met AI" (`via: 'ai'`), regel afgevinkt (`shop.bought` gevuld, de transactie werkt in de echte app), delen nagebootst
  met een 'out'-regel (het voorbeeldpaneel heeft geen deelvenster), gekookt, foto → "🏆 Full cycle · level 1: yellow".
  Badges uit en weer aan met de vlag op 1: stil geregistreerd, vlag 2, geen toast. Geen consolefouten. Database en
  localStorage daarna teruggezet zoals ze waren.
- **Graag beslissen (Stijn/Fable):** (1) **Weekplan delen telt niet voor Hele cirkel.** Het besluit zegt dat delen via
  een weekplan meetelt, maar WeekScreen schrijft geen 'out'-regel in In & uit (`logShareEvent`: "Never for shopping
  lists, week plans or backups"). Dat vraagt een besluit en een wijziging in WeekScreen. (2) **"Ongedaan" telt opnieuw
  in `ings`.** "Ongedaan" na uitvinken en "Ongedaan" na "Klaar" vinken opnieuw aan via `setListItem` en tellen dus nog
  een keer per ingrediënt (de receptdatum blijft de eerste). Als "niet bij terugzetten" deze Ongedaan-knoppen bedoelt,
  moet ShoppingScreen een vlag meegeven. Nu zonder gevolg, want `ings` heeft nog geen badge. (3) De spec zegt bij rij
  103 "niveau 1 (brons)", maar niveau 1 is geel (§1a.6); de app toont "niveau 1: geel" en rij 103 zegt dat ook.
  (4) Randgeval bij herstel: staat de vlag op deze telefoon nog onder 2 (badges stonden bij elke start uit) en zet het
  bestand badges aan, dan slikt het vangnet "Terug van weggeweest" stil in. De spec laat de vlag bij herstel ongemoeid.
  (5) Het register in docs/specs/README.md §2b noemt `Origin.via` en de setting `shop.bought` nog niet.
- **Lens 6D-2c: drie bevindingen gereproduceerd, alle drie een besluit (de fixer liet de code ongemoeid):**
  (6) **Een teruggedraaid vinkje blijft "gekocht".** Aanvinken schrijft meteen naar `shop.bought`; "Ongedaan" haalt
  het vinkje weg maar niet het spoor (receptdatum en `ings` +1 blijven). Een per ongeluk afgevinkte regel van een
  AI-recept kan zo Hele cirkel afmaken. Hoort bij (2). Opties: A) zo laten: het spoor legt het moment van aanvinken
  vast en Ongedaan wist niets; B) Ongedaan draait het spoor mee terug: `setListItem` geeft de vorige `shop.bought`
  terug, de Ongedaan-knop van een vinkje zet die terug, en de Ongedaan-knoppen die opnieuw aanvinken (na uitvinken, na
  "Klaar") tellen niet (vlag); raakt repo.ts en ShoppingScreen.tsx, plus een test.
  (7) **Geen badgecontrole na een vinkje en na delen als bestand of download.** Wordt Hele cirkel afgemaakt met een
  vinkje (ShoppingScreen `toggleCheck`) of met een deelroute die alleen een 'out'-regel schrijft (ShareScreen: bestand
  'downloaded' en Download; Recepten → Selecteer: 'downloaded' en Exporteer; de weggeef-bundel in Opslag), dan komt de
  toast pas bij de volgende losse controle (bijv. een themawissel). Ook waar wél gecontroleerd wordt (deelvenster
  'shared') loopt `logShareEvent` los naast de controle, dus de 'out'-regel kan te laat zijn. Opties: A) een controle
  toevoegen na elk aanvinken en na elke 'out'-regel (de controle pas ná het wegschrijven van die regel); B) zo laten:
  de toast komt bij het volgende beloningsmoment (koken en foto controleren al; DEVICE-TEST 103 zet het aanvinken vóór
  koken en foto).
  (8) **`origin.via` reist mee in elk deelformaat** (`#r=`, bundels, weekplan): `travelRecipe` haalt alleen `sync` en
  `override` weg en `receivedOrigin` neemt `via` over, dus de ontvanger bewaart `via: 'ai'` op de 'received'-origin.
  Geen scherm toont `via` (alleen src/domain/badges.ts leest het) en 'received' telt niet voor de badge. README §4.3
  noemt `via` niet bij de nieuwe velden van het deelformaat. Hoort bij (5). Opties: A) meesturen (onschuldig; in
  README §2b en §4.3 opnemen); B) in `travelRecipe` weghalen (de back-up houdt `via` wel; bevroren tokens veranderen
  niet), plus een test.
- **Keuzes die de spec niet letterlijk maakte (graag bevestigen):** (a) na stil registreren wordt de XP stil bijgewerkt
  (geen "+XP"-pop bij opstarten, schakelaar of herstel); alleen het vangnet werkt het gecontroleerde lid gewoon bij;
  (b) in StorageScreen staat de stille registratie ná het herladen van profielen, badge-instellingen en XP (anders rekent
  hij met de oude profiellijst), nog steeds vóór `recordFeature('restore')`; (c) herstel registreert ook stil als badges
  uit staan (alleen `badges.earned`, niets zichtbaars) en zet de vlag niet; (d) Geheim met 0 gevonden toont "0 geheime
  badges gevonden" boven de "?"-kaartjes; (e) app.tsx en de schakelaar roepen één functie `syncCatalogIfNeeded()` aan,
  die de vlag alleen zet als het registreren lukte; (f) "???" staat letterlijk in de code (taalneutraal, de spec noemt
  één key); (g) `via`: de laatste import die iets invulde wint, "Plak hele bereiding" laat 'manual' staan, en een tekst
  die als AI-antwoord herkend is maar via de website- of Controleer-route werd ingevuld, krijgt toch 'ai'; (h) bij herstel
  vervangt `shop.bought` uit het bestand de lokale waarde (zoals elke setting zonder samenvoegregel); (i) src/db/repo.ts
  importeert `activeProfile` uit src/profile.ts (dat repo ook importeert); werkt, want bovenaan het bestand wordt niets
  gebruikt. Ter info: een gedeeld AI-recept komt bij de ontvanger binnen als 'received' en telt daar niet.

- **Besluit Fable (29 okt, na de lens; zelf aangepast, commit van 6D-2c):** (1) weekplan delen telt niet voor Hele
  cirkel (geen deel-regel; spec aangepast). (2) en (6) "Ongedaan" laten zoals het is: het spoor legt het aanvinken
  vast; `ings` heeft nog geen badge, bij idee 4 opnieuw bekijken. (3) spec: niveau 1 is geel. (4) randgeval bij herstel
  met de vlag onder 2 geaccepteerd (alleen op een telefoon die nooit met badges aan startte). (5) README §2b-register
  aangevuld met `Origin.via`, `shop.bought` en `badges.catalogSynced`. (7) **gebouwd:** `recheckActiveBadges()` in
  src/badges.ts, aangeroepen na een vinkje (ShoppingScreen) en na elke 'out'-regel, pas ná het wegschrijven
  (ShareScreen, RecipesScreen, DeltaShareScreen, StorageScreen); daarmee komt de toast van Hele cirkel op het moment
  zelf, ook na delen als bestand of download. (8) **gebouwd:** `travelRecipe` haalt `origin.via` weg (test in
  tests/share.test.ts); de back-up houdt het. Keuzes (a)–(f) van de bouwers akkoord.
## 29 okt (Opus): 6D-2b — badgepagina, toasts en ontdekkersbadges
Gebouwd volgens docs/specs/badges-avatar.md blok 6D-2b (bouwer A badgepagina, bouwer B toasts en haakjes, integrator).
Niet gecommit. Geen Dexie-versie, geen nieuwe dependency. Zoals 6D-2a direct naar `main`, niet eerst `/next/` (Stijn:
"laat die next maar zitten"). Gate groen: check, 1275 tests (57 bestanden), build, build:next, validate:data (0 fouten).
- **Badgepagina (Meer → Badges):** acht inklapbare groepen in vaste volgorde (Koken · Ontdekken · Keukens van de wereld ·
  Seizoenen · Samen & delen · Fotografie · Reeksen · Geheim), kop "Koken · 2/31"; de stand per groep blijft op de
  telefoon bewaard (`recepten.badges.groups`), standaard alles open. De regel bovenaan telt alleen zichtbare badges
  ("12 van 108 badges verdiend · 1 geheime gevonden"). Ladderbadges: het icoon in een ring in de kleur van het niveau
  (niveau 0 = grijze stippelring), "Niveau 1 · geel", "5/10" en een balkje naar het volgende niveau, op platina
  "✓ Platina". Eenmalige badges zoals vroeger, verdiend met een gouden rand. Tik op een kaart: de uitleg met het getal
  ingevuld ("Kook 10 keer"), acht gekleurde stipjes, "Volgende: 10 (groen)", bij seizoenen "Telt van 23 sep tot 20 dec",
  bij huishoud-badges "Telt voor het hele huishouden", bij een avatar-onderdeel "Geeft: Steelpan op niveau brons".
  Geheim toont alleen de gevonden badges ("1 geheime badges gevonden" + de kaarten) of "Nog geen geheime badge gevonden …";
  een niet-gevonden geheime badge staat nergens in de pagina, ook niet in de DOM. Het hartje staat pas in Samen & delen
  als het verdiend is. De acht niveaukleuren staan als `--lvl-1` … `--lvl-8` op `:root` (de avatar-rand van 6D-3).
- **Toasts:** geheime badge "🤫 Geheime badge: Van kleur verschoten"; ladderniveau "🏆 Huiskok · niveau 1: geel"; eenmalig
  zoals vroeger ("🏆 Nieuwe badge: Eerste hap", op Samen "… samen: …"); levert de badge een avatar-onderdeel op, dan een
  tweede regel "Nieuw voor je avatar: Steelpan". Geen XP-getal in de toast (xp-levels.md vraagt dat niet).
- **Stille eerste registratie (besluit Fable):** zolang setting `badges.catalogSynced` onder 2 staat, registreert de
  eerste badgecontrole alles wat al behaald is (alle lokale profielen, het gecontroleerde lid en Samen) zonder toast of
  confetti en zet de setting op 2; daarna gewoon toasts. Pure kern getest in tests/badges-silent-sync.test.ts.
- **Ontdekkersbadges:** 31 van de 32 feature-haakjes staan er, elk één regel op het moment van §2c (sommige ids op
  meer plekken omdat §2c dat zo noemt: print, qrShown, planCook, planShared, listShared, cardShared 2×, dictEdit 3×,
  surprise 4×). `standingList` ontbreekt: de vaste lijst (6C) bestaat nog niet; dat haakje komt met 6C.
- **Integrator:** nieuw tests/badges-page.test.ts (het paginamodel tegen de echte catalogus: 115 zichtbaar, Geheim leeg
  zonder vondsten, het hartje pas als het verdiend is); DEVICE-TEST 94 en 95 (NL en EN, letterlijk uit §6d); de regel
  "Gebouwd" in de spec.
- **Dev-app (375 px en 360 px, licht en donker, NL en EN), met een tijdelijk testprofiel:** de eerste controle op de
  bestaande testdatabase registreerde stil (geen toast, XP bleef 628); nieuw profiel + één keer ✓ Gekookt → "Eerste hap";
  na vijf kookbeurten (andere datums via de datumkiezer) → "🏆 Huiskok · niveau 1: geel", gele ring, één gevuld stipje,
  "Volgende: 10 (groen)"; thema wisselen → "🤫 Geheime badge: Van kleur verschoten" en Geheim "1 geheime badges gevonden";
  Huisgenoten/Volle tafel/Gulle gever alleen op Samen; inklappen bleef na herladen; herstel van een kunstmatige back-up
  met de oude `badges.earned` gaf geen stortvloed (alleen de echt nieuwe geheime badge voor terugzetten) en hield de oude
  ids; badges uit → alleen "Badges staan uit …", geen toast, niets geschreven; geen horizontaal scrollen, tikdoelen
  ≥ 48 px, geen consolefouten. Database en localStorage daarna teruggezet zoals ze waren.
- **Graag beslissen (Stijn/Fable):** (1) **Nieuwe installatie:** de stille ronde draait bij de allereerste badgecontrole,
  ook op een verse installatie. Daar slikt hij de eerste toasts in: "Eerste hap" (of een geheime badge als je eerst
  het thema wisselt) komt dan zonder toast en confetti. Op een bestaande telefoon gaat het goed. Mogelijke oplossingen:
  geen `badges.earned` = alleen de vlag zetten (bouwer B), of de stille ronde bij het opstarten draaien in plaats van
  bij de eerste controle. Niet zelf gekozen. (2) De kop van Geheim toont geen "verdiend/totaal" (§1a.8 "nooit het
  totaal" gaat voor §1a.3); DEVICE-TEST 94 resultaat 1 zegt "Bij elk kopje staat verdiend/totaal": Geheim is de
  uitzondering.
- **Keuzes die de spec niet maakte (graag bevestigen):** (a) groepstellingen tellen de kaarten die de groep toont (het
  hartje telt pas mee als het verdiend is); "· {n} geheime gevonden" telt alleen de groep Geheim, niet het hartje;
  (b) bij een eenmalige badge houdt het detail de oude regel ("Verdiend" / "3/5 · nog niet verdiend"), op platina geen
  "Volgende"; (c) de niveaukleuren zijn in licht en donker gelijk (vaste hexwaarden), alleen ring, balk en tekst eromheen
  volgen het thema; (d) de naam van een avatar-onderdeel voor "Geeft:" leest BadgesScreen zelf uit
  data/avatar-parts.json (6D-3 kan naar `avatarParts()`); (e) toastvolgorde geheim > ladder > gewoon, dus een
  ladderniveau op Samen zegt niet "samen"; (f) de stille ronde registreert alle lokale profielen (anders krijgt een
  tweede profiel op dezelfde telefoon toch de stortvloed); (g) `sort` zit op de sorteerpil, niet in `changeSort` (de
  `?sort=`-link vanaf Home zou anders kijken belonen); (h) `listMade` telt ook de automatische lijst via Week →
  "Boodschappenlijst maken" (`?proto=1` roept `build(true)` aan); (i) `pasteRecipe`/`aiImport` tellen in
  `applyImportText`, dus ook bij een gekozen bestand; (j) `dictEdit` niet bij de 6B-route "Zet in woordenboek"
  (MissingSheet), die §2c niet noemt; (k) `variant` zit bij het bewaren van een dieetversie en moet met 13D naar
  "goedgekeurd".
- In de werkmap staan ook niet-gecommitte wijzigingen van de hoofdsessie in docs/specs/badges-avatar.md ("Hele cirkel"
  en boodschappenspoor) en docs/IDEAS.md (idee 4); die horen niet bij deze run. De "?"-kaartjes voor geheime badges
  (commit 7d778c5) zijn een mini-ronde ná 6D-2b en zijn hier niet gebouwd.

- **Besluit Fable (29 okt, na de lens van 6D-2b) — gaat mee in de mini-ronde 6D-2c:** (1) de stille registratie
  verhuist van "de eerste badgecontrole" naar het opstarten (na `loadProfiles`, alleen met badges aan) én naar het
  moment dat badges worden aangezet; een verse installatie heeft dan niets te registreren en "Eerste hap" krijgt gewoon
  zijn toast en confetti. (2) Na een herstel van een back-up registreert de app eerst stil wat de herstelde
  geschiedenis bereikt, en pas daarna loopt de gewone controle (alleen echt nieuwe badges zoals "Terug van weggeweest"
  krijgen een toast). (3) Alle "bevestigen"-punten van de bouwers zijn akkoord zoals gebouwd (Geheim-kop zonder
  telling, hartje telt pas als verdiend, toastvolgorde geheim > ladder > gewoon, sorteerhaakje op de pil, listMade ook
  bij de automatische lijst, paste/ai in applyImportText). (4) `dictEdit` krijgt alsnog een haakje op "Zet in
  woordenboek" (één regel, 6D-2c). Zie de blokken "6D-2c" bovenaan docs/specs/badges-avatar.md.
## 29 okt (Opus): 6D-2a — badge-catalogus, regelsoorten en registratie
**Besluit Stijn (29 okt): toch direct naar `main`** ("laat die next maar zitten"); tot 6D-2b toont de oude badgepagina de
geheime badges bij naam en "{n}" letterlijk — 6D-2b volgt meteen. 6D-2b bouwt een **stille eerste registratie**: de eerste
badgecontrole na deze update registreert alle al behaalde badges en niveaus zonder toast (setting
`badges.catalogSynced` = 2), daarna gewoon toasts per nieuw niveau. Ontbrekende tekst §1a.7: key `badges.unlocksTier`
NL "op niveau {colour}" · EN "at {colour} tier" (6D-2b). Cycle-guard `badgeStatuses(memberId, { xp: false })` in
buildXpFacts akkoord (Overcooked!-badge telt in XP zodra hij geregistreerd is). Overige keuzes van bouwers A, B en C
akkoord. `vaste-klant` komt bij 6C. Gate groen (1265 tests), geen bevindingen.
Gebouwd volgens docs/specs/badges-avatar.md blok 6D-2a (bouwer A domein, B data en validator, C app-laag, integrator).
Niet gecommit. Geen Dexie-versie, geen nieuwe dependency. Gate groen: check, 1265 tests, build, build:next,
validate:data (0 fouten; 2 waarschuwingen: de keukens van Duizend-en-één en Switi staan nog in geen enkele klassieker).
Voor de gebruiker verandert er weinig zichtbaars: de nieuwe badgepagina, toastteksten en de 32 haakjes in de schermen
zijn blok 6D-2b.
- **Catalogus:** data/badges.json heeft 149 regels: 143 actieve badges (115 zichtbaar, 28 verborgen = 27 in Geheim +
  het hartje) en 6 oude die met pensioen zijn (keukenbaas, chef-kok → Huiskok; kookboekauteur → Receptenschrijver; proever,
  culinaire-avonturier → Ontdekkingsreiziger; vaste-prik → Op dreef). Alle 44 oude ids staan er nog. **Vaste klant** is
  weggelaten tot 6C online is (§2d); daarna 144. data/avatar-parts.json heeft de 66 onderdelen van §2f (pas zichtbaar in 6D-3).
- **Regels:** acht groepen, ladders met acht kleurniveaus (geel → platina; de voortgang loopt naar het volgende niveau),
  alle nieuwe regelsoorten (seizoenen, weekdagen, uur, drie dagen hetzelfde recept, vrijdag de 13e, feature-tellers,
  tweede kans, oude liefde, Overcooked!, volle weken, foto's per lid). `recordFeature` (src/features.ts) schrijft
  `features.log`, maar wordt nog nergens aangeroepen (6D-2b).
- **Registratie:** `badges.earned` krijgt `id` en `id@k`; een nieuw niveau geeft één toast voor het hoogste nieuwe niveau,
  de tussenliggende stil; een geregistreerd niveau blijft staan als de telling daalt. Back-up terugzetten voegt
  `badges.earned` samen (unie), net als `features.log` en `donate.hearts` (hoogste per lid); `avatar.seen` blijft op de telefoon.
- **XP:** regelversie 2. Ladders 50 × niveau per bereikt niveau, geheime badges 250, ontdekkers 100, het hartje 0. Wie de
  app opent krijgt één keer de melding "De XP-regels zijn vernieuwd"; de stand wordt stil herberekend.
- **Integrator:** fixture in tests/validate-data.test.ts kreeg `group: 'koken'`; nieuw tests/badges-registration.test.ts
  (registratie, vaste niveaus, herstel-merge), tests/fixtures/badge-log.ts (§6b: 40 kookbeurten, twee leden) met
  tests/badge-log.test.ts (hele catalogus erop); verouderd commentaar in src/domain/days.ts weg.
- **Dev-app (375 px, NL en EN):** de oude badgepagina toont de nieuwe catalogus (eigen tab "5 van 136", Samen "7 van 143",
  Huisgenoten alleen op Samen; Huiskok "3/5"). `recordFeature('theme')` schreef het log en gaf "Van kleur verschoten";
  Herfstpot kreeg niveau 1 en 2 met één toast; met badges uit werd niets geschreven; herstel van een kunstmatige back-up
  voegde samen zoals bedoeld; een geregistreerd `huiskok@4` hield Huiskok op niveau 4 bij 3 kookbeurten. Geen
  consolefouten. Instellingen daarna teruggezet; alleen `xp.seenRulesVersion` (2) en `xp.lastSeen` (628 XP, level 6) zijn
  bij het openen door de app zelf bijgewerkt (de stille herberekening na de regelwijziging).
- **Graag beslissen (Stijn/Fable) — tussenstand tot 6D-2b:** de oude pagina toont ook de 28 geheime badges mét naam, de
  uitleg toont `{n}` letterlijk ("Kook {n} keer"), en de toast zegt nog "Nieuwe badge: …". De eerste controle na de update
  geeft elke al gehaalde nieuwe badge en elk al gehaald niveau een eigen toast van 6 s (testprofiel met 3 kookbeurten:
  6 toasts; met veel kookbeurten veel meer; de spec kent geen stille eerste registratie). §4 zegt: 6D-2a online op
  `/next/`. Advies: 6D-2a pas samen met 6D-2b naar `main`, ook al gaan blokken sinds 23 okt direct door.
- **Keuzes die de spec niet maakte (graag bevestigen):** (1) XP en badges vroegen elkaar op: `buildXpFacts` vraagt de badges
  nu zónder XP-stand, dus Overcooked! telt in de XP pas zodra hij geregistreerd is (direct na de kookbeurt). (2) tijdelijk
  type `AvatarPart` in src/badges.ts tot 6D-3. (3) een avatar-onderdeel staat alleen in de eigen toast, nooit in een
  Samen-toast. (4) de validator kopieert de groepen, feature-ids en avatarlagen (Node kan de domeinmodules niet laden);
  een test bewaakt de groepen en ids, de lagen pas in 6D-3. (5) de 6 gepensioneerde badges houden hun oude regel en
  krijgen de groep van hun §2d-kopje; het oude veld `tier` blijft. (6) de waarschuwing "meer dan 150" telt alleen actieve
  badges; "in geen klassieker" alleen keuken-, tag- en ingrediëntladders. (7) extra validatorregels: `hidden`/`retired`
  alleen true/false, `replacedBy` zonder `retired` en onbekende regelvelden geven een waarschuwing, een onderdeel van een
  gepensioneerde badge is een fout, `sameRecipeDays` altijd met `n`. (8) een badge in Geheim is altijd verborgen. (9)
  regels die alleen het log lezen tellen ook kookbeurten van een recept dat niet meer bestaat. (10) een verborgen
  ladder zou 250 eenmalig krijgen in plaats van 50 × niveau (bestaat niet in de catalogus).
- **Open:** §1a.7 zegt dat achter "Geeft: {part}" bij een ladder "op niveau {colour}" komt, maar noemt geen key en geen
  Engelse tekst: niet toegevoegd, graag beslissen vóór 6D-2b. De regel "elk level 1–100 ontgrendelt iets" hoort bij 6D-4a.

## 28 okt (Opus): 6D-1 — XP, levels, pops en level-up
**Besluit Fable (28 okt), zonder reviewlens (weeklimiet 91%; Stijn test zelf):** geaccepteerd: stil bijwerken van `xp.lastSeen`
bij badges uit en het stil voorbereiden bij de start (anders popt de hele historie bij de eerste actie); somregel 600 ms na
de laatste pop, 1,4 s zichtbaar; geen streaktekst bij een streak van 1 met de laatste kookbeurt gisteren; `--gold` in xp.css;
placeholder-type `Unlock` tot 6D-3; de timing-test meet nu de beste van vijf runs in plaats van de mediaan (de limiet van 50 ms blijft).
**Voor de volgende lichte fixer-ronde (morgen):** (a) Home toont twee avatars (begroeting + LevelLine): de LevelLine op Home
krijgt géén eigen avatar; (b) het level-up-venster heeft Sluit twee keer (kop en onderaan): alleen in de kop; (c) **k-verschuiving
bij terugdateren**: een later teruggedatéérde kookbeurt verlaagt de k (hoeveelste keer dit recept) van latere kookbeurten en
daarmee hun XP — dat botst met "nooit iets afpakken". Besluit: k volgt de volgorde van invoer (`loggedAt`, anders `at`), niet
de kookdatum; pins in tests/xp.test.ts die hierdoor verschuiven bijwerken; regelversie blijft 1 (nog niet live geweest).
Live op `main` achter de schakelaar Badges.
**Fixer-ronde 28 okt:** (a), (b), (c) gedaan; pins in tests/xp.test.ts: geen enkele verschoven (geen bestaande test en de 30-jaar-simulatie hebben `loggedAt`, dus invoervolgorde = `at`-volgorde; 1.259.039 XP, 13.430 events, 967.012 XP, levels 100/95/24/29 ongewijzigd), plus nieuwe test "k follows the order of entry" (1133 tests); 30 jaar los 26–35 ms (HEAD 25–33 ms), maar in de volle `npm test` (20 workers) haalt de timing-test de 50 ms niet, op HEAD evenmin (62–87 ms; met `--maxWorkers=4` groen, 38,6 ms).
**Besluit Fable (28 okt):** `npm test` draait met `--maxWorkers=4`: de 50 ms-test van de 30-jaar-simulatie faalde alleen bij
twintig parallelle workers (ook op de oude code), met vier workers 38 ms; de limiet van 50 ms blijft. Nog niet waterdicht bij
terugdateren met een vroegere `at` op een dag die al beloond was (zelfde recept op één dag, dagplafond, rustregel): voor de
Fable-eindcontrole; k zelf volgt nu de invoervolgorde. **Oma** verhuisd naar level 39, level 6 = Tosti-tovenaar (Stijn).
Gebouwd volgens docs/specs/xp-levels.md blok 6D-1 (deel A, het domein, staat al in e2ec454; nu bouwer B app-laag,
bouwer C UI, integrator). Niet gecommit. Alles valt onder de bestaande schakelaar **Badges**: uit = nergens XP, level,
pop of melding. Geen Dexie-versie, geen nieuwe dependency; gate groen (check, 1132 tests, build, build:next, validate:data).
- **XP wordt afgeleid, nooit opgeteld.** src/xp.ts bouwt per lid de feiten (eigen kooklog, eigen foto's via het nieuwe
  `listAllPhotosMeta()` zonder blobs, ingrediëntregels per recept, eigen recepten, verdiende badges als base 50) en
  memoiseert `deriveXp`. Nieuw veld `CookLogEntry.loggedAt` (logCooked vult het); settings `xp.lastSeen` en
  `xp.seenRulesVersion`. `settleXp` draait alleen op de zeven beloningsmomenten (recordCooked, CookScreen.onCooked,
  CookedSheet beoordelen/foto, CookScreen.onPhotoPicked, RecipeScreen.onPhotoFile, EditScreen eigen recept,
  checkNewBadges na een nieuwe badge). Bij het opstarten (`checkRulesVersion`) en na een herstel (`reloadXp`) rekent de
  app stil opnieuw: geen pops, geen venster.
- **Zichtbaar:** op elke profielkaart (Meer → Profielen beheren) "Level 4 · Afwasser", "304 / 352 XP", een kobalt balk en
  "🔥 vandaag gekookt · nog 48 XP tot level 5"; op Home onder de begroeting dezelfde levelregel met avatar en ›
  (vervangt "🏆 Badges x/y"; tik → Profielen). Pops rechtsboven: blauw "+136", goud "+216 · Cooked!", tomaatrood
  "+… · OVERCOOKED!" met schudden (niet bij Confetti uit of minder beweging), bij twee of meer "samen +… XP". Na de
  laatste pop het venster "🎉 Level N!" met de titel (en de note, bv. Oma). Toasts "Genoeg gekookt voor vandaag — morgen
  weer XP.", "Drukke keukenweek! Morgen weer XP." en (eenmalig na een regelwijziging) "De XP-regels zijn vernieuwd…";
  in Gekookt bij **Andere datum** meer dan 7 dagen terug de regel "Langer dan een week geleden: …".
- **Integrator:** `markXpDirty` ook na het hernoemen van een profiel (eigen recepten tellen op auteursnaam) en na het
  weghalen van een foto (RecipeScreen); beide stil, geen beloningsmoment. Alle i18n-keys van §1a–§1e stonden er al.
- **Dev-app (375 px, badges aan, NL en EN), §6b:** 1. nieuw testprofiel, één kook van Afwasmachinezalm: "+216 · Cooked!"
  op 0,9 s, "+52" (badge Eerste hap) 350 ms later, "samen +268 XP", daarna "🎉 Level 4!" Afwasser. 2. kaart en Home als
  hierboven; tik op de Home-regel opent Profielen. 3. hetzelfde recept nog eens: stil; kookbeurt 4 en 5 van de dag half
  (48, 54); de zesde andere: toast dagplafond. 4. de regel verschijnt vanaf 8 dagen terug (7 niet); na Bewaar geen
  kook-pop, wél "+53" omdat die kookbeurt de badge Glutenvrijbuiter gaf (klopt: telt voor badges). 5. sterren achteraf:
  "+5". 6. badges uit: geen balk, geen Home-regel, geen pops, geen badge-rij; weer aan: zelfde stand, geen pops.
  7. alleen `reloadXp()` gedraaid (geen reset): geen pops, zelfde totalen. Regelmelding getest met
  `xp.seenRulesVersion` = 0: toast, setting weer 1, weg na 5 s. EN: "Level 6 · Grandma", "+159 XP in total", "That's
  plenty for today …". 8–10 horen bij 6D-3/6D-4. Geen consolefouten van de app. Testprofiel, zijn elf kookbeurten en de settings
  weer weg/terug zoals ze waren (Stijn: 3 kookbeurten, level 4, 304 XP).
- **Telefoontest:** docs/DEVICE-TEST.md rij 92 (XP en levels) en 93 (eerlijk over 0 XP), NL en EN, na rij 102. Eerlijk
  erbij gezet: wie al eerder kookte, staat meteen hoger (oude kookbeurten tellen mee, stil berekend); een teruggedateerde
  kook kan wél een badge-blokje geven.
- **Graag beslissen (Stijn/Fable):** (1) badges uit: `settleXp` legt de stand toch stil vast en de opstart rekent alle
  profielen stil door (anders popt bij weer aanzetten of na de update ineens de hele geschiedenis); de regelmelding wacht
  tot badges aan staan. (2) de somregel staat 600 ms ná de laatste pop en blijft 1,4 s (andere lezing: hij staat maar
  600 ms). (3) streak 1 met de laatste kookdag gisteren: geen streaktekst ("vandaag gekookt" zou niet kloppen); een eigen
  tekst? (4) Home toont nu twee avatars onder elkaar (begroeting + levelregel, zoals §1b zegt). (5) `--gold` staat in
  xp.css, niet in base.css. (6) het level-up-venster heeft Sluit boven én onder (§1d letterlijk). (7) in een browsertab
  vallen de pops over de browsermelding heen (de app zelf niet). (8) domein (deel A): een teruggedateerde kook van een
  recept dat je daarna nog kookte, schuift de telling k op, dus die latere kookbeurt zakt 10 base (in de test 110 → 99
  XP): XP kan zo een beetje dalen, terwijl §5 zegt "nooit iets afpakken". (9) een XP-wijziging zonder beloningsmoment
  (bv. een klassieker met extra regels via de editor) komt als kleine pop bij het volgende beloningsmoment.
  (10) de 50 ms-test van de 30-jaarrun (tests/xp.test.ts) haalde bij de bouwers één keer 56–69 ms op een drukke pc;
  bij mij twee keer groen.

## 25 okt (Opus): Boodschappen — Leeg de lijst
**Besluit Fable (25 okt):** ook "Elke week"-regels (pins) gaan mee weg bij Leeg de lijst, Ongedaan zet ze terug; de vaste
lijst van 6C wordt de plek voor wat elke week terugkomt en blijft bij een leging staan. Archief van afgevinkte dingen:
docs/IDEAS.md idee 2. Gebouwd in lichte modus (één bouwer + gate, 10 min, 0,26 M tokens). Direct naar `main`.
Stijn wilde tussendoor snel een nieuw lijstje kunnen maken (er stonden nog testdingen op; één voor één inhouden →
Verwijder duurde te lang). Niet gecommit.
- **Knop Leeg de lijst / Clear the list** in de knoppenrij van Boodschappen, direct na **Klaar**; zichtbaar zodra er
  iets op de lijst staat, niet in de winkelstand. In de controlestap (na "Maak de lijst") staat hij onder **Bevestig lijst**.
- **Eén tik, geen vraag vooraf:** alle regels en zelf toegevoegde dingen weg, en de lijst vergeet voor welk weekplan hij
  gemaakt was (`generatedFrom` '', geen `generatedFromAll`, `sharedAt` null). Met een weekplan staat daarna weer de kaart
  met **Maak de lijst**, zonder weekplan de lege tekst. Weekplan, "Heb ik al"-geheugen en instellingen blijven staan.
- **Ongedaan** in de bestaande melding (5 s, "Lijst geleegd" / "List cleared") zet de oude lijst exact terug: regels,
  vinkjes, hashes, "gedeeld om" en `updatedAt`. Wie vanuit de controlestap leegde, komt ook weer in de controlestap.
- Code: `emptiedList` (puur), `clearShoppingList` en `restoreShoppingList` in src/db/repo.ts; knop en `clearAll` in
  src/screens/ShoppingScreen.tsx; `shop.clear` / `shop.cleared` in src/i18n/shopping.ts; test
  tests/shopping-clear.test.ts. Telefoontest: docs/DEVICE-TEST.md rij 102. Het archief van afgevinkte dingen staat
  als idee in docs/IDEAS.md (§2), niet gepland.
- **Graag bevestigen (Stijn):** "elke week"-regels gaan mee weg (ze staan in dezelfde lijst); de "eerder"-suggesties
  in het +-vak komen uit de zelf toegevoegde dingen en zijn na het legen ook weg.

## 24 okt (Opus): 6B blok 6 — keukens wereldwijd (61 keukens, Litouws voor Gabi)
Gebouwd volgens het besluitblok "Blok 6 — keukens wereldwijd" bovenaan docs/specs/labels-categorieen.md (bouwer A
data + domein + import, bouwer B editor, integrator). Niet gecommit. Wat er nu staat:
- **Data:** data/cuisines.json houdt de 18 gewone keukens van §2c ongewijzigd (order 1–18, zonder `rare`) en krijgt
  er 43 **reservekeukens** bij met `"rare": true`, order 19–61, in de volgorde van het besluitblok (Europa,
  Midden-Oosten/Afrika, Azië, Amerika, Oceanië). Ids zijn kleine letters/ASCII (`oekraiens`, `israelisch`), de
  namen hebben een hoofdletter (Oekraïens, Israëlisch), elk land zijn eigen vlag, Caribisch 🇯🇲. Litouws =
  `{ id: "litouws", nl: "Litouws", en: "Lithuanian", flag: "🇱🇹", order: 25, rare: true }`. recipes.json en
  data/review/meta.json zijn niet veranderd: **geen DATA_VERSION-bump**, geen migrate, Dexie blijft v7.
- **Type en validator:** `Cuisine.rare?: boolean`; validate-data meldt een `rare` dat geen true/false is.
- **Filterchips** (Home, Recepten, Week, Kies 7) zijn ongewijzigd: alleen keukens die in recepten voorkomen. Een
  reservekeuken verschijnt daar dus pas als een recept hem heeft.
- **Editor en "Controleer mijn recepten":** de rij Keuken toont "geen", de 18 gewone keukens en elke reservekeuken
  die gekozen is of in een bestaand recept voorkomt. Daaronder een gewone keuzelijst **Andere keuken…** / **Other
  cuisine…** (16 px, 44 px hoog, volle breedte) met alle 43 reservekeukens met vlag, alfabetisch in de UI-taal.
  Kiezen zet die keuken aan (hij verschijnt als groene chip) en de lijst springt terug naar "Andere keuken…".
- **Importprompt:** noemt alleen de 18 gewone ids en zegt daarna "of een ander land als bijvoeglijk naamwoord in
  kleine letters (bijvoorbeeld litouws, peruaans)" / "or another country as a lower-case adjective (for example
  lithuanian, peruvian)". Het plakken kent alle 61: "Lithuanian", "Litouwse", "Litouwen", "Peruvian",
  "Zuid-Afrikaans" … worden de juiste id.

**Keuzes van de bouwers die de spec open liet (graag even bevestigen):** Engelse namen Filipino, Nepalese,
Argentinian, Israeli, Persian; Nederlandse Oekraïens, Israëlisch, Sri Lankaans. Extra woorden bij het plakken:
iraans/iranian/iran → Perzisch, caraïbisch/caraïben → Caribisch, zuid-korea → Koreaans; "jamaica" bewust niets. De
promptzin staat zonder komma achter de lijst ("…, amerikaans of een ander land …"). De keuzelijst verschijnt niet
als er geen reservekeukens zijn. In "Controleer mijn recepten" telt alleen de eigen lijst (eigen en ontvangen) als
"in gebruik"; de editor kijkt naar alle recepten, ook klassiekers met een eigen keuken in hun aanpassing.

**Integrator:** tests/apply-meta.test.ts gebruikte `zuid-afrikaans` als voorbeeld van een onbekende keuken; dat is
nu een echte keuken, dus het voorbeeld is `mongools` geworden. De commentaarregel in src/domain/data.ts en de rij
cuisines.json in data/README.md noemen nu 61 keukens en `rare`. Niet veranderd (de spec zegt er niets over):
`tools/make-batch-inputs.ts buildVocab` zet nu alle 61 keukens in `vocab.cuisines` (het zijn geldige ids).

**Open voor Stijn/Fable:** (1) de bewuste nulls van §2c (Boeuf Stroganoff, Zuid-Afrikaanse gehaktschotel, Noorse
visschotel) hebben nog steeds geen keuken, al bestaan Russisch, Zuid-Afrikaans en Noors nu; de spec wijst ze niet
toe, dus niets toegevoegd. (2) Uitrol: het besluitblok zegt niet of dit direct naar `main` mag; standaard (README
§3a punt 11) eerst `/next/`.

**Gedraaid:** check, test (1084 in 48 bestanden), build, build:next en validate:data zijn groen (0 errors, 61
cuisines; alleen de bekende warnings). Geen nieuwe dependency, geen nieuwe route of setting; één nieuwe i18n-key
`meta.cuisineOther` (NL "Andere keuken…", EN "Other cuisine…").

**Dev-app (375 px, NL en EN, licht en donker):** Recepten toont in de rij Keuken dezelfde 16 keukens als voorheen.
De editor van een eigen recept toont "geen" + 18 chips en de keuzelijst met 43 keukens (NL Argentijns … Zwitsers,
EN Argentinian … Vietnamese). Litouws kiezen → chip "🇱🇹 Litouws" groen; na Bewaar staat "Keuken: 🇱🇹 Litouws" op
de receptpagina en "🇱🇹 Litouws" als laatste chip in de rij Keuken van Recepten (tik → "1 van 218 recepten"). In
een nieuw recept stond Lithuanian toen ook als chip (in gebruik). Terug op "geen" en bewaard → de chip verdwijnt
weer uit de filterrij. Geen horizontaal scrollen, geen consolefouten. Op Windows toont Chrome de vlaggen als twee
letters ("LT"); op telefoons zijn het vlaggen. **DEVICE-TEST:** rij 76 heeft in beide tabellen een stap 7 (editor
→ Andere keuken… → Litouws → chip actief; na Bewaar staat 🇱🇹 Litouws in de rij Keuken van Recepten).

## PAUZE (24 okt) — volgende stap: 6D-1 XP-kern, in lichte modus
Stijn wil op woensdagavond 28 okt kijken wat er van de weeklimiet over is. Stand: Home A+, kookbalk (13K), labels en
categorieën (6B + 13E, zes blokken) en de 20 bijgerechten staan allemaal op `main`; 216 klassiekers, DATA_VERSION 9,
1084 tests. Besluiten van 24 okt (docs/specs/README.md §1 en §3b): **lichte bouwmodus** (bouwers → integrator → één
Opus-correctness-lens → fixer alleen bij bevindingen → Haiku-gate; data-blokken alleen de gate), **XP eerst** (6D-1 →
6D-2 → 6D-3 → 6D-4, daarna 13F, 13D, 6C, 13J, Z), **ambitie 6D omhoog** (avatar zeven lagen × 40–70 onderdelen in
rondes, rijke ontgrendelingen, gouden modus, challenges op level 20 — zie de besluitblokken bovenaan
badges-avatar.md en xp-levels.md), en Stijn reviewt zelf bij het testen (de Fable-eindcontrole kan kleiner; woensdag
bespreken). Later op 24 okt nog gebouwd (lichte modus, 19 min, 0,7 M tokens): **6B blok 6 — keukens wereldwijd**: 61 keukens (18 gewone
+ 43 reserve met `rare: true`, waaronder Litouws voor Gabi), editor met "Andere keuken…", prompt met "of een ander land",
en door Fable drie toewijzingen (Boeuf Stroganoff russisch, Noorse visschotel noors, Zuid-Afrikaanse gehaktschotel
zuid-afrikaans) → **DATA_VERSION 9** (13F wordt 10; README en inbouwen.md aangepast). 1084 tests.
**Vragen voor woensdag:** (1) meerdere keukens per recept? Besluit van 6 okt is één; meer vraagt een lijstveld en raakt
validator, migratie en deellink. (2) Het label `wereld`: 43 recepten dragen het, 28 daarvan hebben nu een keuken; weghalen
raakt data, filters en teksten. (3) Hoe klein mag de Fable-eindcontrole nu Stijn zelf test.
Werkmap: branch `next` = `main`, schoon. Tijdlijn: https://claude.ai/artifact/6LXkS8KpLeqJfkXLYPrg3L.

## 23 okt (Opus): de 20 bijgerechten (13E) — 216 klassiekers
**Besluit Fable (24 okt) over de restpunten:** rij 81 noemt nu "25 bijgerechten" (de twintig nieuwe en de vijf uit 6B); de botsingscontrole in validate-data filtert op `createdAt === SIDES_TIMESTAMP` zodat hij echt kan afgaan — akkoord; `lactosevrij` op de twaalf plantaardige bijgerechten is juist (geen zuivel, dus geen lactose; de dieettabel van §2g was van vóór 6B blok 2); de Kies-sheet toont bijgerechten pas met de chip Bijgerecht of "ook bijgerechten & zoet" — dat is het bedoelde 6B-gedrag. Review: 3 bevindingen (2 echte), alle verwerkt; gate groen (1082 tests). Uitrol: direct naar `main`.
Gebouwd volgens docs/specs/bijgerechten.md (hele blok, bouwers A data, B pijplijn en tests, C zoeken en
planner-test, integrator). Niet gecommit. Volgens §4 en §8 vraag 2 mag dit direct naar `main` (eerst `/next/`
mag ook). Na de commit en deploy staan er **216 klassiekers** in de app: de 196 uit Recepten2 plus 20 nieuwe,
tweetalige bijgerechten in de categorie **Bijgerecht**, van Stokbrood met kruidenboter tot Focaccia met
rozemarijn, met Engelse tekst die door een mens is geschreven (`text.en = 'human'`, dus geen hint
"machinevertaling"). **`DATA_VERSION` is 8**: elke telefoon laadt de bundel één keer opnieuw, en favorieten,
kooklog, overrides en instellingen blijven staan. Dexie blijft v7. Er zijn geen nieuwe i18n-keys, geen CSS en
geen dependency; landing.ts, sw.ts, token.ts, planner.ts, PickSheet.tsx, WeekScreen.tsx en HomeScreen.tsx zijn
niet aangeraakt.

Hoe de 20 erin komen:
- Bronbestand `data/source/bijgerechten.json` (schema `sides-1`, de blokken van §2g letterlijk) en
  `tools/sides.ts` (`checkSides`, `sidesToRecipes`). `npm run migrate` zet ze na `applyReview` en vóór
  `applyMeta` en `applyDerivedTags`. Uitvoer: `216 recipes (216 unique ids), 2010 ingredient lines + 17
  headers`, `dataVersion 8`, 20 nieuwe `goesWith`-regels en 75 recepten met een keuken. Vier bijgerechten hebben een keuken
  via meta.json: tzatziki grieks, guacamole mexicaans, focaccia italiaans, couscous marokkaans.
- De 196 bestaande recepten zijn inhoudelijk ongewijzigd. `tests/parser.golden.json` ging van 1377 naar
  **1443** regels; er zijn alleen 66 regels bijgekomen en geen bestaande veranderd. `validate:data` meldt
  "20 side dishes, 127 lines" en 0 errors. `measure-parse` geeft identieke uitvoer.
- **Gedraaid:** check, test (1082 tests in 48 bestanden), build, build:next, validate:data en migrate. Alles
  is groen.
- Badges "Het hele boek" en "Halverwege het boek" tellen nu tot **216/108**.
- Zoeken: "patat", "friet" en "frietjes" vinden Ovenfrietjes, "koolsalade" en "koolsla" vinden Coleslaw.
- Kies 7, Verras me, 🎲 en de Home-dobbelsteen kiezen de 20 niet. Dat komt door het bestaande filter
  `mainOnly` van 6B.

**Dev-app (375 px, NL en EN), §6d nagelopen:**
- §6d.1: chip Bijgerecht geeft een platte A–Z-lijst met 25 recepten (20 nieuw + 5 uit 6B). In het
  Nederlands loopt die van Aardappelpartjes tot Worteltjes, in het Engels van Baguette with herb butter tot
  Tzatziki. "patat" vindt Ovenfrietjes, "koolsalade" vindt Coleslaw, "sesame" vindt Gestoomde broccoli onder
  "Met dit ingrediënt".
- §6d.2: Knoflookbrood heeft 6 regels, een timerchip ⏱ 10 min en onder "Bij dit gerecht" Klassieke lasagne,
  Penne all’ arrabbiata en Spaghetti Bolognese. Bij de bolognese staat Knoflookbrood terug.
- §6d.3: in Rode kool met appel is in de kookstand "rode kool" groen in stap 2 (tik geeft "(1)"), en stap 3
  heeft ⏱ 45 min.
- §6d.4: Witte rijst voor 2 personen geeft 150 g basmatirijst en 225 ml water.
- §6d.5: Verras me drie keer, 🎲 vijf keer en de Home-dobbelsteen tien keer gaven nooit een bijgerecht. In
  de Kies-sheet met chip Bijgerecht gaf Verras me · 7 alleen bijgerechten. In het Engels gaf Surprise me ook
  geen bijgerecht.
- §6d.8: de badges tonen …/216 en …/108.
- §6d.9: een geplakte deellink van Knoflookbrood geeft "Heb je al".
- §6d.6 is met `aggregate` + `groupByAisle` in Node nagerekend, niet in de app, omdat dat de
  dev-boodschappenlijst zou overschrijven. Uitkomst: "5 teentjes knoflook" is samengevoegd, peterselie
  blijft twee regels, en water staat onder Overig.
- §6d.7 (back-up maken en terugzetten) is niet gedaan, want daarvoor moet een bestand worden gedownload en
  geüpload. Volgens de code reizen builtins niet mee en zet `ensureBuiltins` ze terug.

DEVICE-TEST rij 81 staat erin, in NL en EN. Eén knopnaam is aangepast (§5 punt 11): in stap 6 stond
"**Kies 7**", nu "**+ Kies meer**" / "**+ Pick more**". Na stap 5 staan er al zeven gerechten in de week en
dan toont de app die knop in plaats van "Kies 7".

**Open voor Fable/Stijn:**
1. De dieettabel van §2g is geschreven vóór lactosevrij (6B blok 2). `applyDerivedTags` zet nu op 12
   bijgerechten ook `lactosevrij`: de 11 vegan bijgerechten en de groene salade. De `DERIVED`-tabel in
   tests/sides.test.ts heeft die erbij gekregen (§5: "de tabel in de test bijwerken, niet de data").
   Graag bevestigen.
2. Rij 81, uitkomst 2, zegt "twintig bijgerechten" / "twenty side dishes". Met 6B toont de chip er 25. De
   eerste en laatste naam kloppen wel. De tekst is volgens §5 punt 11 letterlijk gelaten (ook na de review).
   Fable kiest: (a) "Je ziet 25 bijgerechten, …" / "You see 25 side dishes, …", of (b) "Je ziet 25
   bijgerechten, waaronder de twintig nieuwe, …" / "You see 25 side dishes, the twenty new ones among
   them, …". Tot dan kan een tester stap 2 ten onrechte als fout melden.
3. §1 zegt dat de bijgerechten zonder chip in de lijst van de Kies-N-sheet staan. In de app van 6B gebruikt
   die lijst ook `mainOnly`: ze verschijnen pas met de chip Bijgerecht of met "ook bijgerechten & zoet". Dat
   is 6B-gedrag en hier niet veranderd.
4. De chip in de Kies-sheet is hetzelfde filter als op de Week-pagina. Na rij 81 stap 6 staat Bijgerecht dus
   nog aan, en geeft Verras me op de Week-pagina bijgerechten tot je de chip uitzet. Ook dat is bestaand
   6B-gedrag.
5. Bekende beperking (§1 Delen): een telefoon zonder deze update zegt bij een gedeeld bijgerecht "Nieuw" en
   bewaart een kopie onder het `b:`-id. Na de update overschaduwt die kopie het ingebouwde recept. Dat wordt
   opgeruimd in 13F blok 3; tot dan eerst beide telefoons bijwerken.
6. Bijwerking van de bestaande prefixregel (`termVariants`): "kool" vindt nu ook Coleslaw, en "frie",
   "frit", "pata" en "chip" vallen nu onder de friet-groep.
7. Klein, en niet van dit blok:
   - In het Engels staat achter "50 g grated cheese (optional)" de bestaande uitleg van het woordenboek over
     kaas.
   - Op de boodschappenlijst staat de 7 g peterselie van de bolognese als "5 g", door de afronding van
     `roundForDisplay`.
   - De deellink in de dev-server begint met `http://localhost:5173/#r=`, zonder `/recepten/`.
8. Afwijking van de letterlijke code in §2d (review, fixer): `validate:data` haalt nu alleen de gegenereerde
   bijgerechten (`createdAt === SIDES_TIMESTAMP`) uit de klassiekers, niet elk recept met een id uit het
   sides-bestand. Met het filter op ids viel een klassieker met hetzelfde id weg en vuurde de botsingsregel
   nooit; zo doet hij wat §2d wil ("zo blijft de botsingsregel werken").
9. In de werkmap stond al een niet-gecommitte wijziging in docs/specs/README.md (de besluiten van Stijn van
   23 okt). Die komt niet van deze run en is zo gelaten. Bouwer B heeft in data/README.md ook de ontbrekende
   regel "version 7 = …" toegevoegd.

## 23 okt (Opus): 6B blok 5 — editor Labels en prompt ontbrekende ingrediënten
**Besluit Fable (23 okt) over de restpunten:** (1) een nieuwe entry uit het AI-antwoord is vegetarisch tenzij het schap `vlees-vis` is, en altijd vegetarisch bij "vegan: ja" (geen nieuw promptveld); (2) een eigen entry met dezelfde Nederlandse en Engelse naam (csipetke, pesto) telt als compleet zodra schap én de drie vlaggen zijn ingevuld, zodat de kaart "Niets aan te vullen" kan bereiken; een lege Engelse naam blijft ontbreken; (3) een niet-gekoppelde regel waarvan de naam inmiddels bekend is, blijft buiten telling en prompt (geen dubbele entries; koppelen gebeurt bij het eerstvolgende bewerken van het recept); (4) de M-nummers zijn vastgelegd op het moment van kopiëren (fixer) en een twijfelantwoord ("no idea", "n.v.t.") telt nooit als nee. Keuzes van bouwers en integrator akkoord (rij 79–80 aangepast aan de echte app). Besluit 1 en 2 doorgevoerd in een aparte fixer-run; gate groen. Uitrol: direct naar `main`. **Hiermee is 6B+13E (labels-categorieen.md) helemaal gebouwd.**
Gebouwd volgens docs/specs/labels-categorieen.md §1e, §1f en §3 blok 5 (bouwer A domein, bouwer B editor, bouwer C
woordenboek, integrator). Niet gecommit. Volgens §4 mag dit blok direct naar `main` (geen deelformaat, geen data).
Wat er nu staat:
- **Editor:** categorie, keuken en dieet & labels staan in een eigen laatste kaart **Labels** (`meta.title`), na de
  vertaalkaart en direct boven de onderste Bewaar. Bovenaan de kaart staat de nieuwe uitlegregel `meta.kindsHint`
  (Categorie · Keuken · Dieet & labels; die regel staat ook in Controleer mijn recepten). Voorstel en Overnemen werken
  als voorheen; een keuken wordt nooit voorgesteld. De bestaande regel "Voorstel op basis van naam …" staat onder de
  rijen in de kaart. Nog steeds één formulier, geen wizard, geen route.
- **Woordenboek:** in de standaardweergave (geen zoekterm, geen schapfilter), onder Opruimen, de kaart **Ontbrekende
  gegevens aanvullen met AI**: telregel, "Eerst deze 40 …" boven 40, de prompt in een zichtbaar vak (iPhone: zelf
  selecteren) plus Kopieer, **Plak antwoord** → gewoon tekstvak → **Bekijk voorstel** → MissingSheet (SheetPortal,
  Annuleer en Zet in woordenboek bovenaan, wegvegen/Escape/ernaast tikken bewaart niets). Bij 0 alleen "Niets aan te
  vullen …". Bewaren schrijft via `saveUserIngredient` en `linkUserRecipeLine` (alleen `ing`; raw blijft staan), daarna
  `reloadDictionary()` en de snack "{updated} aangevuld, {created} nieuw, {linked} regels gekoppeld".
- **Domein:** het nieuwe src/domain/dictionary-prompt.ts (`collectMissing`, `buildMissingPrompt`,
  `parseMissingAnswer`, `planMissingAnswer`) volgt de besluiten van de kritische lezer: `en` ontbreekt als `en.one`
  gelijk is aan `nl.one` (hoofdletterongevoelig), `nl` nooit; schap `overig` telt als ontbrekend; een vlag ontbreekt
  alleen als hij afwezig is. "misschien" = `false` + `…Unsure`; een onbekend schap laat het schap staan; een ingevuld
  veld wordt nooit overschreven; een nieuwe entry alleen met nl én en. Lactose streng met regel H1 (vegan ⇒ lactose
  false zonder twijfel; vegan ja + lactose ja houdt de lactose en laat vegan leeg). 28 tests in
  tests/dictionary-prompt.test.ts (alle gevallen van §6a); de prompt van het voorbeeld in §1f komt er letterlijk uit.

**Integrator:** de twee keys van bouwer B toegevoegd in src/i18n/edit.ts, letterlijk uit §1e: `meta.title`
("Labels" / "Labels") en de nieuwe tekst van `meta.kindsHint` (NL en EN). Verder geen code gerepareerd.
**Gedraaid:** check, test (1046 in 47 bestanden), build, build:next en validate:data groen (0 errors, alleen de
bekende swap-warnings). Geen nieuwe dependency; Dexie blijft v7; `DATA_VERSION` blijft 7; landing.ts, sw.ts en
token.ts niet aangeraakt.

**Dev-app (375 px, NL en EN, ook donker), §6c 10–11 nagelopen:** #/add: volgorde naam … serveertip, vertaalkaart,
Labels, Bewaar; in de kaart de uitlegregel, Categorie (met de vier nieuwe), Keuken (geen + 18) en Dieet & labels.
Met AI: de prompt heeft `Keuken:`, lactosevrij en bijgerecht; een geplakt antwoord met "Keuken: italiaans" zette
pasta, 🇮🇹 Italiaans en de labels aan, met "Categorie, keuken en labels overgenomen uit de tekst.". In het Engels
"Labels" en "Category: one per recipe … Cuisine: one …". Woordenboek: eigen ingrediënt "csipetke" gemaakt via
+ Nieuw ingrediënt (Engels werd ook "csipetke", zoals de ⚠ zegt) → telregel 2 (er stond al een eigen "testzuivel"),
prompt met `M1. nl: csipetke | en: ? | schap: ? …`, Kopieer → "Gekopieerd ✓", één met de hand geschreven M-regel in
een codeblok → venster met Annuleer / Bekijk voorstel / Zet in woordenboek en "csipetke: Engels, schap, vegan,
gluten, lactose aanvullen" (aangevinkt) → snack **"1 aangevuld, 0 nieuw, 0 regels gekoppeld"**; csipetke heeft daarna
Engels "pinched noodle", schap Pasta, rijst & granen, bevat gluten, lactosevrij; telregel 1. Rommel plakken (EN) →
"I cannot read the answer …" met Add to dictionary uit; Escape sluit zonder bewaren, het geplakte blijft staan.
Geen horizontale scroll, geen consolefouten. Het testingrediënt "csipetke" staat nog in de dev-database van het
browserpaneel (Verwijder vraagt om een bevestigingsvenster dat ik daar niet kan beantwoorden); "testzuivel" stond er al.

DEVICE-TEST rijen 79 en 80 staan in beide tabellen (NL en EN), na rij 78. Aanvullingen op de tekst van §6d, omdat de
app zo werkt: rij 79 stap 4 noemt **Plak van klembord**, dan **Vul in** (de melding komt pas na Vul in); rij 80 stap 2
zegt het zoekvak eerst leeg te maken (na + Nieuw ingrediënt staat de naam in het zoekvak en is de kaart verborgen);
de ⚠-feitencheck staat als "Goed 1" in gewone taal; bij de snack staat dat de getallen hoger zijn als er meer regels
waren; en de open vraag hieronder (punt 1) staat er als waarschuwing bij.

**Review (fixer, 23 okt):** gerepareerd zijn ja/nee lezen (alleen het hele woord telt; "no idea", "N/B", "n.v.t.",
"nee/misschien" en losse letters j/n/y blijven "?", dus nooit een zekere glutenvrij- of lactosevrij-claim op
twijfel), Engelse regels (punt 5) en de nummers (punt 4). Punten 2 en 3 hieronder zijn bevestigd maar vragen een
keuze. tests/dictionary-prompt.test.ts heeft nu 34 tests.

**Open (niet door de spec beslist; vraag voor Stijn of Fable):**
1. Een Engelse naam die gelijk is aan de Nederlandse (csipetke, pesto, pizza …) telt door het besluit van de kritische
   lezer nooit als ingevuld: zo'n eigen ingrediënt komt bij elke prompt terug met `en: ?` en de kaart haalt nooit
   "Niets aan te vullen". Een AI-antwoord met dezelfde naam telt ook niet als aanvulling. Er is geen veld om "zelfde
   naam, bevestigd" vast te leggen (en een nieuw veld mag niet, README §4.2). Keuze nodig.
2. **Onware dieetclaim (review bevestigd, niet gerepareerd: keuze nodig).** Een nieuwe entry uit het AI-antwoord
   krijgt de standaardwaarden van het formulier "Nieuw ingrediënt": eenheid `stuk`, geen basisvoorraad en
   **`veg: true`**, ook bij "vegan: nee" en schap `vlees-vis`. Een recept met zo'n regel was "vegetarisch, onzeker" en
   wordt na het koppelen zeker vegetarisch (de chip Vegetarisch toont het). In het formulier ziet de gebruiker het
   vinkje, hier niet. Een veld `vega:` in de prompt mag niet (vast formaat, §5 punt 9) en "vegetarisch onbekend" kan
   het model niet uitdrukken (`veg` is verplicht, diet.ts kent geen onbekend). Twee opties: **(a)** `veg` volgt het
   antwoord: alleen `true` bij "vegan: ja", anders `false` (nooit een vegetarisch-claim op een gok; kaas, ei en melk
   heten dan niet-vegetarisch tot iemand het vinkje zet); **(b)** standaard vegetarisch houden, maar het voorstelvenster
   toont "vegetarisch" per nieuwe regel zodat je het ziet en kunt uitzetten (nieuwe UI-tekst, staat niet in §1f).
3. **Regel blijft onherkend (review bevestigd, niet gerepareerd: keuze nodig).** Een niet-gekoppelde regel waarvan het
   woordenboek de naam al kent (bv. een eigen ingrediënt dat na het recept is gemaakt, of een woordenboek-update) komt
   niet in de telling en niet in de prompt. Het contract van §3 noemt maar twee soorten regels om over te slaan
   (≤ 2 tekens en kopregels), en bij 0 zegt de kaart "alle regels zijn herkend", wat dan niet klopt. Twee opties:
   **(a)** letterlijk het contract: de regel komt in telling en prompt en wordt een nieuwe entry (een dubbele, die
   Opruimen daarna voorstelt samen te voegen); **(b)** de regel komt in de telling en wordt bij "Zet in woordenboek"
   gekoppeld aan de bestaande entry, zonder AI (een rijtekst daarvoor staat niet in §1f).
4. ~~De nummers worden live berekend~~ **Gerepareerd na de review:** kopiëren (of het promptvak selecteren) legt de
   items van die prompt vast. Het antwoord wordt daartegen gelezen, bijgewerkt naar het woordenboek van nu
   (`refreshMissingItems`): een eigen ingrediënt dat tussendoor is aangevuld wordt niet overschreven, en een gewist
   ingrediënt of een regel die intussen bekend is, wordt overgeslagen. Daarnaast is het antwoord zelf een controle.
   Een regel waarvan de ingevulde naam (`nl:`, bij een Engelse regel `en:`) een ander ingrediënt noemt, wordt
   overgeslagen met "M{n}: niet te lezen, overgeslagen". Het enkelvoud van de naam telt als dezelfde naam
   ("sultana" bij "sultana's").
5. Geeft de AI een Engelse naam die al een andere entry is, dan komt er toch een nieuwe entry; Opruimen toont de
   dubbele daarna. **Gerepareerd na de review:** een regel met alleen Engelse tekst houdt zijn naam als Engelse naam;
   de prompt vraagt dan `nl: ? | en: <naam>`, en de Nederlandse naam komt uit het antwoord (invariant 3). Nog een
   kleine keuze: de ingevulde naam van een regel blijft zoals hij er staat, ook als de AI hem naar het enkelvoud
   zet ("chorizo sausages" blijft de Engelse naam; zo staat het in "Verander niets wat al is ingevuld").
6. Keuzes van de bouwers: niet-herkende regels alfabetisch; een eigen entry met een onbekend schap-id (niet
   `overig`) telt als ingevuld; de Engelse prompttekst is van bouwer A ("EN analoog"); zes extra keys
   `dict.missingField.*` voor de {fields}-woorden (teksten uit §1f); de kop van het venster is "Bekijk voorstel"
   (`dict.missingReview`), op 360 px over twee regels; kopiëren mislukt → `edit.copyFailed`, aria van het promptvak →
   `edit.promptText`; "niet te lezen" staat in het venster; na Annuleer blijft het antwoord in het vak; vlak voor het
   koppelen worden de regels opnieuw gelezen (een regel die intussen gekoppeld of weg is, telt niet mee in {linked});
   `edit.invalidHint` staat (alleen bij een ongeldig formulier) tussen de kaart Labels en Bewaar.

## 23 okt (Opus): 6B blok 4 — categorieën en + bijgerecht
**Besluit Fable (23 okt) over de restpunten:** Boodschappen telt voortaan alleen hoofdgerechten ("Weekplan: N gerechten" en de titel van de gedeelde lijst), zoals Week, de #w=-melding en In & uit; de bijgerechtregels tellen gewoon mee in de lijst zelf. Keuzes van bouwers A, B en C akkoord: SideSheet met Sluit in de kop; pick.all telt niet mee in "filters (n)"; een `of` naar het eigen recept wordt genegeerd; een bijgerecht zonder hoofdgerecht reist als los gerecht; een ontvangen bijgerecht onder een hoofdgerecht dat al in het plan staat wordt een los gerecht; In & uit toont een bijgerecht ingesprongen zonder eigen personen; precies vijf hercategorisaties (geen klassieker naar nagerecht/gebak/ontbijt-lunch tot Stijn dat wil). Nog open voor later (geen bug): "+ Deze week" op een recept dat al als bijgerecht in de week staat voegt niets toe. Review: 4 echte bevindingen, alle verwerkt (Gekookt vinkt bijgerechten mee; Vanavond-kaart alleen hoofdgerechten; In & uit ingesprongen; telling Boodschappen). Gate groen (1018 tests). Uitrol: direct naar `main` (besluit Stijn 23 okt: geen telefoonronde; de spec wilde dit blok eerst op /next/).
Gebouwd volgens docs/specs/labels-categorieen.md §1c, §1d, §2d, §2e en §3 blok 4 (bouwer A data + domein,
bouwer B repo + Week-UI, bouwer C ontvangst van een weekplan, integrator). Niet gecommit. **Uitrol: eerst
`/next/`** (`npm run build:next`); Stijn (Android) en Gabi (iPhone) lopen DEVICE-TEST 77–78, daarna `main`.
Wat er nu staat:
- **Data:** data/categories.json heeft Nagerecht 11, Gebak 12, Bijgerecht 13, Ontbijt & lunch 14; Overig is 15
  (laatste). data/review/meta.json kreeg `category` (precies de vijf bijgerechten van §2e) en `goesWith`
  (polenta → ratatouille). `DATA_VERSION` is 7; recipes.json verschilt alleen in die vijf categorieën, de goesWith
  van de polenta en `dataVersion`/`generatedAt`. Overig houdt 12 recepten. Geen klassieker in nagerecht, gebak of
  ontbijt-lunch. Plank-iconen 🍨 🍰 🥖 🥪.
- **Alleen hoofdgerechten in de kiezers:** `NON_MAIN_CATEGORIES`, `isMainDish` en `excludeNonMain` in
  src/domain/planner.ts. Kies 7, Verras me, de 🎲 per slot, Verras me in het Kies-venster en de Home-dobbelsteen
  gebruiken `applyPickFilter(…, { mainOnly: true })`. De chip **ook bijgerechten & zoet** staat direct na het × (Week,
  Kies-venster, Home-filters), niet op Recepten. Een aangezette categoriechip Bijgerecht/Nagerecht/… telt als "ja".
  Onder de Week-chips staat "Alleen hoofdgerechten, tenzij …".
- **+ bijgerecht:** een bijgerecht is een eigen PlanItem met `sideOf`. Het SideSheet (SheetPortal) heeft "Past erbij"
  (goesWith in beide richtingen) en "Alle bijgerechten"; één tik voegt toe en sluit. In de lijst: ingesprongen
  "↳ naam" met alleen een ×. Cascades in src/db/repo.ts: personen, gekookt (aan én uit) en × volgen de hoofd;
  🎲 en Verras me op de hoofd halen de bijgerechten weg; `savePlan` laat een wees-`sideOf` vallen. Samenvatting
  "N gerechten · M bijgerechten"; "n van N gekookt" en de Home-weekkaart tellen alleen hoofdgerechten.
- **Delen `#w=`:** `of` = recept-id van de hoofd; een bijgerecht van een gekookte hoofd reist niet mee; `v` blijft 2.
  `planDishCount` en de Inbox-kop tellen alleen hoofdgerechten. Nieuw bevroren token `FROZEN_TOKEN_W_SIDE` (+ fflate),
  één keer gemaakt; de oude tokens zijn byte voor byte gelijk. Ontvangen: het nieuwe src/domain/plan-import.ts
  (`planItemsFromShare`, `sharedDishCount`) hangt een bijgerecht onder het item dat in díe overname voor zijn hoofd
  is gemaakt, anders wordt het een los gerecht (18 tests in tests/plan-import.test.ts).
- **Importprompt:** `CATEGORY_WORDS` kent de vier; 'bake' blijft oven, 'taart' blijft hartige-taart, overig staat
  als laatste in de prompt.

**Gedraaid:** check, test (1007 in 45 bestanden), build, build:next en validate:data zijn groen (0 errors, alleen
de bekende warnings). gen-golden ongewijzigd. Geen nieuwe dependency; Dexie blijft v7; landing.ts, sw.ts, token.ts,
boot.ts en aggregate.ts zijn niet aangeraakt. De integrator hoefde geen code te repareren of keys toe te voegen:
alle 11 keys van §1c/§1d staan letterlijk in src/i18n/week.ts (NL en EN).

**Dev-app (375 px, NL en EN, donker en licht), §6c 7–9 nagelopen:**
- Week leeg → Verras me, daarna nog tien keer Verras me en vijf keer 🎲: 72 verschillende gerechten, geen enkel
  bijgerecht. Kies-venster: chip Bijgerecht geeft precies de vijf; × → "ook bijgerechten & zoet" → 198 i.p.v. 193
  rijen, "naan" vindt Naanbrood. Home-plank: "Bijgerecht 5", Overig als laatste. Recepten: geen schakelchip,
  Naanbrood is gewoon te vinden.
- Kabeljauw → + bijgerecht: het venster heet "Bijgerecht bij Kabeljauw met notencrumble", Past erbij = de drie,
  Alle bijgerechten = Naanbrood en Polenta; de onderkant zit tegen de schermrand. Aardappelpuree → "↳"-rij,
  "1 gerecht · 1 bijgerecht"; opnieuw openen toont "staat erbij" (uitgegrijsd). Personen 4→6: het bijgerecht volgt;
  de lijst geeft 750 g aardappelen (500 g voor 4) met als bron Aardappelpuree. Tweede bijgerecht erbij → balk
  "Weekplan gewijzigd" → Bijwerken → de salsaregels komen erbij. Gekookt aan/uit: beide bijgerechten volgen en
  "+ bijgerecht" verdwijnt bij een gekookt slot. 🎲 op de kabeljauw: nieuw gerecht, bijgerechten weg. × op een hoofd
  met bijgerecht: beide weg.
- Deel weekplan → Kopieer: "Weekplan van Stijn: 1 gerecht"; het token heeft `of` op beide bijgerechten. Geplakt in
  In & uit: kop "1 gerecht"; na Overnemen staan in Week beide bijgerechten ingesprongen onder de kabeljauw. De live
  app (oude versie) heb ik niet geprobeerd: die stond in het browserpaneel op het welkomstformulier en daar vul ik
  niets in. De oude `parseEnvelope` las alleen `rid`/`srv`, dus een oudere app toont het bijgerecht als los gerecht.
- Engels: "+ side dish", "Side dish for Cod with nut crumble", "Goes with it", "All side dishes", "1 dish · 1 side
  dish", "sides & sweet too", de hint en de aria "Remove side dish" kloppen. Alles past op 375 px; niets ingekort.

DEVICE-TEST rijen 77 en 78 staan in beide tabellen (NL en EN), na rij 76. Eén aanvulling in rij 78 stap 6: de balk
"Weekplan gewijzigd" verschijnt alleen als er al een lijst gemaakt was; anders staat er "Nog geen lijst voor dit
weekplan." en tik je op **Maak de lijst** (zo was het in de dev-app).

**Na de review gerepareerd (fixer):** punt 1, 2 en de eerste helft van 4 hieronder, omdat §1c/§1d ze beslissen
("gekookt volgt het hoofdgerecht", "N gerechten" = hoofdgerechten, §6c punt 9 "ingesprongen"). (a) "Gekookt!" in de
kookstand en "✓ Gekookt" van vandaag op de receptpagina (`markRecipeCookedInPlan`) vinken nu ook de bijgerechten
onder dat recept af (pure kern `cookRecipeInPlanItems` in src/db/repo.ts, tests/plan-cooked.test.ts); een bijgerecht
dat je los kookt, vinkt alleen zichzelf af. (b) Vanavond op Home kijkt in plan-modus alleen naar hoofdgerechten
(`mainItems`): geen bijgerecht als "Vanavond" of via "🎲 Iets anders", "nog N te gaan" telt hoofdgerechten; de
dobbelsteenpool houdt het hele plan. (c) In & uit zet een ontvangen bijgerecht ingesprongen met "↳" en zonder eigen
"N pers." onder zijn hoofdgerecht (`sharedPlanRows` in src/domain/plan-import.ts, 5 tests; CSS in
src/styles/shopping.css bij `.inbox-plan`). Een bijgerecht waarvan de hoofd niet in het plan zit, blijft een gewone
rij.

**Open (niet door de spec beslist; vraag voor Stijn of Fable):**
1. ~~Vanavond op Home telt bijgerechten mee~~ — gerepareerd, zie hierboven.
2. ~~In & uit toont een ontvangen bijgerecht als gewone rij~~ — gerepareerd, zie hierboven.
3. Boodschappen zegt "Weekplan: 3 gerechten" bij 1 hoofd + 2 bijgerechten (telt alle items), ook in de titel van de
   gedeelde lijst. §1d: "Niets nieuws in het lijstscherm", dus zo gelaten. Keuze: (a) alleen hoofdgerechten tellen
   (`mainItems(plan.items)` in ShoppingScreen.tsx, gelijk aan Week, `#w=` en In & uit), of (b) zo laten (elk
   ongekookt item is een bron van de lijst).
4. ~~"Gekookt!" in de kookstand vinkt de bijgerechten niet mee af~~ — gerepareerd, zie hierboven. Nog open: "+ Deze
   week" op een recept dat al als bijgerecht in de week staat, voegt niets toe.
5. Toevoegen (append) in In & uit, als het hoofdrecept al in je plan staat: het bijgerecht wordt een los gerecht
   (of wordt overgeslagen als dat recept er al staat); het hangt niet onder het bestaande item. Dat volgt §3 ("het
   nieuw gemaakte item"). Toevoegen leest en bewaart het plan nu zonder transactie (`updatePlan` is privé in
   repo.ts); een gelijktijdige wijziging uit een tweede tabblad zou verloren gaan.
6. De meldingen "Weekplan overgenomen/toegevoegd: {n} gerechten" tellen nu alleen hoofdgerechten. (Al van vóór dit
   blok: bij één gerecht staat er "1 gerechten".)
7. Keuzes van bouwer B: het SideSheet heeft rechts de knop **Sluit** in plaats van "×" (README §1a wint van §1d);
   `pick.all` telt niet mee in "filters (n)" en het × wist hem ook; "+ bijgerecht" staat onder de bijgerecht-rijen;
   de hint staat er altijd; zoeken zonder treffers geeft "Niets gevonden."; Verras me ziet bijgerechten niet als
   eigen slot, en een vegetarisch bijgerecht telt mee voor "≥ 1 vegetarisch".
8. Keuzes van bouwer A: een `of` gelijk aan de eigen `rid` wordt genegeerd; een bijgerecht waarvan de hoofd niet
   meer in het plan staat, reist als los gerecht. Twee bestaande tests in tests/photo-import.test.ts zijn aangepast,
   omdat 'Dessert' nu nagerecht is (het voorbeeld "Categorie: Toetje" werd "Categorie: Tussendoortje").

## 23 okt (Opus): 6B blok 3 — keukens
**Besluit Fable (23 okt) over de restpunten:** de keuken van een klassieker gaat in de aanpassingslaag (override-patch), zoals de categorie — akkoord; rij 76 herschreven naar het Home A+-scherm — akkoord; `inbox.field.metaHint` noemt nu ook "keuken" / "cuisine"; een wijziging van alleen de keuken (of alleen categorie/labels) telt bij ontvangst niet als nieuwe versie — dat blijft zo (de vingerafdruk is bevroren, README §5 punt 8; de keuken komt mee met de eerstvolgende inhoudelijke wijziging); de fixer raakte src/domain/merge.ts en tests/merge.test.ts buiten de blokverdeling, terecht (keuken reist mee in 'meta'). Voor de eindcontrole: het doc-commentaar bij `mergeRecipeFields` belooft dat onbekende sleutels van de ander met 'meta' meekomen, de code kopieert alleen de genoemde velden. Review: 3 bevindingen bevestigd en verwerkt; gate groen (963 tests). Uitrol: direct naar `main`.
Gebouwd volgens docs/specs/labels-categorieen.md §1b, §2c, §2e en §3 blok 3 (bouwer A data + domein + tools,
bouwer B UI, integrator). Volgens §4 mag het direct naar `main`. Niet gecommit. Wat er nu staat:
- **Data:** data/cuisines.json bevat precies de 18 keukens van §2c (teken voor teken gelijk aan het specblok).
  data/review/meta.json heeft alleen het deel `cuisine`, met precies de 71 toewijzingen van §2c: italiaans 22,
  hollands 16, spaans 6, indonesisch 4, frans 3, indiaas 3, mexicaans 3, grieks 2, hongaars 2, marokkaans 2,
  chinees 2, japans 2 en portugees, brits, thais, amerikaans elk 1. Midden-Oosters en Surinaams hebben er 0. De
  bewuste nulls (Boeuf Stroganoff, de Nederlands-Italiaanse pasta's …) hebben geen keuken.
- **Migratie:** het nieuwe tools/apply-meta.ts draait in `migrate()` na `applyReview` en vóór `applyDerivedTags`,
  en ook in `apply-llm-batch --apply all`. Een onbekend id stopt de migratie. `DATA_VERSION` is 6. recipes.json
  verschilt alleen in 71 regels `"cuisine"` (direct na `category`), plus `dataVersion`/`generatedAt`.
- **Woordenboek en validator:** `Dictionary.cuisines` (op volgorde) en `dict.cuisine(id)`. `toData()` en
  `refsFromData` kennen de keukens, dus ze verdwijnen niet bij eigen ingrediënten. De validator controleert
  cuisines.json (id, nl, en, vlag, volgorde) en `cuisine` per recept (leeg, null of een bekend id).
- **Filter:** de rij **Keuken** staat tussen Dieet en de gewone chips op Home (Vanavond-filters), Recepten, beide
  Week-filters en in het Kies-venster. Je ziet alleen keukens die in de lijst voorkomen, in de volgorde van de data.
  Meerdere aan = OF, samen met de rest = EN. Het × wist ze mee. Het bewaarde filter krijgt `cuisines` alleen als
  er een aan staat.
- **Receptpagina:** naast de categorie staat "🇮🇹 Italiaans" (met een verborgen label "Keuken"). Bij een eigen of
  ontvangen recept opent een tik de editor; bij een klassieker is het gewone tekst.
- **Editor en "Controleer mijn recepten":** een rij **Keuken** met "geen" plus de 18 keukens, één tegelijk. Nog
  een keer tikken zet "geen" terug. Een keuken wordt nooit voorgesteld.
- **Importprompt:** de voorbeeldblokken hebben `Keuken: italiaans` / `Cuisine: italian`, plus de regel "alleen als
  het gerecht echt uit die keuken komt". Een geplakt AI-antwoord vult de keukenchip in, met de melding "Categorie,
  keuken en labels overgenomen uit de tekst." Plakken van websitetekst raadt geen keuken.
- **Zoeken:** een recept waarvan de keuken op de zoekterm past, komt onder **Categorie**, ook als een ingrediënt
  ook past. Zo staat Spaghetti Bolognese bij "italiaans" onder Categorie. "pasta" geeft precies dezelfde groepen
  als voor dit blok (test).
- **Delen:** `cuisine` reist mee in `#r=`, `#b=` en als patch-sleutel in `#p=` (test). De bevroren tokens zijn
  niet veranderd.

**Gedraaid:** check, test (959 in 44 bestanden), build, build:next en validate:data zijn groen (0 errors, 18
cuisines; alleen de bekende warnings). gen-golden is ongewijzigd. Geen nieuwe dependency; Dexie blijft v7.

**Dev-app (375 px, NL en EN, donker; de receptpagina ook licht), §6c 4–6 en het keukendeel van 10 nagelopen:**
- **Home:** de rij Keuken toont 16 keukens (zonder Midden-Oosters en Surinaams). Met Italiaans aan gaf
  "🎲 Nog een" zes keer achter elkaar een Italiaans gerecht. Het × wiste alles en haalde het bewaarde filter weg.
- **Recepten, filter:** Italiaans geeft "22 van 198", Italiaans + Hollands geeft 38.
- **Recepten, zoeken:** bij "italiaans" en "italian" staan 21 Italiaanse gerechten onder Categorie; het Italiaans
  gehaktbrood staat onder Op naam. Daarboven staan 33 onder "Met dit ingrediënt". Bij "hollands" en "dutch" staat
  Hutspot onder Categorie.
- **Receptpagina:** Spaghetti Bolognese toont "Pasta · 🇮🇹 Italiaans" (EN "🇮🇹 Italian") als tekst. Boeuf
  Stroganoff toont geen keuken. Hutspot toont in het lichte thema "🇳🇱 Dutch".
- **Editor:** de rij Keuken heeft 19 chips van 44 px. De prompt bij Met AI bevat `Keuken: italiaans` en de regel.
  Een geplakt antwoord zet 🇮🇹 Italiaans groen aan en toont de nieuwe melding. Hollands twee keer tikken geeft
  "geen" terug.
- **Week:** de rij staat er. Het Kies-venster toont 16 keukens; met Grieks blijven Griekse salade en Moussaka over.
- Geen consolefouten. Niets bewaard; het Home-filter en de taal van de dev-browser staan weer zoals ze waren.

**Door de integrator gerepareerd:**
- src/screens/RecipesScreen.tsx: de sprong vanaf de Home-plank (`#/recipes?cat=…`) bouwde een filter zonder
  `cuisines`. Dat was de enige fout van `npm run check`; nu staat er `cuisines: []`.
- src/components/TonightCard.tsx: "filters (n)" telde de keukenchips niet mee. Een dichtgeklapt filter met alleen
  Italiaans heette dus "filters ▾", terwijl er wel gefilterd werd. Nu telt de keuken mee.
- tools/README.md: een regel voor tools/apply-meta.ts.

DEVICE-TEST rij 76 staat in beide tabellen (NL en EN), met de feitencheck erin verwerkt:
- Op Home is er geen "Verras me". Stap 1 zegt nu: kaart **Vanavond**, zo nodig eerst **Iets buiten je week ›**,
  dan **filters ▾** (zoals rij 71). De knop is "🎲 Nog een".
- Goed 4 noemt het kopje **Categorie**, met daarboven de langere lijst onder "Met dit ingrediënt".

**Open (niet door de spec beslist; vraag voor Stijn of Fable):**
1. Een keuken die je in de editor bij een **klassieker** kiest, gaat in de override-patch, net als de categorie
   (`buildOverridePatch`, keuze van bouwer B). Zonder dat zou die keuze bij Bewaar stil verdwijnen. Die sleutel
   reist mee in `#p=`; een oudere app neemt een onbekende patch-sleutel gewoon over (`applyOverride`).
2. De synoniemen in `CUISINE_WORDS` zijn gekozen door bouwer A. Engels/English/Engeland/UK worden brits.
   "Indisch" staat er bewust niet in, omdat het Nederlands-Indonesisch betekent.
3. De Engelse importprompt noemt de keuken-ids (hollands, italiaans …), zoals hij dat ook bij categorieën en
   labels doet. De voorbeeldregel is `Cuisine: italian` (§1b).
4. `matchesCategory` kijkt ook naar de keukennaam, dus "italiaans pasta" vindt Italiaanse pasta's onder Categorie.
   "pasta" alleen is ongewijzigd.
5. Al van vóór dit blok: `apply-llm-batch --apply all` draait `applyDerivedTags` niet. Daardoor wijken de tags van
   84 recepten af van `npm run migrate`; de keukens kloppen wel.
6. De getallen in §1b/§6c/DT 76 (42 en 48 recepten in de ingrediëntgroep) zijn gemeten vóór dit blok. Nu staan er
   bij "italiaans" 32 onder het ingrediëntkopje (33 met de eigen recepten in de dev-database), omdat de Italiaanse
   gerechten naar Categorie zijn verhuisd.
7. Voor blok 4 klaargezet:
   - In tests/validate-data.test.ts schakelt het geval `category: 'bijgerecht'` vanzelf om zodra
     categories.json bijgerecht kent.
   - Het deel `category`/`goesWith` van meta.json en de bijgerecht-gevallen van tests/apply-meta.test.ts zijn
     werk van blok 4.

## 23 okt (Opus): 6B blok 2 — lactosevrij in de app
**Besluit Fable (23 okt) over de restpunten:** de tooltip `filter.dietOptieHint` wordt algemeen ("Ook recepten die dit als optie aanbieden." / "Also recipes that offer it as an option."), zonder opsomming die bij elk nieuw dieet veroudert; een vegan kopie krijgt voorlopig géén `lactosevrij`-tag (13D leidt de tags van een variant straks uit de regels af, dan komt hij vanzelf); regel H1 geldt in het formulier (Vegan ja ⇒ Lactose nee, vergrendeld) en in de validator, niet in `saveUserIngredient`; de knopvolgorde glutenvrij · vegetarisch · vegan · lactosevrij is definitief (README §2b). Review: 2 bevindingen bevestigd en verwerkt; gate groen (919 tests). Uitrol: direct naar `main`.
Gebouwd volgens docs/specs/labels-categorieen.md §1a, §2b en §3 blok 2 (bouwer A domein + data, bouwer B UI + i18n,
integrator). Volgens §4 mag het direct naar `main`. Niet gecommit. Wat er nu staat:
- **Vierde dieet:** `DIET_TAGS` = vegetarisch · vegan · glutenvrij · lactosevrij (chipvolgorde). De dieetrij toont
  vier chips plus "ook als optie" op Home (Vanavond-filters), Recepten, Kies 7 en het Week-filter, overal via
  `DietChips`. De rij schuift op 375 px opzij en de pagina zelf schuift niet.
- **Ook als optie** dekt nu ook `lactosevrij-optie` (`OPTIE_TAG`).
- **Feiten uit het woordenboek:** diet.ts kopieert de glutenregel voor lactose. `lactose: true` spreekt de tag
  tegen; een ontbrekende vlag of `lactoseUnsure` maakt hem "waarschijnlijk". De qualifier "plantaardige" zet
  `lactose: false`.
- **Varianten:** `VARIANT_DIETS` = glutenvrij · vegetarisch · vegan · lactosevrij. De knop "Maak lactosevrije
  versie" staat dus als laatste. De kritische lezer wint van §6c.2/§7.4, die hem tussen glutenvrij en vegetarisch
  zetten.
- **Swaps:** 14 zuivelswaps hebben er `lactosevrij` bij, en ghee→kokosolie, roomkaas→sojayoghurt en
  kwark→sojayoghurt zijn nieuw. Margarine→vegan-boter blijft alleen vegan.
- **Woordenboek:** de kenmerken "lactosevrij" (groen), "bevat lactose" en "misschien lactose". Het formulier van een
  eigen ingrediënt heeft een driewegkeuze **Lactose** onder Gluten.
- **Import:** `TAG_WORDS` kent lactosevrij en lactosevrij-optie, dus de importprompt noemt ze vanzelf.
- **Badge:** "Zuivelvrije ziel" (🥥, 5×) is badge 44.
- **Data:** `DATA_VERSION` 5. `npm run migrate` zette `lactosevrij` op **44** klassiekers (Ratatouille wel; Kaastaart
  en Tagliatelle Carbonara niet) en op geen enkele `lactosevrij-optie`. docs/measure-diet.md is hergenereerd:
  44 zeker ja, 146 zeker nee, 6 twijfel.

**Gedraaid:** check, test (919 in 42 bestanden), build, build:next en validate:data zijn groen (0 errors; alleen de
4 bekende tamari-warnings). Geen nieuwe dependency; Dexie blijft v7.

**Dev-app (375 px, NL en EN), §6c 1–3 nagelopen:**
- Lactosevrij aan geeft "44 van 196": Ratatouille erin, Kaastaart eruit.
- Een eigen recept met alleen `lactosevrij-optie` verschijnt pas met "ook als optie" erbij.
- Tagliatelle Carbonara heeft geen lactosevrij-chipje. De vier variantknoppen staan in de volgorde van
  `VARIANT_DIETS`.
- De sheet toont Annuleer/Bewaar bovenaan, met boter → vegan boter, slagroom → sojaroom en kaas → vegan kaas
  (EN: butter, double cream, cheese). Bewaar maakt "Tagliatelle Carbonara (lactosevrij)" / "(lactose-free)" met
  de tag.
- Woordenboek: Parmezaanse kaas "bevat lactose" / "contains lactose", margarine "misschien lactose" / "may contain
  lactose", sojamelk "lactosevrij" (groen). De driewegkeuze werkt in beide talen.
- De badge staat op de badgepagina. Geen consolefouten.

Licht thema niet apart bekeken: er is geen CSS veranderd. In de testdatabase van localhost staan nu twee eigen
testrecepten (Carbonara lactosevrij/vegetarisch) en het eigen ingrediënt "testzuivel".
DEVICE-TEST rij 75 staat in beide tabellen (NL en EN).

**Na de review gerepareerd (twee bevestigde bevindingen):**
- Regel H1 (§2a) geldt nu ook in het formulier van een eigen ingrediënt. Met "Vegan: ja" staat Lactose vast op
  "nee, lactosevrij" (uitgegrijsd) en bewaart het formulier `lactose: false` zonder unsure. Dat werkt net zo als
  het vinkje Vegetarisch, dat bij "Vegan: ja" al vaststond.
- De uitleg bij "ook als optie" (`filter.dietOptieHint`, src/i18n/phase2.ts) noemt nu ook lactosevrij-optie:
  NL "… (vega-optie, vegan-optie, glutenvrij-optie, lactosevrij-optie)." · EN "… (veggie, vegan, gluten-free or
  lactose-free option)." Dit is alleen het vierde woord in de bestaande opsomming; de spec gaf geen nieuwe tekst.

**Open (niet door de spec beslist; vraag voor Stijn of Fable):**
1. Krijgt een vegan variant ook de tag `lactosevrij`? Nu niet: `DIET_TAGS_FOR.vegan` blijft zoals §2b zegt.
   De receptpagina toont het chipje "lactosevrij" bij een eigen recept wel als de feiten het zeggen
   (`dietChipsFor`), maar de filterchip Lactosevrij vindt hem niet, want die kijkt alleen naar de bewaarde tag.
   Dat is hetzelfde gedrag als bij glutenvrij.
2. tests/fixtures/test-dictionary.ts (§6b: lactosevlaggen volgens de rule sheet) hoort in §3 bij geen enkel blok.
   Hij heeft ook geen vegan- of glutenvlaggen. Niet aangeraakt.
3. data/README.md noemt in een voorbeeld nog `dataVersion: 4`. Dat bestand hoort bij blok 3 bouwer A.
4. De `validateSwaps`-gevallen voor lactosevrij staan in tests/variants.test.ts (daar staan de bestaande ook) en
   niet in het nieuwe tests/validate-data.test.ts van §6a (blok 3).
5. H1 wordt alleen in het formulier en in de validator voor data/ingredients.json bewaakt, niet in
   `saveUserIngredient` zelf. Een eigen ingrediënt dat al `vegan: true` + `lactose: true` had, of dat via een
   ontvangen woordenboekdelta binnenkomt, blijft zo tot iemand het formulier opslaat.

## 23 okt (Opus): 6B blok 1 — lactose-datapass
**Besluit Fable (23 okt) over de randgevallen uit de review:** `oploscappuccino` → `lactose: true` (melkpoeder is een vast bestanddeel; streng, zoals chocolademelkpoeder); `koffiecreamer` en `advocaat` blijven `false` + unsure (wisselt per merk); `flesvoeding` blijft `false` (regel H2, non-food; komt in geen recept voor); `berlinerbol`, `pannenkoek`, `flensje`, `drinkontbijt` → `true` zoals de reviewer vond. Review: 5 bevindingen bevestigd, alle verwerkt; gate groen (901 tests). Uitrol: direct naar `main` (§4: blok 1 verandert niets zichtbaars).
Gebouwd volgens docs/specs/labels-categorieen.md §2a en §3 blok 1 (bouwer D1 tool + validator, tien slice-agents,
integrator). Onzichtbaar: geen UI, geen tag, geen `DATA_VERSION`-bump; recipes.json is ongewijzigd (`npm run migrate`
gaf alleen een nieuw `generatedAt`, teruggezet). Mag volgens §4 direct naar `main`. Alle **1603** entries van
data/ingredients.json hebben nu `lactose`: **186 true, 1206 false, 211 false + `lactoseUnsure`**. Per gangpad
(true/false/unsure): bakken 7/77/13 · blik-pot 5/58/14 · brood-ontbijt 16/80/26 · diepvries 7/18/23 · dranken 3/116/3 ·
drogisterij 0/70/0 · droog 1/62/4 · groente-fruit 1/194/0 · huishoudelijk 0/94/0 · kaas 43/1/0 · kruiden-specerijen
0/89/10 · overig 0/2/0 · sauzen-olie-azijn 5/38/19 · snacks-zoet 34/52/29 · vlees-vis 2/138/61 · wereld 2/94/3 ·
zuivel-eieren 60/23/6. In de 196 klassiekers komen 371 woordenboek-ids voor: 32 true, 14 unsure (kippenfond,
lamsfond, kippen-/runderbouillon(blokje), rookworst, chorizo, salami, margarine, bladerdeeg, burgerbroodje,
tortellini, visstick). Ruwe voorproef voor blok 2 (zonder qualifiers en onopgeloste regels): ±44 recepten zonder
zuivel en zonder twijfel, 6 alleen met twijfel; diet.ts in blok 2 telt het echt. Nieuw: tools/apply-flag-slices.ts
(`--check`/`--apply`), tests/apply-flag-slices.test.ts (18), tests/lactose.test.ts (89: elke entry een boolean, H1,
`lactoseUnsure` alleen naast false, en de steekproef van §2a: alle 85 ids bestaan; rood vóór de merge, groen erna),
de tien slices in data/work/lactose/ als herkomst; tools/validate-data.ts kent `lactose` in `INGREDIENT_DIET_FLAGS`
plus de lactoseregels (ook H1: `vegan: true` met `lactose: true` of `lactoseUnsure` is een error). validate:data (0
errors; de lactose-warning is weg), gen-golden (ongewijzigd), test (901), check, build en build:next groen; geen
nieuwe dependency; niet gecommit.
**Correcties door de integrator (twee):** `bavarois` (bakken, "bavarois mix") true → false + unsure (bakmix-regel en
H3: de agent zette true zonder de mix te kennen); `blinde-vink` (vlees-vis, stond niet op een twijfellijst) false →
false + unsure, net als `slavink` en "gehaktbal kant-en-klaar".
**Ter controle (keuzes van de slice-agents, zo gelaten; geen van deze ids staat in een klassieker):** (1) Twee
feitenchecks van de spec zijn niet beslist en zo ingevuld: `advocaat`, `koffiecreamer`, `oploscappuccino` →
false + unsure (H3 boven "al het andere → false"; `oploscappuccino` is met melkpoeder eigenlijk true);
`flesvoeding` → false (H2), terwijl het meestal op melkbasis is: vraag voor Stijn. (2) true zonder letterlijke regel
(zuivel als vast bestanddeel volgens de agent): carbonarasaus, aspergesoep en champignonsoep (als roomsoep),
butter-chicken-saus, chocopasta, sandwich (melkbroodje), lemon-curd, stol, suikerbrood, koffiebroodje, moorkop,
soes, tompouce, cordon-bleu, proteineshake, vanillesaus, chocolademousse, en kerstkransje/sprits/gevulde-koek
("koekjes met boter"; in de winkel vaak margarine, `zandkoekje` staat via de zanddeegregel op unsure). (3) unsure
waar true te verdedigen is: pannenkoek, flensje en american-pancake (de agent las de bakmixregel als regel voor de
pannenkoek zelf), bokkenpootje en mergpijpje (chocoladeranden), drinkontbijt. (4) false waar unsure te verdedigen
is: hamburger (als vers vlees; kipburger is unsure), aioli, halvanaise en japanse-mayonaise (zoals mayonaise).
**Verder:** de rule sheet noemt `witte-chocolade`, maar dat id bestaat niet (niets toegevoegd). De lactose-alinea in
data/README.md is Engels (de taal van dat bestand) en zegt er één zin over H1 bij (de spectekst noemt bouillonblokje
en chips als unsure, wat H1 voor deze data tegenspreekt). Al eerder zo: in data/README.md breken de dieet-alinea's
de bestandstabel (de rijen erna renderen als tekst); niet opgelost. D1's exports: `checkSlices` krijgt de slices per
bestandsnaam (anders bestaat "id in twee slices" niet), `readSlices` geeft de samengevoegde map voor `applySlices`,
`readSliceFiles` is een extra export.

## 23 okt (Opus): 13K kookbalk blok 1
Gebouwd volgens docs/specs/kookbalk.md §3/§4 blok 1 (bouwer 1 domein + store, bouwer 2 de balk, van bouwer 3
alleen app.tsx, repo.ts, CookScreen.tsx, StepView.tsx en cooklog.ts; integrator). Staat in de werkmap op `next`;
eerst op **/next/** (telefoonronde DEVICE-TEST rij 72–73 en de aangepaste rij 66), daarna `main`. Wat er nu staat:
de timerbalk is de **kookbalk** "Nu aan het koken": per recept dat je kookt één rij "Afwasmachinezalm · stap 3 van 7
›" (tik = kookstand op die stap met de porties, `cookPath`), de timers van dat recept eronder met het korte label
"stap 3", een × op de rij alleen zolang geen timer van dat recept loopt, en timers zonder sessie onder "Losse timers"
met hun volledige label. In de kookstand ontbreekt de rij van het recept zelf; zijn timers staan direct onder de kop.
Een sessie begint bij Begin/elke stapwissel in de kookstand (en een spraaktimer), een ⏱-chip in de kookstand houdt
hem levend, Koken zonder `?step=` opent direct op de onthouden stap, en hij eindigt bij Gekookt!, bij ✓ Gekookt met
vandaag, bij de × of na 8 uur zonder activiteit (nooit zolang een timer van dat recept loopt). Opslag: settings-rij
`cook.sessions` (toestel-lokaal in `DEVICE_LOCAL_SETTINGS`; Dexie blijft v7). Nieuw: src/domain/cooking.ts (puur),
src/cooking.ts (store), tests/cooking.test.ts (29 tests, alle gevallen van §6a). Zonder sessie ziet de balk eruit
als vóór 13K ("Timers", volle labels). Check, test (794), build en build:next groen; geen nieuwe dependency.
**Keuzes en afwijkingen (ter controle door Fable):** (1) src/cooking.ts importeert naast `timers`/`now`/`stopTimer`
ook `startTimerEngine` en wacht daarop vóór het eerste opschonen; anders kan een sessie met een lopende lange timer
verdwijnen voordat de opgeslagen timers geladen zijn (importrichting blijft cooking → timers). (2) De kop "Losse
timers" staat er alleen als er ook een sessie is; zonder sessie is het "Timers" zonder tussenkop (§4: "zonder sessie
gedraagt de balk zich precies als vandaag"). (3) Kleine bouwkeuzes: `endCooking` wacht ook op `loadCooking`;
`sessionFor` leest de levende sessies; een verlopen sessie opnieuw aanraken begint een nieuwe; een harde spatie vóór
" · "; één extra CSS-regel `.timerbar-recipe-btn .timerbar-chev { margin-left: auto }` zodat het › rechts staat; het
korte timerlabel houdt als aria-label het volle "Afwasmachinezalm · stap 3 — naar deze stap". (4) **Rij 66** is
aangepast met de teksten van de kritische lezer, maar "Tik onderaan op **Home**." staat nu aan het eind van stap 3 in
plaats van aan het begin van stap 4: in de kookstand toont de balk de rij van het recept zelf niet (§1b), dus "goed 3"
("met de rij Afwasmachinezalm · stap 3 van 7") klopt pas op Home. Zelfde in het Engels.
**Dev-app (375 en 360 px, NL en EN, donker en licht):** §6b check 1–5 en 8 nagelopen (check 6 en Boodschappen zijn
blok 2, check 7 vervalt), plus ✓ Gekookt met Vandaag (sessie én timer weg), een losse timer onder "Losse timers"
naast een sessie, en F5 rechtstreeks op de kookstand (opent op stap 3). Op 360 px: timerrij zonder overloop (label 56
px, "step 3" 39 px), een lange naam wordt afgekapt en "· stap 3 van 7" blijft heel. Print: alleen in de CSS
nagekeken (`html[data-print] .timerbar` in print.css); een printvoorbeeld kan het browserpaneel niet. De
testdatabase van het browserpaneel heeft twee kookbeurten erbij (Afwasmachinezalm, Spaghetti Bolognese), geen
sessies en geen timers.
**Tip voor de telefoonronde:** rij 72 begint met Koken → **Begin**. Staat er van rij 66 nog een zalm-rij in de balk,
dan opent Koken meteen op die stap (zo hoort het) en is er geen Begin; ga dan met ‹ Vorige naar stap 3.
**Blok 2 (gebouwd 23 okt):** een ⏱-chip op de receptpagina begint de sessie op die stap of zet een sessie op een
lagere stap omhoog; staat de sessie al op dezelfde of een hogere stap, dan schuift alleen `lastActiveAt` (een timer
bij stap 3 zet stap 4 nooit terug). De kookbalk staat ook op Boodschappen, direct onder de kop (ook in de
`?proto=1`-stap). Een eigen recept verwijderen (receptpagina, editor, selectie in Recepten) beëindigt meteen zijn
sessie met zijn timers (`endCooking`); na een geslaagd herstel in Opslag worden de sessies opnieuw gelezen
(`reloadCooking`). DEVICE-TEST rij 74 (NL en EN) staat erin. Check, test (794), build en build:next groen; geen
nieuwe dependency. Bouwkeuze: de receptpagina wacht op `loadCooking()` vóór hij de stap vergelijkt (anders zou hij
bij een koude start een lege lijst zien en een sessie op stap 5 naar stap 2 zetten). Dev-app (375 px, NL): ⏱ 15 min
bij stap 4 → "Afwasmachinezalm · stap 4 van 7" met de timer eronder; daarna ⏱ 5 min bij stap 3 laat stap 4 staan,
en omgekeerd gaat stap 3 naar 4; de balk staat op Boodschappen en niet op Meer; alle drie de verwijderplekken laten
geen rij en geen timer achter. Opgemerkt (niet opgelost, buiten blok 2): met twee recepten en drie timers is de balk
±280 px hoog; in de selectiestand van Recepten valt de knop "Ja, verwijder" dan onder de onderbalk. Uitrol: blok 2
bouwt op blok 1, dat nog op `next` wacht op de telefoonronde (rij 72–73); de spec staat voor blok 2 zelf direct
`main` toe. **Open vragen voor Stijn** (spec §8, standaard zoals gebouwd): Gekookt stopt ook de lopende timers van
dat recept; 8 uur als vervaltijd.
**Besluit Fable (23 okt), alle keuzes van bouwers en integrator geaccepteerd:** rij 66 met "Tik onderaan op Home"
aan het eind van stap 3 (in de kookstand verbergt de balk de eigen rij, dus de controle hoort op Home);
`src/cooking.ts` wacht op `startTimerEngine()` vóór het opruimen (anders verdwijnt een sessie met een lange
timer vóór de timers geladen zijn; richting cooking → timers blijft); het kopje "Losse timers" alleen als er een
sessie is; `touchCooking(…, servings: null)` behoudt de bewaarde porties (de koude start via een melding gaf
anders null); `endCooking` wacht ook op `loadCooking`. Review: 1 bevinding bevestigd en gerepareerd; gate groen
(794 tests). Uitrol: `next` 23 okt; na de telefoonronde met rij 72–73 volgt `main`.

## 23 okt (Opus): Home A+ blok 2
Gebouwd volgens docs/specs/home-a-plus.md §3 blok 2 (bouwers A en B + integrator). **Live op `main` sinds
23 okt** (eerst op `next`; telefoonronde rij 70 en 71 door Stijn: "alles lukt"). Wat er nu
staat: Home heeft op plek 2 de kaart **VANAVOND**
(src/components/TonightCard.tsx) met drie standen uit het pure `tonightMode` (src/domain/tonight.ts): laden;
**plan** (het eerste niet-gekookte gerecht van de week, metaregel "45 min · Vlees · nog 3 te gaan" / "de laatste
van je week", **🎲 Iets anders** bladert rond door de week en is grijs bij één, voetregel **Iets buiten je week ›**);
**free** (de oude Verras me: dobbelsteen met **🎲 Nog een**, voetregel **filters ▾** / **filters (n) ▾** met de
chips eronder, open/dicht onthouden in `recepten.tonightFiltersOpen`, en **Terug naar je week ›** zolang de week
nog iets open heeft). De chips blijven onder `recepten.surpriseFilters`. Op plek 3 de regel **Verder met: … ›**
(alleen vandaag bekeken, niet vandaag gekookt, niet het gerecht van de kaart; `noteViewed` schrijft nu ook
`recepten.recent.last`). Op plek 4 de compacte **Deze week** (src/components/WeekCard.tsx: "n van 7 gekookt", één
regel met max 3 namen + "+N", niet-gekookt eerst, gekookt doorgestreept achteraan; lege kaart ongewijzigd).
HomeScreen bevat geen dobbelsteen-logica meer. tests/tonight.test.ts dekt alle gevallen van §6a (43 nieuwe tests,
ook in andere tijdzones groen). **Afwijking van de letter van §3:** `LastViewed` staat in src/domain/tonight.ts en
src/recent.ts geeft hem door als type (zo importeert src/domain niets uit de app-laag, de ⚠ van de feitencheck).
**Keuze van de integrator** (vervangen door besluit 2 hieronder): de regel Verder met verscheen pas als de kaart
haar gerecht had gemeld (of 250 ms na het laden als de kaart niets toonde); anders flitste in de dev-app één beeld
lang "Verder met: <het kaartgerecht>" bij terugkomen op Home. Ongebruikte keys weggehaald na Grep:
`home.surprise` (browse.ts) en `home.weekOpen` (week.ts); dode CSS van de oude kaart weg (`.surprise` in browse.css, `.surprise .filter-chips` en
`.surprise .diet-chips` in home.css; `.surprise-name/-alt/-actions` blijven, de kaart gebruikt ze). DEVICE-TEST rij
71 toegevoegd, NL en EN, letterlijk uit de spec, op één plek na (review-ronde): stap 4 verwacht **filters (1) ▾**
in plaats van **filters ▾**, want Vegetarisch uit stap 2 staat dan nog aan (§1g; stap 2 van de rij zegt zelf al
"filters (1) ▾"). Check, test (765), build en build:next groen; geen nieuwe
dependency; Dexie blijft v7. In de dev-app (375 en 360 px, NL en EN) §6b checks 8–13 nagelopen; de testdatabase
van het browserpaneel heeft nu profiel "Stijn", een week van 7 (5 gekookt) en één kookbeurt Afwasmachinezalm.
**Besluit Fable (23 okt):** **1.** "Iets buiten je week" betekent echt buiten de week: in de free-stand rolt
de dobbelsteen over `outsideWeekIds(...)` (de chip-pool zonder de gerechten van het weekplan, de hele pool als dat
niets overlaat) en een onthouden worp buiten die pool wordt losgelaten, ook een van vóór Kies 7; rij 71 stap 4 blijft
zoals hij staat. **2.** `onShown` meldt via `useLayoutEffect` (vóór het tekenen), zodat Verder met nooit, ook niet één
beeld, het kaartgerecht herhaalt; het 250 ms-gordijn is weg, de regel wacht alleen op de eerste melding van de kaart
(null telt mee). In de dev-app nagelopen met een frame-monitor (🎲 Iets anders, Nog een, Iets buiten je week, Terug
naar je week, een plan-wijziging): nul foute beelden, met `useEffect` als tegenproef één. **3.** De "+N" van de
weekregel staat in een eigen span met `flex: none` en wordt nooit afgekapt; alleen de namen krimpen met een ellipsis
(360 en 375 px: "Spaanse groenten · Roergebakken… · +4").
**Twee restpunten, door Fable geaccepteerd (23 okt):** (1) Op 360 px breekt "🎲 Iets anders" / "🎲
Something else" over twee regels binnen de knop (48 px hoog, niets valt weg); de tekst blijft, want een korter
woord zegt minder. (2) "n van 7 gekookt" telt ook slots waarvan het recept weg is; de namenregel slaat die over.
Dat volgt de spec-signatuur en is zeldzaam (alleen na het verwijderen van een eigen recept uit een lopende week).
Kleine keuzes van bouwer B: kopregel VANAVOND 13 px (niet 12, §5b), Verder met in cobalt, een tijd van 0 minuten
valt weg uit de metaregel.
**Uitrol:** `next` 23 okt, `main` 23 okt na de telefoonronde. Home A+ is daarmee af; volgende blok: 13K kookbalk.

## 23 okt (Opus): Home A+ blok 1
Gebouwd volgens docs/specs/home-a-plus.md §3 blok 1 (bouwers A en B + integrator). **Live op `main` sinds
23 okt** (eerst op `next`, door Stijn gecheckt). Wat er nu staat: Home heeft in de kop een **+** met het nieuwe
`AddMenu` (src/components/AddMenu.tsx, ook op Recepten; volgorde Plak · Zelf · AI · Bestand; via SheetPortal;
sluit met ×, ernaast tikken, Escape of wegvegen; de veegcode is die van CookedSheet). De begroeting heeft het
avatar-rondje en daaronder het slot `HomeLevelRow` (tot 6D "🏆 Badges x/y ›", null bij badges uit/geen
profiel). De herinneringskaarten "nog niet gedeeld" en "In & uit" zijn de rij **📥 In & uit** ("1 ontvangen · 2
te delen" / "niets nieuws", cobalt bij ontvangen); de sectie Eigen & ontvangen is de rij **📒 Mijn recepten N**
(→ `#/recipes?sort=ownReceived`; RecipesScreen leest `?sort=`, onthoudt de keuze en haalt de query uit de hash);
de badges-kaart en de verhaal-kaart zijn weg (Het verhaal is nu een rij). Laatst gekookt toont 3 rijen,
Categorieën is één rij tegels van 148 px. Verras me en de oude weekkaart staan nog op plek 2 en 4 (blok 2
vervangt ze). Ongebruikte keys weggehaald na Grep: `home.ownReceived`, `noOwn`, `addFirst`, `allRecipes`,
`story`, `storyHint`, `badgesHint`, `teaser` (browse.ts), `home.inboxUnseen`, `inboxUnseenOne`, `inboxAction`
(week.ts) en `home.surpriseFilters` (phase2.ts); `home.weekOpen` (ook ongebruikt) blijft voor blok 2 volgens
§2c. DEVICE-TEST rij 58 (nieuwe volgorde) aangepast en rij 70 toegevoegd, NL en EN; na de review ook rij 15 (op Home
verdwijnt nu "n te delen" uit de rij In & uit, niet meer een kaart) en rij 44 (Home toont de regel "🏆 Badges
N/M ›" onder de begroeting, niet meer een kaart) bijgewerkt, NL en EN. Check, test (722),
build en build:next groen; geen nieuwe dependency; Dexie blijft v7. In de dev-app (375 en 360 px, NL en EN)
§6b checks 1–5 en 7 nagelopen; check 6 alleen in de code (de testdatabase heeft geen kookbeurten). In de
dev-database staat nu een ontvangen testrecept "Testsoep van Gabi" (`u:hometst1`) van check 4.
Twee kleine keuzes van bouwer A, buiten de letterlijke spec-code: een ongeldige `?sort=foo` verandert niets
maar verdwijnt wel uit de hash (§7 punt 3 "blijft niet hangen"), en een sorteerwissel vergeet ook de bewaarde
scrollpositie (anders zou de nieuwe volgorde na laden naar de oude plek springen; "scrolt naar boven").
**Besluit Fable (23 okt):** via de rij Mijn recepten wordt een oude zoekterm uit Recepten gewist
(`setQuery('')` in het `?sort=`-effect); de rij belooft "alleen je eigen en ontvangen recepten" (rij 70
stap 4). Een tik op de sorteerpil zelf laat de zoekterm staan, zoals voorheen. Review (2 lenzen + verifier):
4 bevindingen bevestigd, alle verwerkt. Haiku-gate groen.
**Uitrol:** blok 1 staat op de nieuwe branch `next` → https://srutgers96-star.github.io/recepten/next/ (eigen
database, eigen icoon). `main` is ongewijzigd tot de telefoonronde met rij 70 (beide telefoons) goed is;
daarna `next` in `main` mergen. Dan blok 2 (Vanavond-kaart en compacte week).

## 22–23 okt (Fable): de spec-ronde is af — Opus kan bouwen
**docs/specs/README.md is nu het startpunt voor elk bouwblok** (bouwvolgorde, register van velden/keys,
werkwijze + Workflow-sjabloon voor Opus, "Opus mag niet zelf beslissen", master-controlelijst voor Fable,
vragen aan Stijn). Negen specs, samen ±9.200 regels, elk met status "compleet (Fable, 22 okt 2026)" plus een
feitencheck (Opus, tegen de code van 22 okt) en een blok "Kritische lezer (Fable)" met de besluiten over
specs heen: home-a-plus · kookbalk (13K) · labels-categorieen (6B+13E) · bijgerechten (20 recepten) ·
inbouwen (13F, Dexie v8 = de enige nieuwe versie) · varianten-tabs (13D) · vaste-lijst (6C) · xp-levels (6D)
· badges-avatar (6D-2/6D-3). Bouwvolgorde: Home A+ → 13K → 6B+13E → bijgerechten → 13F → 13D → 6C → 6D-1 →
6D-2 → 6D-3 → 6D-4 → 13J (zonder spec) → Z → Fable-eindcontrole. DEVICE-TEST-rijen 70–101 zijn in de specs
al genummerd. De twee blokkerende vragen (README §6) zijn op 23 okt beantwoord: catalogus en avatar-bibliotheek
goedgekeurd; voornamen in de credits mogen genoemd worden; de rest standaard. **Niets blokkeert meer.**
De run kostte twee pogingen (sessielimiet na de schrijvers; hervat met resumeFromRunId, schrijvers uit cache).

## Online (https://srutgers96-star.github.io/recepten/)
**Fase 5 compleet** (fase 0–4 + blok A t/m F, 8 oktober 2026) **+ fase 6 blok 6A** (6A-1 9 okt, 6A-2 15 okt)
**+ ronde 13 okt deel 1** (15 okt). Repo: https://github.com/srutgers96-star/recepten.

## Branches
`main` = https://srutgers96-star.github.io/recepten/ (beide telefoons). `next` = …/recepten/next/ (testkanaal,
eigen database en icoon). Werkwijze per blok: bouwen op `next` → `next` in `main` mergen (fast-forward), zodat
beide branches daarna gelijk staan. **Besluit Stijn (23 okt): geen telefoonronde meer vóór `main`** ("hoeft
allemaal niet getest voor live nu, lekker door"); een blok gaat na de groene gate meteen live. De DEVICE-TEST-
rijen blijven voor later. Uitzonderingen volgens README §1: 13F (id-migratie) en 13D (deelformaat) krijgen vóór
`main` een korte Fable-blik. 23 okt: Home A+ blok 1–2 en 13K blok 1–2 zo naar `main` gegaan.
Eenmalig geregeld (23 okt): de GitHub Pages-omgeving `github-pages` stond alleen `main` toe als uitrolbranch;
`next` is toegevoegd (Settings → Environments → github-pages → Deployment branches). Zonder die regel faalt
de deploy-job van een push naar `next` met een environment-protection-fout.

## 16 okt (Opus 5.5): bugfixes van Gabi; de spec-ronde van Fable is NIET gelukt
- De spec-ronde (workflow wf_09446677-12f) stuitte twee keer op de Fable-limiet: geen enkele spec af.
  Alleen docs/specs/vaste-lijst.md (38 KB) staat er van de eerste poging, **niet nagekeken en mogelijk
  onvolledig**; niet gecommit. Bij de volgende Fable-sessie de spec-ronde hervatten
  (resumeFromRunId wf_09446677-12f) of opnieuw starten.
- **Gekookt-venster (bug Gabi):** Bewaar staat nu ook bovenaan (naast Annuleer). Besluit Stijn 16 okt: **alleen Bewaar bewaart**; wegvegen (greepbalkje), ernaast tikken, Annuleer en Escape sluiten zonder te bewaren (eerdere variant "wegvegen bewaart" teruggedraaid). Confetti bij sterren pas ná het bewaren (ook in de
  kookstand). Op de pc getest; op Gabi's iPhone nog te bevestigen (DEVICE-TEST rij 65).
- **Zoeken:** spellingvarianten van gerechtnamen (goulash = gulyás = gulasch, shoarma = shawarma,
  saté = satay …) in src/domain/search.ts + tests/search.test.ts. "Dino's Gulyás" verschijnt nu bij
  "goulash". (Hij staat niet in In & uit omdat Stijn hem zelf opsloeg, niet ontving.)
- **Kookstand (wensen Stijn):** (1) **vegen** tussen stappen werkte niet op een echte telefoon: het
  scrollende kaartje liet de browser horizontale vegen overnemen; nu `touch-action: pan-y` op `.cook-card`.
  (2) **Tik op een timer** in de timerbalk (of op de melding) → de kookstand van dat recept, op de stap
  van die timer (`timerPath`/`openTimerPath` in src/timers.ts, `?step=N` in CookScreen). (3) **🔊 is een
  schakelaar**: aan = deze en elke volgende/vorige stap voorlezen, uit = stil blijven; het is de instelling
  Meer → Voorlezen zelf, dus die blijft ook bij de volgende keer koken staan. Op de pc getest (375 px);
  op de telefoon DEVICE-TEST rij 66. De grotere wens, een **"Nu aan het koken"-balk** (ook zonder timer,
  meerdere recepten tegelijk), staat als 13K in docs/phase-6-spec.md voor Fable.
- **13I gebouwd (Opus, workflow: domein → UI+spraak → 3 reviewers → verifier → fixer → gate; 8 van 10
  bevindingen bevestigd en gerepareerd):** src/domain/stepingredients.ts herkent de ingrediënten van het
  recept in de staptekst (hele woorden, langste eerst, precisie boven volledigheid; 89% van de stappen
  heeft minstens één groen woord). Groen + onderstreept = tikbaar: de geschaalde hoeveelheid verschijnt
  erachter. Groen zonder streep = de hoeveelheid staat al in de tekst of de regel heeft er geen.
  "⚖️ Toon hoeveelheden" in de kookstand (instelling cook.showAmounts, src/step-amounts.ts); de
  receptpagina markeert ook. Spraak (Android): "hoeveel?" / "how much?" leest de hoeveelheden van de
  stap voor; tijdvragen ("hoeveel tijd nog") blijven timeLeft, praatzinnen ("hoeveel mensen eten er
  mee") doen niets. Bekend en geaccepteerd: "selderij" in een kipkarbonades-stap en "the onion and pepper
  mixture" tonen de volle hoeveelheid. DEVICE-TEST rij 68. 703 tests.
- **Foto bij ✓ Gekookt (wens Gabi):** 📷 Foto toevoegen in het Gekookt-venster (zonder `capture`, dus
  ook uit de fotobibliotheek). De foto wacht in het venster tot Bewaar, en krijgt de datum van de
  kookbeurt; wegvegen bewaart niets. DEVICE-TEST rij 67.
- **Boodschappen zelf typen (bug Stijn, 17 okt):** "200 gram boter" kwam als "gram boter" onder Overig:
  het vak las alleen een los getal. Nieuw: src/domain/shopinput.ts (`parseShopInput`, `splitShopList`)
  leest getal + eenheid + naam (parseQty van de parser; eenheden alleen in de typtaal; "ons"/"pond" als
  gram; "3 x 200 gram"; Engels "2 cans of chickpeas"; "een paar bananen" blijft tekst; "2 blik tomaten",
  "pak choi", "hand cream" houden hun eigen naam); "1,5 liter melk" blijft één regel. Engelse weergave van
  "2 dl" werd "2 ml": amountText rekent nu om. Nieuw ingrediënt "bloemen" (bos bloemen ≠ bloem).
  Review-workflow (2 reviewers + verifier): 15 van 20 bevindingen bevestigd en gerepareerd. Nog niet:
  verpakkingswoorden zonder eenheid in units.json (doos, tube, net, krat) — die gaan als tekst naar de
  afdeling van het product. DEVICE-TEST rij 69.
- **Vraag Gabi over de glutenvrij-badge:** geen bug. De badge telt kookbeurten van glutenvrije
  recepten (5 nodig), niet het maken van een versie; in de browser nagespeeld: versie maken 0/5,
  één keer gekookt 1/5.

## PAUZE (15 okt, avond) — volgende stap: de spec-ronde door Fable (zie "Werkwijze vanaf 15 okt")
Ronde 13 okt deel 1 staat online. Stijn koos Home-variant **A+** (docs/home-voorstel.md). Op zijn "door"
schrijft Fable eerst de bouwspecs in docs/specs/ voor: Home A+, 6B + 13E, 13F, 13D, 6C, 6D; daarna bouwt
Opus 5.5 ze blok voor blok. Niets in de werkmap; `main` is schoon.

## Afgerond 15 okt (avond): ronde 13 okt deel 1 (vier bouwers + integrator → 3 reviewers → skeptici → fixer → Haiku-gate; 8 bevindingen gerepareerd)
- **In & uit** (voorheen Inbox, route /inbox): Dexie v7 met tabel `events` (ShareEvent: in/uit, wat, aan/van
  wie, aantal, recept-ids); 'in' bij elke import en bij een kaartje, 'uit' bij elke geslaagde recept-/
  kaartje-/bundel-share (niet bij lijst/weekplan/back-up); tabs **Ontvangen** (met datum en van wie) en
  **Gedeeld** (datum, aan wie, wat; tik → recept(en)); plakvak bovenaan; events mee in de back-up (dedupe).
- **Sorteren** in Recepten: A–Z · Recent bekeken (src/recent.ts, localStorage) · Eigen · Eigen & ontvangen
  (onthouden); zoeken en chips werken in elke stand, letterrail alleen bij A–Z.
- **Browser-melding** (src/components/BrowserNotice.tsx, alleen op een telefoon in een browsertab): per
  platform eerlijke installatie-uitleg; Android buiten Chrome: "Je zit nu in Opera …" + **Open in Chrome**
  (intent-link met fallback "Kopieer de link") — die waarschuwing wordt niet weggesnoozed; in Chrome:
  "wat je hier bewaart komt ook in de app". Meer → Hulp & over → **Links openen in de app** (stappen per
  platform). Landingspagina (iPhone): 1 Kopieer · 2 Open de app → Meer → In & uit · 3 Plak van klembord.
  **Nog te bevestigen op een echte Android-telefoon**: of de intent-link met een #r=-fragment echt Chrome
  opent (DEVICE-TEST rij 62).
- **Opslag**: twee kaarten "Back-up voor mezelf" en "Mijn recepten aan iemand geven", elk met "Bewaar of
  deel" → Delen / Download met één zin uitleg; Herstel met uitleg; eerlijke teksten per telefoon.
- **Curator-pagina verwijderd** (CuratorScreen.tsx, route, Meer-rij, tests, 33 i18n-keys, CSS; CLAUDE.md
  mappenlijst bijgewerkt; DEVICE-TEST rij 48 vervallen). Engels van een klassieker verbeteren = editor.
- docs/home-voorstel.md (twee varianten; Stijn koos A+). DEVICE-TEST rijen 61–63. 659 tests.

## Afgerond 15 okt: blok 6A-2 + 13A(1) + 13C (drie bouwers + integrator → 3 reviewers → skeptici → fixer → Haiku-gate; 14 bevindingen gerepareerd)
docs/phase-6-spec.md 6A punten 9, 10, 13, 14, 16, 17 + ronde 13 okt 13A (deel 1) en 13C. Kern:
- **Plak-domein**: src/domain/paste-recipe.ts (websiterecept → naam/porties/tijd/regels/stappen/taal/
  confidence/leftovers; 17 fixtures in tests/fixtures/paste, 9 NL + 8 EN, bereiding ingekort), src/domain/
  paste-classify.ts (classifyPaste: empty → tokens → member → bundle → ai → website → unknown), photo-import.ts
  normalizePastedAnswer (markdown-escapes, code-fences, markers midden in een regel, in elkaar geschoven
  ingrediëntregels; Stijns uiensoep-voorbeeld → 13 regels) en de prompt in één codeblok ("tik op Kopieer
  code"); parser.ts: "naar smaak/naar wens/to taste" overal in de regel, "zout peper" → zout-en-peper,
  vage hoeveelheid in haken ("[een snufje]") = notitie. Golden byte-identiek.
- **Universeel plakvak**: src/components/UniversalPaste.tsx + src/paste.ts (classificatie → actie), in
  Toevoegen (defaultAction 'recipe'), Inbox ('import') en Huishouden ('member'); oude losse plakvakken weg.
  "+"-menu: Zelf schrijven · Plak een recept (/add?mode=paste) · Met AI (/add?mode=ai) · Kies een bestand.
  Editor: websiteroute met "Controleer"-kader (→ ingrediënt / → stap / weg), feedbackregel, labels/categorie
  uit een AI-antwoord gevuld (metaManual).
- **WordPicker** (src/components/WordPicker.tsx, src/domain/line-words.ts): woorden van een ?-chip aan/uit
  (groen = ingrediënt, grijs = opmerking), "Koppel zo" via de bestaande override-API (raw blijft),
  Link-vraag "variant van X of nieuw ingrediënt?" in IngredientPicker.
- DEVICE-TEST rijen 58–60. 646 tests.
**Daarna gebouwd:** ronde 13 okt deel 1 (zie boven). **Resterende volgorde:** specs door Fable → Home A+
→ 6B + 13E (labels, lactosevrij, keukens, nagerecht/gebak/bijgerecht/ontbijt & lunch, 20 bijgerechten) →
13F (inbouwen met id-migratie) → 13D (varianten als tabs) → 6C → 6D → Z → Fable-eindcontrole.

## Afgerond 9 okt: blok 6A-1 (vier bouwers + integrator → 3 reviewers → skeptici → fixer → Haiku-gate; 10 bevindingen gerepareerd)
docs/phase-6-spec.md 6A punten 2–8, 12, 15, 18. Kern: src/cooklog.ts `recordCooked` (zelfde stappen als de
kookstand: milestones, weekplan-vinkje alleen bij "vandaag", badges) + CookedSheet ("✓ Gekookt" op het recept:
vandaag/gisteren/datum, sterren, notitie; "Beoordeel" voor een kookbeurt zonder sterren, ook op Home met
`?rate=<entry-id>`); MoreScreen in vier inklapbare groepen + losse rij Opslag (stand in localStorage
`recepten.more.groups`), Feedback voor Stijn (shareText met versie/kanaal/build/toestel, geen nummers in
code), ☕ Steun dit project → https://bunq.me/StijnRutgers (Meer én Het verhaal), "Deel je nieuwe recepten"
met voorbeeldkader, installeerkaart (Android "Installeer de app"; iPhone inklapbaar, "± 2 MB");
spraak: repeat/ingredients/timeLeft (+ guards tegen keukengepraat) en ?-knop met VoiceHelp; 14
profielkleuren (contrast ≥ 4,5:1); voorraadkast-vinkje in gewone taal + eigen ingrediënt achteraf
bewerken (vlaggen, eenheid); curator toont de effectieve EN-weergave, "Verbeter in het woordenboek" alleen
bij eigen ingrediënten (ingebouwd = via Feedback); CheckRecipes "Categorie: …" / "Labels: …".
DEVICE-TEST rijen 54–57 + oudere rijen die naar de oude Meer-indeling wezen bijgewerkt. 539 tests.

## Afgerond 8 okt: blok F (drie bouwers + integrator → 3 reviewers → skeptici → fixer → Haiku-gate; 10 bevindingen gerepareerd)
- **Ledenkaartje `#f=`** (ADR-0004, alinea 8 okt): envelop `{ v: 2, t: 'f', f: { id, name, color, lang, deviceId? } }`,
  bevroren tokens in tests/fixtures; token.ts/router.ts/boot.ts/landing.ts kennen `f`. Meer → Huishouden:
  "Mijn kaartje" (Deel mijn kaartje = één `{text}`, Kopieer link, Toon QR alleen achter Experimenten) en
  "Voeg lid toe via link of plak"; de Inbox toont een `#f=` als kaart "Voeg <naam> toe aan je huishouden"
  (Android via de link, iPhone via plakken); "Stuur nieuwe naar …" toont huishoudleden als eerste keuze.
  Setting `device.id` = stabiel telefoon-id (ProfilesScreen `ensureDeviceId`). Eerlijke grens: een app van
  vóór blok F zegt bij een `#f=` "geen leesbaar recept" (v blijft 2), niet "update de app" — beide telefoons
  eerst bijwerken.
- **Receptvarianten**: data/swaps.json (77 swaps, `npm run validate:data` controleert ids en dieetvlaggen),
  src/domain/variants.ts (planVariant/makeVariant), `Recipe.variantOf`, repo.variantsOf, VariantSheet;
  het recept toont "Maak glutenvrije/vegetarische/vegan versie", "Ook als: …" en "Versie van …".
- Reviewfixes: variant zet metaManual (anders haalt "Controleer mijn recepten" het dieetlabel weer weg);
  geteld product → gewichtsproduct via gramsPer ("4 kipfilets" → "800 g tofu"); eenheidswoord-aliassen
  slokken de eenheid niet meer op; kooknotitie van een swap komt op de regel; kaartje van een nieuwe
  telefoon vervangt het oude lid (zelfde naam) i.p.v. een verborgen dubbel; "sinds"-historie in
  "Stuur nieuwe naar …" gevouwen vergeleken; afzender wordt alleen op naam herkend (eerlijk in code).
- Groen op 8 okt: check, test (521), build, build:next, validate:data. DEVICE-TEST rijen 52 en 53.
  CLAUDE.md invariant 7 en de "Also:"-regel noemen `#f=` nu ook.

## Afgerond (ter info)
Blok E (gebouwd met Opus 5.5, zie PAUZE hieronder): data/ingredients.json 378 → 1601 producten
(10 thematische slices in data/work/block-e/, samengevoegd door data/work/block-e/merge.mjs met dedupe;
beslissingen staan in dat script), parser-dekking blijft 1883/1883, 2 regels beter (vegagehakt);
Woordenboek-scherm met gangpadfilter, entry-weergave met vlaggen, "+ Nieuw ingrediënt", "Toon meer".
Kleine wensen 3 okt: "Alles klaar ✓" op Klaarzetten; spraakcommando's uit op iPhone (canListen()).
DEVICE-TEST rij 50 (woordenboek) en 51 (zekerheidscheck Opus-werk), in gewone taal.

Blok D: Dexie v6 photos-tabel + src/photo.ts (canvas ≤1024px WebP/JPEG, EXIF-rotatie), foto-hero +
galerij + overlay op het recept, "Foto toevoegen" bij Gekookt!, back-up "Met foto's" (default uit),
fotobadges live; src/print.ts + print.css (recept 1×A4 / ingrediënten / lijst met gangpad-kolommen+☐)
+ "Kopieer als tekst" (domain/recipe-text.ts, iOS-hint i.p.v. dode printknop); StoryScreen met
huishoudleden; CuratorScreen /more/curator (status machine/gecontroleerd/ontbreekt, EN-only patches
via saveOverride + text{en:'human',reviewedBy}, "Stuur correcties" via bestaande patch-envelopes);
Experimenten-switch; QR op het recept-deelscherm (qrcode-dependency, ADR-0007, lazy chunk);
DEVICE-TEST rijen 46–49. Eerder: blok C badges (commit e7298d8), blok B kookstand+ (4e4519e).

## Fable-review van het Opus-werk — afgerond 8 okt 2026 (ter info)
Blok E en de extra's van 3 okt waren met Opus 5.5 gebouwd zonder reviewronde. Fable heeft ze
nagelopen (workflow wf_7b8c69c0-cb4: 5 reviewers → skeptici → data-fixer + code-fixer → Haiku-gate):
- Data: taal en vlaggen bleken netjes (alle 1223 entries gelezen); 15 geverifieerde correcties
  (o.a. "coffee pad", "cold cuts", 3 vega-vervangers vegan→false, maïs-trema's, perishable/staple);
  nieuw: sultana, platte-perzik (geen "flat-leaf peach" meer); aliassen koosjer zout→zout,
  elstar/jonagold/granny smith/pink lady→appel, philadelphia→roomkaas, mie→noedels (niet eiermie:
  supermarkt-mie bevat geen ei), botrytis-/sémillonwijn→dessertwijn. **DATA_VERSION 3 → 4** (via
  tools/migrate-from-recepten2.ts + npm run migrate); golden hergenereerd (7 regels, allemaal beter).
  Bump in de browser getest: profiel, kooklog, favorieten en instellingen blijven staan, alleen de
  klassiekers worden ververst.
- Code: **vertaal-plakbug (6A.1) gefixt** — parseTranslationAnswer kent nu taalblokken ("=== NL ===",
  "English:", "Original/Translation" …) en krijgt de doeltaal mee; 10 nieuwe tests. Oorzaak was niet
  de UI-taal maar de blokvolgorde in het AI-antwoord ("eerste blok wint"). Al vastgelopen recepten
  herstellen zichzelf niet: in de editor (stand "beide") het verkeerde EN-vak leegmaken en opnieuw
  plakken. IngredientPicker krijgt de taal van de regel mee (6A.14-deel); detail-aliassen niet meer
  dubbel; diet.ts: qualifier "plantaardige" = veg+vegan, "vegetarische" = veg (vegan onzeker);
  "N overgeslagen (stond er al)" in de vertaalstatus.
- **Landingsbundel (iPhone-deelpagina):** woordenboek wordt lazy geladen ná de eerste weergave;
  share-chunk 572 → 57 kB (gzip 107 → 20 kB), landing 12,6 kB; woordenboek apart in data-*.js.
- DEVICE-TEST rij 42 en PLAN.md §0 "Spraak": iPhone-spraak staat bewust uit.
- Let op voor smoke-tests: de dev-database (localhost) is tijdens de review door een testagent
  gereset; er staat nu een profiel "Test" met één kookbeurt in.

## Daarna, blok voor blok, elk apart online — volgorde (bijgewerkt 8 okt 2026)
1. ~~Fable-review van het Opus-werk~~ (afgerond 8 okt)
2. ~~F vrienden via link/QR + varianten~~ (online 8 okt; telefoontest DEVICE-TEST 52–53 volgt later)
3. **Fase 6 — Stijns wensenlijst van 6 okt**, uitgewerkt in **docs/phase-6-spec.md**:
   6A snelle verbeteringen en bugs — **6A-1 online 9 okt; 6A-2 (plakken/prompt) volgt** (import-bug naam NL/EN, curator-ingrediënten, "Gekookt" zonder
   kookstand + later beoordelen, installeerkaart, "Stuur nieuwe naar" duidelijker, Meer opgeruimd,
   feedbackknop, meer spraakcommando's + ?-knop, plak-prompt vult labels in) →
   6B labels (lactosevrij, keukens/nationaliteit, labelstap in de editor, vertaalprompt ontbrekende
   ingrediënten) → 6C vaste boodschappenlijst → 6D XP, levels, badge-niveaus, ontgrendelingen.
   Elk blok begint met de open vragen uit dat document.
4. **Z handleiding** (altijd als laatste; voorheen "G").
5. Daarna testen Stijn en Gabi kritisch op de telefoons, en volgen verbeterrondes.
Stijn zegt per blok "door". De volgorde mag hij altijd omgooien.

## Blok Z — Handleiding (wens Stijn 3 okt 2026; bewust als LAATSTE, "als alles helemaal goed is")
Eén duidelijke, zoekbare, geordende handleiding waarmee je alle functies kunt verkennen — géén
testpagina's meer. Voorstel (bevestigen bij de start van G): in de app als Meer → Handleiding,
tweetalig, met zoekveld en onderwerpen in een logische volgorde (eerste keer · recepten · koken ·
week & boodschappen · delen & ontvangen · woordenboek · badges · instellingen · iPhone vs Android),
per functie: wat het doet, waar je tikt, en wat je dan ziet; tekst in een databestand
(bv. data/handbook.json) zodat hij los te onderhouden is. docs/DEVICE-TEST.md gaat daarin op
(de "probeer het"-stappen). Idee Stijn: DEVICE-TEST, het Apparaatcheck-scherm en de Curator op één
hoop (bv. Meer → "Testen & nakijken") — doen als dat handig blijkt.
Volgorde (Stijn): eerst het plan incl. extra's netjes af (F, fase 6, Z); pas dán testen en
kritisch kijken op de telefoons, daarna verbeterrondes.
Tweede versie erbij (6 okt): een handleiding "achter de schermen" voor Stijn (XP-berekening, waar
data staat, back-ups, delen), zie docs/phase-6-spec.md blok Z.
iPhone-spraakcommando's: bewust uit (3 okt) — canListen() is false op iOS; voorlezen werkt wel.

## Werkwijze vanaf 15 okt 2026: Fable ontwerpt, Opus bouwt, Fable controleert één keer aan het eind
Besluit Stijn (15 okt), om ±80 % Fable te besparen:
1. **Fable schrijft bouwspecs** (één spec-ronde, na ronde 13 okt deel 1) voor alle resterende blokken behalve
   de handleiding: Home A+ (13 okt deel 2), 6B + 13E (labels, lactosevrij, keukens, nieuwe categorieën +
   20 bijgerechten), 13F (inbouwen met id-migratie), 13D (varianten als tabs + "Tip van de maker"), 6C (vaste
   lijst), 6D (XP/levels/badges/avatar — **dit plan moet héél goed zijn**). Specs komen in docs/specs/<blok>.md:
   gedrag met NL+EN-teksten, datamodel, bestandsverdeling per bouwer, contracten, invarianten, testplan +
   acceptatiechecks, DEVICE-TEST-rijen, en een **controlelijst voor Fable**. Expliciet: wat Opus niet zelf
   mag beslissen.
2. **Opus 5.5 bouwt** blok voor blok volgens de specs (workflow met bouwers → integrator → Haiku-gate; de
   review-fan-out mag Opus zelf beperkt doen), Haiku voor het sjouwwerk. Kleine blokken, want ook Opus kan
   halverwege op een limiet stuiten: hervatten met resumeFromRunId, eerst de werkmap bekijken.
3. **Fable controleert één keer kritisch aan het eind**, ná de handleiding (blok Z), over alles wat Opus
   bouwde; alleen 13F (id-migratie) en 13D (deelformaat) krijgen vóór livegang een korte Fable-blik als
   Stijn dat wil. Gevonden fouten worden dan in één verbeterronde gerepareerd.

## Werkwijze (afgesproken 7 okt 2026, om de weeklimiet te sparen)
- **Fable is de bouwer en de controleur.** Ontwerp, ADR's, parser, share-token-codec, migraties,
  merge-logica en de Engelse teksten voor Gabi blijven bij Fable (invarianten 1–4).
- **Haiku voor afgebakend sjouwwerk**, als goedkope losse sessie of als `model: 'haiku'` voor
  mechanische stappen in een workflow: `npm run check/test/build/validate:data` draaien en fouten
  samenvatten, zoekwerk, i18n-keys NL+EN toevoegen, hernoemen, CSS-tokens, STATUS.md/DEVICE-TEST.md
  bijwerken, simpele batches met een duidelijk patroon. **Fable loopt daarna na** wat Haiku veranderde.
- Workflows: geen grote review-fan-outs als het niet nodig is; per stap het lichtste model dat het
  aankan; vertel Stijn vooraf ongeveer hoe zwaar een blok wordt. Let op: een hervatte workflow haalt
  niets uit de cache als het eerste agent()-call mislukte (de cache werkt op een ongebroken reeks).
- **Zichtbaar tijdens het werk (wens Stijn):** bij de start van een workflow het takenpaneel tonen
  (daar loopt de voortgang per agent en fase live mee; in de terminal: /workflows), de tijdlijn
  (https://claude.ai/artifact/6LXkS8KpLeqJfkXLYPrg3L) bijwerken met het blok dat loopt en welke
  agents er per fase aan werken, en na elke deploy de live app openen in het browserpaneel.

## Praktisch
- Git/gh niet in PATH van de tool-shell: `export PATH="/c/Program Files/Git/cmd:/c/Program Files/GitHub CLI:$PATH"` (Bash) of absolute paden.
- Commits in het Nederlands, afsluiten met de `Co-Authored-By:`-regel van het model dat de commit maakt.
- Gabi (iPhone, Engels) test mee en schrijft soms zelf in de chat — in het Engels antwoorden.
- Open bugs/wensen: zie PLAN.md §0 (rijen van 29/30-09) en docs/DEVICE-TEST.md.
- Blok B t/m E staan nog niet op de telefoons getest (DEVICE-TEST rijen 41–51). Stijn doet dat
  pas als E, F en G af zijn; vanaf blok G via de handleiding in plaats van het testdocument.
