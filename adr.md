
## ADR-1: Wybór architektury trójwarstwowej

| Pole | Treść |
|---|---|
| **Decyzja** | Aplikacja została podzielona na trzy niezależne warstwy: frontend, backend oraz bazę danych. |
| **Kontekst** | Projekt składa się z interfejsu użytkownika, logiki API oraz trwałego przechowywania danych. Frontend odpowiada za dashboard, formularze, tabelę transakcji i wykresy. Backend obsługuje autoryzację oraz operacje na kategoriach i transakcjach. Baza danych przechowuje użytkowników, kategorie budżetowe i transakcje. |
| **Alternatywy** | Jedna aplikacja monolityczna, np. backend renderujący HTML. Aplikacja bez osobnego backendu, korzystająca bezpośrednio z bazy lub gotowego BaaS. |
| **Uzasadnienie** | Taki podział porządkuje odpowiedzialności: frontend zajmuje się interfejsem, backend logiką API i autoryzacją, a baza danych trwałym zapisem danych. Pozwala to rozwijać i testować każdą część osobno. |
| **Trade-offy** | Rozwiązanie wymaga większej konfiguracji niż monolit. Trzeba obsłużyć komunikację między warstwami, konfigurację CORS, adresy API oraz zależności między usługami. |

## ADR-2: Docker Compose do orkiestracji środowiska

| Pole | Treść |
|---|---|
| **Decyzja** | Frontend, backend i PostgreSQL są uruchamiane przez Docker Compose. |
| **Kontekst** | Aplikacja wymaga jednoczesnego działania kilku usług. Backend potrzebuje bazy danych, frontend potrzebuje backendu, a PostgreSQL wymaga własnej konfiguracji użytkownika, hasła i bazy. |
| **Alternatywy** | Ręczne uruchamianie każdej usługi lokalnie. Instalacja PostgreSQL bez Dockera. Jeden wspólny kontener dla całej aplikacji. |
| **Uzasadnienie** | Docker Compose upraszcza uruchomienie projektu, bo konfiguracja usług, portów, sieci i zmiennych środowiskowych jest zapisana w jednym pliku. Środowisko jest powtarzalne, a baza może być uruchamiana razem z aplikacją bez ręcznej konfiguracji. |
| **Trade-offy** | Docker zwiększa zużycie zasobów komputera. Debugowanie problemów może być trudniejsze, bo trzeba sprawdzać logi kilku kontenerów. Bez znajomości Dockera konfiguracja jest mniej oczywista niż zwykłe uruchomienie programu lokalnie. |

## ADR-3: React + Vite jako technologia frontendu

| Pole | Treść |
|---|---|
| **Decyzja** | Frontend aplikacji został zbudowany w React z użyciem Vite. |
| **Kontekst** | Interfejs zawiera dashboard z wieloma dynamicznymi elementami: formularzem transakcji, tabelą, filtrami, paskami budżetu, podsumowaniami i wykresami. Widok musi reagować na dodawanie, edycję i usuwanie danych. |
| **Alternatywy** | Vue, Angular, klasyczny HTML/CSS/JavaScript, React bez Vite. |
| **Uzasadnienie** | React dobrze pasuje do budowy interfejsu z niezależnych komponentów, a Vite przyspiesza pracę developerską dzięki szybkiemu uruchamianiu i odświeżaniu aplikacji. Komponentowa struktura ułatwia utrzymanie dashboardu. |
| **Trade-offy** | Trzeba ręcznie zarządzać stanem widoku, odświeżaniem danych po akcjach użytkownika oraz obsługą błędów. Struktury danych z API muszą być odwzorowane po stronie frontendu, więc łatwo o rozjazd między frontendem a backendem. |

## ADR-4: REST API jako komunikacja frontend-backend

| Pole | Treść |
|---|---|
| **Decyzja** | Frontend komunikuje się z backendem przez REST API. |
| **Kontekst** | Frontend musi wykonywać operacje logowania, rejestracji, pobierania kategorii, pobierania transakcji oraz tworzenia, edycji i usuwania danych. Endpointy są podzielone na obszary: `auth`, `categories` i `transactions`. |
| **Alternatywy** | GraphQL, tRPC, bezpośrednie połączenie frontendu z bazą danych, renderowanie HTML po stronie backendu. |
| **Uzasadnienie** | REST API dobrze pasuje do operacji CRUD wykonywanych w projekcie. Endpointy są czytelne, łatwe do testowania i odpowiadają głównym zasobom aplikacji: autoryzacji, kategoriom oraz transakcjom. |
| **Trade-offy** | Przy bardziej złożonych widokach frontend może potrzebować kilku zapytań do różnych endpointów. REST nie współdzieli automatycznie typów z frontendem, więc struktury odpowiedzi trzeba utrzymywać osobno. |

## ADR-5: PostgreSQL jako relacyjna baza danych

| Pole | Treść |
|---|---|
| **Decyzja** | Dane użytkowników, kategorii budżetowych i transakcji są przechowywane w PostgreSQL. |
| **Kontekst** | Dane w aplikacji są relacyjne. Użytkownik posiada wiele kategorii i transakcji, a transakcja jest przypisana do użytkownika oraz konkretnej kategorii. Dane finansowe powinny być trwałe i spójne. |
| **Alternatywy** | SQLite, MongoDB, przechowywanie danych tylko lokalnie w przeglądarce. |
| **Uzasadnienie** | PostgreSQL dobrze pasuje do danych z relacjami i pozwala utrzymywać spójność przez klucze obce. Jest stabilnym wyborem dla aplikacji, która przechowuje dane użytkowników, kategorie i historię transakcji. |
| **Trade-offy** | PostgreSQL wymaga osobnej usługi bazy danych oraz konfiguracji połączenia. Lokalna konfiguracja bez Dockera jest trudniejsza niż przy SQLite. Dla małego projektu jest to cięższe rozwiązanie niż prosta baza plikowa. |

## ADR-6: JWT jako mechanizm autoryzacji

| Pole | Treść |
|---|---|
| **Decyzja** | Po zalogowaniu użytkownik otrzymuje token JWT, który jest używany w kolejnych żądaniach do API. |
| **Kontekst** | Kategorie i transakcje są przypisane do konkretnego użytkownika. Backend musi rozpoznać użytkownika dla każdego chronionego endpointu i zwrócić tylko jego dane. |
| **Alternatywy** | Sesje serwerowe, Basic Auth, logowanie przez zewnętrznego dostawcę OAuth. |
| **Uzasadnienie** | JWT pasuje do architektury REST API i osobnego frontendu. Backend może weryfikować użytkownika na podstawie tokenu przesłanego w nagłówku `Authorization`, bez przechowywania sesji po stronie serwera. |
| **Trade-offy** | Trzeba bezpiecznie przechowywać token po stronie przeglądarki. Unieważnianie tokenu przed jego wygaśnięciem jest trudniejsze niż przy sesjach serwerowych. W razie kradzieży tokenu atakujący może wykonywać żądania do czasu jego wygaśnięcia. |