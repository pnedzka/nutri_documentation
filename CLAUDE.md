# CLAUDE.md: kontekst projektu

Repo `pnedzka/nutri_documentation`. Opis funkcji i wdrożenia jest w `README.md`; zasady wspólne dla aplikacji Nutri Partners są w `CLAUDE.md` repo `pnedzka/nutri_hub` (Intranet).

Właściciel: Paweł Nędzka. Rozmawiamy po polsku.

**Nazewnictwo (1.12.2026):** `nutri_hub` (https://nutripartners.vercel.app) to **Intranet** (dawniej „centrum aplikacji”); aplikacja na Firebase to **stary intranet**. Link powrotny w belce i stopce to „Intranet”. Nazwy techniczne (`HUB_URL`, `VITE_HUB_URL`) zostają.

## Środowiska: dev i produkcja (od 18.10.2026)

Wspólne zasady, zmienne, procedura wydań i pułapki są w `CLAUDE.md` repo `pnedzka/nutri_hub` (sekcja „Środowiska”). Skrót dla tej aplikacji:

| | Produkcja | Dev |
| --- | --- | --- |
| Gałąź | `main` | `develop` i gałęzie PR-ów |
| Adres | https://nutridocumentation-nxdi.vercel.app | https://nutridocumentation-nxdi-git-develop-nutri-partners.vercel.app (tylko po zalogowaniu do Vercela) |
| Supabase | `nutri-documentation` (`edzjkumjutffodfpasmf`) | `nutri-dev` (`xmcwvpgtaxlpswxghuqq`), konto testowe `p.nedzka@nutripartners.co` |
| Zmienne w Vercelu | Production | Preview: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (baza dev), `ANTHROPIC_API_KEY`, `VITE_HUB_URL` (Intranetu dev) |

- Dokumenty i pliki (Storage: `originals`, `outputs`) z dev trafiają do `nutri-dev`, nie do produkcji.
- Serwer bierze `SUPABASE_SERVICE_ROLE_KEY` przed `SUPABASE_SECRET_KEY`. Produkcyjny `SUPABASE_SERVICE_ROLE_KEY` jest tylko w Production, więc Preview używa klucza dev. Nie dodawać go do Preview.
- **Schemat bazy:** `db/schema.sql` to pełny opis obu baz. Zmianę stosuje się najpierw na `nutri-dev` (MCP Supabase), a przy wydaniu na produkcji, przed scaleniem do `main`. Build nie migruje bazy (brak `POSTGRES_URL_NON_POOLING`). MCP Supabase zawiesza się na `drop …`, więc SQL dzielić na części.
- Wydanie tylko po „wdrażaj”: PR `develop` → `main` scalany merge commitem, potem sprawdzić wdrożenie produkcyjne.

## Weryfikacja dwuetapowa (od 13.12.2026)

- Admin albo osoba z aplikacją uwierzytelniającą wchodzi tylko z sesją potwierdzoną kodem (`aal2`) albo otwartą jednorazowym linkiem z Intranetu (`amr` `otp`); samo hasło (zapasowy formularz, bezpośrednio Supabase) dostaje 403. Serwer: `shared/session.ts` w `requireUser`; baza: `private.session_ok()` w `is_admin()` i `can_use_app()` (`db/schema.sql`; migracja `mfa_trusted_session_rls`: dev 13.12.2026, produkcja przy wydaniu). Ten sam plik `session.ts` jest w whoisowner i stopkach.

## Górna belka i stopka (od 12.11.2026)

- `src/components/AppHeader.tsx` i `src/components/Footer.tsx` to identyczne kopie plików z `nutri_hub` (wspólne dla wszystkich aplikacji). Zmieniać je w `nutri_hub` i kopiować tutaj bez zmian; to, co dotyczy tej aplikacji, idzie w propsach (w `src/components/Layout.tsx`). Zakładki (My documents, All documents, My account) są drugim wierszem belki (`nav`). Na ekranach logowania stopka jest bez linków. Wersja w stopce w stylu Apple, „Version 26.1” (build tylko w podpowiedzi): numer z roku i `package.json` (podnosić przy każdym wydaniu, zasady w `CLAUDE.md` Intranetu, „Procedura”) i skrót commita.

## Praca z repo

- PR-y idą do `develop` (squash). Na produkcję tylko na polecenie właściciela, zob. „Środowiska” wyżej.
- **Code review automatyczne** (od 20.10.2026): `.github/workflows/claude-code-review.yml` (GitHub Actions, `anthropics/claude-code-action`, plugin `code-review`) komentuje PR raz, gdy powstaje jako gotowy albo przestaje być szkicem (Ready for review), bez ponownego review po kolejnych pushach (ponowne review: oznaczyć PR jako szkic i znów Ready for review); model Claude Sonnet 5.5 (jak w Intranecie, od 14.12.2026); nie blokuje scalania. PR-y wydań (`develop` → `main`) i synchronizacji (`main` → `develop`) pomija. Potrzebuje sekretu repo `ANTHROPIC_API_KEY` (GitHub → Settings → Secrets and variables → Actions, wpisuje właściciel; wymieniony 14.12.2026, bo stary był nieważny: review kończyło się po 0,1 s) i aplikacji Claude na GitHubie. Plugin potrzebuje w `--allowedTools` poleceń `gh pr view/diff/comment` (bez nich kończy się bez komentarza). Akcja działa tylko wtedy, gdy plik workflow jest identyczny na `main` (domyślna gałąź), więc jego zmiany wprowadza się na `main`. Przed scaleniem PR-a poczekać na komentarz `claude[bot]`.
- Błędy: Sentry (`SENTRY_DSN`, `VITE_SENTRY_DSN`); na serwerze `logError` zamiast `console.error`, bez treści dokumentów w zgłoszeniach. Zob. README („Monitorowanie”) i README Intranetu („Monitorowanie i błędy”).
- Sandbox Claude Code nie łączy się z supabase.co ani *.vercel.app. Używaj narzędzi MCP: Supabase, Vercel.
