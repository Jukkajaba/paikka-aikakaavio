# Paikka-aikakaavio (prototyyppi)

Yhden tiedoston rakennusaikataulutyökalu: paikka-aikakaavio, Gantt, riippuvuudet, tavoite/toteuma/ennuste, sijaintipuu, resurssit.

- `aikataulun-piirtoprototyyppi.html` – koko sovellus (logiikka + käyttöliittymä)
- `tests/` – Playwright-savutestit (`node tests/smokeN.js`, ajettava tämän kansion juuresta)
- `tests/obsolete/` – vanhentuneiden ominaisuuksien testit, säilytetty historiaa varten
- `stress_500x300.json` – kuormitustestidata (anonymisoitu)

Julkaistu artifact: yksityinen. Ei käytetä entisen työnantajan koodia tai dataa.

## Testit ja julkaisun tarkistus

- **Pilottipolku** `tests/smoke190.js`: pilottiasiakkaan tavallinen työnkulku alusta loppuun käyttöliittymän kautta (uusi projekti, sijainnit, määräluettelon tuonti, piirto, siirto, riippuvuus Ctrl-vedolla, kumoa, Gantt ja tahti, kriittinen polku, tulostus ja PDF, tallennus ja uudelleenavaus, ei virheitä). Jos tämä ei mene läpi, pilottiversiota ei julkaista. Lisää polkuun jokainen pilotille luvattu asia.
- `bash tests/run-all.sh` ajaa kaikki savutestit (`tests/smoke*.js`) ja satunnaistestin (`tests/fuzz.js`, useita siemenlukuja). Palauttaa 0 vain, jos kaikki läpäisevät. Aja ennen jokaista julkaisua.
- Satunnaistestin yksittäinen ajo: `SEED=3 N=300 node tests/fuzz.js` (virheessä tulostuu toimintojen jälki, sama siemenluku toistaa virheen).
- `.github/workflows/test.yml` ajaa saman GitHub Actionsissa (ei vielä kokeiltu).
- Tallennusmuodon muutokset: lisää siirtorutiini `MIGRATIONS`-listan loppuun (ei koskaan muuteta vanhoja). Uudemmalla versiolla tehtyä projektia ei tallenneta takaisin.
- Julkaisun yhteydessä päivitä `APP_BUILD` (näkyy ongelmailmoituksessa ja virheraporteissa).

## Virheiden näkyvyys
- Kaikki ohjelman virheet kirjataan (`window.__diag`): viesti, kohta koodissa (tiedosto:rivi, ei osoitteita), aikaleima, toistojen määrä. Virheet säilyvät laitteella uudelleenlatauksen yli (`localStorage` `aik-diag-v1`, enintään 20), joten kaatumista edeltänyt virhe ei katoa. Selaimen vaaraton ResizeObserver-huomautus ohitetaan.
- Käyttäjä näkee virheestä huomautuksen (enintään kerran minuutissa), josta pääsee suoraan Ilmoita ongelma -ikkunaan. Ongelmailmoitukseen tulevat mukaan kaikki kirjatut virheet.
- Automaattinen lähetys (`DIAG_REMOTE`, oletuksena pois): kun päällä, jokainen uusi virhe tallennetaan tietokannan `diag/`-kokoelmaan vain teknisin tiedoin (versio, virhe, kohta, viimeiset toiminnot, määrät), ilman projektin nimiä tai sisältöä. Päätetään ennen pilottia ja kerrotaan tietosuojaselosteessa. Testeissä päälle `window.__diagRemote = true`.
- Testit: `tests/smoke189.js`.

## Projektin kalenteri
Projektilla on alkupäivä, työviikko (ma–su), valinnainen suomalaisten pyhien vapaapäivät, omat poikkeukset ja työtunnit/pv. Aikajana näyttää kalenteripäivät, vapaat harmaana; työ ei etene vapaina. Viikkonumerointi alkaa projektin alkuviikosta. Tallennusversio 2 (cal).
