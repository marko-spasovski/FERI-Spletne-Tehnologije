# FitnessBuddy – testni primeri (vir resnice za avtomatizacijo)

> **Kako uporabljati:** to datoteko urejaj ročno. Ko spremeniš test (korak, podatek, pričakovani rezultat), jo skupaj z ukazom iz razdelka 1 pošlji agentu UI, ki ponovno ustvari `tests/*.spec.ts`. Skripte nikoli ne popravljaj mimo te datoteke, sicer se razideta.

- Aplikacija: https://fitnessbuddy-client.onrender.com (lokalno `http://localhost:5173`)
- Orodje: Playwright (TypeScript), mapa `Fitness Buddy/e2e/`
- Povezava funkcionalnosti: F-01 registracija · F-02 navade · F-03 cilji · F-04 treningi · F-05 offline + sinhronizacija

---

## 1. Ukaz za agenta UI (kopiraj skupaj s to datoteko)

```
Na podlagi priložene datoteke TESTNI_PRIMERI.md ustvari Playwright (TypeScript) teste, po en
spec v tests/ za vsak TC-xx, ter po potrebi posodobi tests/helpers.ts.

Pravila:
1. Vsak korak iz tabele postane test.step z imenom koraka; v njem je vsaj en expect, ki preverja
   »Pričakovani rezultat« iz iste vrstice (ne le, da se je stran naložila).
2. Testni podatki so natanko tisti iz razdelka »Testni podatki«; datumi so relativni (addDays).
3. Vsak test je neodvisen: ustvari novega uporabnika z newUser() (Date.now() v e-pošti).
4. Brez page.waitForTimeout. Čakaj samo z expect(...) in expect.poll.
5. Selektorji: getByRole, getByPlaceholder, getByLabel, getByText; uporabi razdelek 2.
   CSS selektorje uporabi le, če drugače ni mogoče, in to označi s komentarjem.
6. Predpogoje izvedi na začetku testa, čiščenje (postpogoje) na koncu.
7. Če je v md označeno [ODPRTO], ne ugibaj; v komentar zapiši, kaj je treba preveriti.
8. Ne spreminjaj besedil v md. Če je kaj nejasno, to napiši na koncu odgovora.
```

---

## 2. Referenca vmesnika (selektorji in besedila)

| Stran | Element | Selektor / besedilo |
|---|---|---|
| Navigacija | Povezave | `getByRole('link', { name: 'Today' \| 'Workouts' \| 'Nutrition' \| 'Habits' \| 'Goals' \| 'Controls' \| 'Profile', exact: true })` |
| Navigacija | Avatar | `getByTitle(<e-pošta>)`, vsebina = prva črka imena |
| Navigacija | SyncPill | besedilo `Offline · N queued` |
| Prijava | Registracija | gumb/povezava »Create account«, polja e-pošta, ime, geslo **[ODPRTO: točni selektorji, preveri s codegen]** |
| Habits | Polje | placeholder `New habit (e.g. 8h sleep)` |
| Habits | Gumbi | `Add habit`; ✓ in koš sta ikoni (prvi in zadnji gumb v `listitem`) |
| Habits | Besedilo | `streak · N day(s)`, prazno: `No habits yet. Add one to start a streak.` |
| Goals | Polje | placeholder `Goal (e.g. Run a half marathon)`, oznaki `Start`, `Deadline` |
| Goals | Gumbi | `Add goal`, `Complete goal`, `Reopen`; drsnik `getByRole('slider')` (korak 5) |
| Goals | Besedilo | `progress X% · time Y%`, `on track`, `DONE`; kartice `Active`, `Completed`, `Overdue`, `Total` |
| Workouts | Polja | placeholder `Exercise (e.g. Bench press)`, oznake `Sets`, `Reps`, `Min` |
| Workouts | Gumb | `Log workout for today (<datum>)`; filtri `All`, `Today`, `input[type=date]` |
| Workouts | Besedilo | `S×R · Mmin · <datum>`; kartice `Sessions`, `Total minutes`, `Avg duration` |
| Nutrition | Polja | placeholder `Meal (e.g. Oats & berries)`, oznake `Type`, `Amount`, `Unit` |
| Nutrition | Gumb | `Log food for today (<datum>)` |
| Nutrition | Besedilo | `<amount> <unit>`, kartice `Calories total`, `Entries` |
| Profile | Gumb/besedilo | `Force sync`, `N events waiting` |

---

## 3. Testni primeri

### TC-01 – Registracija novega uporabnika
- **Funkcionalnost:** F-01 · **Prioriteta:** Visoka · **Vrsta:** funkcionalni, ročni/E2E
- **Cilj:** nov uporabnik se registrira in je po registraciji prijavljen.
- **Predpogoji:** aplikacija dostopna, strežnik »zbujen« (odpri `/api/auth/me` in počakaj do 60 s); e-pošta še ni registrirana.
- **Testni podatki:** e-pošta `fb.test.<Date.now()>@example.com`, ime `Test Uporabnik`, geslo `Test1234!`

| # | Korak | Pričakovani rezultat |
|---|---|---|
| 1 | Odpri aplikacijo. | Prikaže se prijavna stran z možnostjo »Create account«. |
| 2 | Klikni »Create account«. | Prikaže se obrazec z e-pošto, imenom in geslom. |
| 3 | Vnesi podatke in potrdi z »Create account«. | Ni validacijskih napak; registracija uspe. |
| 4 | Preveri stran. | Odpre se stran Today. |
| 5 | Preveri zgornjo desno vrstico. | Avatar s črko »T«; `title` = e-pošta. |
| 6 | Osveži stran (F5). | Uporabnik ostane prijavljen. |

- **Čiščenje:** ni (račun je unikaten; brisanje računa ni na voljo).

### TC-02 – Dodajanje navade in označevanje za danes
- **Funkcionalnost:** F-02 · **Prioriteta:** Visoka
- **Cilj:** navado je mogoče dodati, označiti za danes in streak se pravilno povečuje.
- **Predpogoji:** prijavljen nov uporabnik; ni navad.
- **Testni podatki:** ime navade `ZTIS_TC02_Voda`

| # | Korak | Pričakovani rezultat |
|---|---|---|
| 1 | Klikni »Habits«. | Naslov »Habits & Goals«, zavihka Habits/Goals; piše »No habits yet. Add one to start a streak.« |
| 2 | V polje »New habit (e.g. 8h sleep)« vnesi `ZTIS_TC02_Voda`. | Vrednost je vidna v polju. |
| 3 | Klikni »Add habit«. | Navada v seznamu, polje prazno, »streak · 0 days«, ✓ neobarvan. |
| 4 | Klikni ✓. | ✓ obarvan modro, »streak · 1 day«. |
| 5 | Osveži stran, odpri »Habits«. | Navada, ✓ in »streak · 1 day« ohranjeni. |
| 6 | Ponovno klikni ✓. | Oznaka odstranjena, »streak · 0 days«. |

- **Čiščenje:** izbriši navado s košem.

### TC-03 – Ustvarjanje cilja in posodabljanje napredka
- **Funkcionalnost:** F-03 · **Prioriteta:** Visoka
- **Cilj:** cilj z začetkom in rokom, sprememba napredka, zaključek in ponovno odprtje.
- **Predpogoji:** prijavljen nov uporabnik; kartice Active/Completed/Overdue/Total = 0.
- **Testni podatki:** naziv `ZTIS_TC03_Tek5km`, Start = danes, Deadline = danes + 30 dni, napredek 50 %

| # | Korak | Pričakovani rezultat |
|---|---|---|
| 1 | Klikni »Goals«. | Kartice 0/0/0/0; piše »No goals yet. Set your first one above.« |
| 2 | Vnesi naziv, Start (danes), Deadline (+30 dni). | Vrednosti prikazane v poljih. |
| 3 | Klikni »Add goal«. | Kartica cilja; »progress 0% · time 0%«, »on track«; kartice 1/0/0/1. |
| 4 | Drsnik nastavi na 50. | »progress 50%«, »on track«. |
| 5 | Osveži stran, odpri »Goals«. | Napredek 50 % ohranjen. |
| 6 | Klikni »Complete goal«. | 100 %, značka »DONE«, naziv prečrtan; Active 0, Completed 1. |
| 7 | Klikni »Reopen«. | 0 %, »DONE« izgine, spet »Complete goal«. |

- **Čiščenje:** izbriši cilj s košem.

### TC-04 – Beleženje treninga in statistika
- **Funkcionalnost:** F-04 · **Prioriteta:** Srednja
- **Cilj:** trening se shrani z vnesenimi vrednostmi, statistika pokaže pravilne vsote.
- **Predpogoji:** prijavljen nov uporabnik; ni treningov (Sessions 0, Total minutes 0, Avg duration 0).
- **Testni podatki:** vaja `ZTIS_TC04_Bench`, Sets 3, Reps 10, Min 45

| # | Korak | Pričakovani rezultat |
|---|---|---|
| 1 | Klikni »Workouts«. | Kartice 0; piše »No workouts yet. Log your first session above.« |
| 2 | Vnesi ime, Sets 3, Reps 10, Min 45. | Vrednosti prikazane; gumb »Log workout for today (<datum>)«. |
| 3 | Klikni »Log workout for today«. | Vnos »3×10 · 45min · <datum>«; polje imena prazno. |
| 4 | Preveri kartice. | Sessions 1, Total minutes 45, Avg duration 45. |
| 5 | Filter »Today«; nato včerajšnji datum. | Danes: vnos viden. Včeraj: »No workouts on <datum>.« |
| 6 | Osveži stran. | Trening in statistika nespremenjena. |

- **Čiščenje:** izbriši vnos; kartice se vrnejo na 0.

### TC-05 – Obrok brez povezave in kasnejša sinhronizacija
- **Funkcionalnosti:** F-05 · **Prioriteta:** Zelo visoka
- **Cilj:** obrok se brez povezave shrani lokalno, označi kot čakajoč in se po vrnitvi povezave sinhronizira brez podvojitve.
- **Predpogoji:** prijavljen nov uporabnik; Service Worker aktiven; SyncPill brez »Offline«; ni vnosa `ZTIS_TC05_Oves`. Priporočeno: `npm run build && npm run preview`.
- **Testni podatki:** naziv `ZTIS_TC05_Oves`, Type Food, Amount 400, Unit kcal

| # | Korak | Pričakovani rezultat |
|---|---|---|
| 1 | Izklopi povezavo (Playwright: `context.setOffline(true)`). | SyncPill »Offline · N queued«. |
| 2 | Odpri »Nutrition« in vnesi obrok. | Gumb »Log food for today (<datum>)«. |
| 3 | Klikni »Log food for today«. | Vnos »400 kcal«; Calories total 400; Entries 1; število čakajočih se poveča. |
| 4 | Osveži stran brez povezave. **[ODPRTO: preveri, ali aplikacija to podpira]** | Vnos je še viden (lokalna shramba). |
| 5 | Vklopi povezavo. | SyncPill ni več »Offline«. |
| 6 | Odpri »Profile«, klikni »Force sync«. | 0 čakajočih dogodkov (»0 events waiting«). |
| 7 | Odpri »Nutrition«; preveri API `GET /api/nutrition`. | V UI natanko en vnos; na strežniku natanko en zapis z nazivom `ZTIS_TC05_Oves`. |

- **Čiščenje:** izbriši vnos (lokalno in na strežniku).

---

## 4. Matrika sledljivosti

| ID | Funkcionalnost | TC-01 | TC-02 | TC-03 | TC-04 | TC-05 |
|---|---|:-:|:-:|:-:|:-:|:-:|
| F-01 | Registracija in prijava | ● | | | | |
| F-02 | Navade: dodajanje, označevanje, streak | | ● | | | |
| F-03 | Cilji: dodajanje, napredek, zaključek | | | ● | | |
| F-04 | Treningi: beleženje in statistika | | | | ● | |
| F-05 | Offline shranjevanje in sinhronizacija | | | | | ● |

*Matrika prikazuje načrtovano pokritost, ne dokaza uspešno izvedenih testov.*

---

## 5. Dnevnik sprememb

| Datum | Test | Sprememba | Razlog |
|---|---|---|---|
| | | | |
