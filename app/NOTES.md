# Almond Anbar — notes for Claude

Technical handoff for any future session working on `app/`. The owner's own handbook is a Claude Doc ("Almond Anbar — İdarəetmə kitabçası"); keep both consistent when behaviour changes.

## What it is
- Single-file vanilla-JS PWA: `app/index.html` (~3.2k lines; HTML+CSS+JS). Service worker `app/sw.js`.
- Live: https://rokinyo123.github.io/Sual-Z-ngiri/app/ (GitHub Pages from `main`).
- Data: Supabase project `qzvyawuhmqdhzawfihzy`, schema **`almond`** only. The `public` schema belongs to the separate "Sual Zənciri" app (root `index.html`, `sw.js`) — never touch either.
- Telegram bot @Almond_anbar_bot = Supabase Edge Function `telegram`, source `app/telegram-function.ts`.

## Deploy flow
1. `git pull origin main` first — another session also commits to `main` (design, `chainRings`, esgarow kit).
2. Edit, then **bump `CACHE` in `app/sw.js`** (`almond-anbar-vNN`) and the version in the footer, or phones keep the old build.
3. Commit on the session branch → push → PR → merge to `main`. Pages deploys in ~1 min.
4. Telegram function and SQL are **not** deployed by git. The owner does it by hand:
   - Function: Supabase → Edge Functions → telegram → Code → replace all with `telegram-function.ts` → Deploy updates. "Verify JWT" must stay off.
   - SQL: owner pastes the file into SQL Editor → Run.
5. Test with Playwright before merging (Chromium is preinstalled; mock the Supabase REST with `TEST_API` or route interception). The login splash needs a "Toxunun" tap and a short delay.

## Data model
- Everything is in `almond.records(kind, id, version, data jsonb, updated_at)`; history in `almond.history`.
- Kinds: `order`, `alert`, `log`, `product`, `meta` (`meta/reset`, `meta/reports`, …).
- Writes go through RPC `put_many` with optimistic versioning. After a reset, `put_many` rejects version-0 inserts of order/alert/log created >5 min before `meta/reset.at` (stale devices re-pushing). Client also drops stale local orders.
- `reset_data()` (security definer, admin only) — in `supabase-reset.sql`. Wipes order/alert/log/meta reports, history, `tg_sent`; keeps catalog and accounts.
- Telegram tables: `tg_chats(chat_id, dept)`, `tg_sent(id)` for dedup (`supabase-telegram.sql`).
- Files: storage bucket `almond-fayllar`.
- Accounts: Supabase Auth users `<name>@almond.local` + `almond.add_member(email, dept, admin)`.

## Domain rules (owner's decisions — do not change without asking)
- Departments: Anbar, Anbar (İnqilab), Texnoloq, Satınalma, Keyfiyyət, Rəhbərlik, Admin. Production departments per item are optional (incl. "Quru").
- Order statuses: `acik` (at Satınalma) → `yolda` → `anbar` (arrived) → `bagli` (closed) / `redd`.
- `hasQC = wh==="Anbar" && !sample && !techOrder`: Keyfiyyət checks only Anbar's own orders; samples (nümunə) and Texnoloq orders skip it.
- Unannounced sample (xəbərsiz nümunə) is held until Satınalma registers it; otherwise a problem for Rəhbərlik.
- Warehouse reports (Anbar + İnqilab home): `hold.t` = `sample` | `noinv` (mal gəldi, qaiməsi gəlməyib) | `noorder` (xəbərsiz mal). **v71: `noorder` no longer goes to Satınalma** — it is closed at once (`holdDone.direct`, status `bagli`), only Rəhbərlik is notified, `held()` excludes it (app + Telegram), `noorderFix()` closes old open ones; stats show it separately (tile "Xəbərsiz mal", per warehouse) and the weekly/monthly Excel has a "Xəbərsiz mal" sheet. The last two are orders with `rep`, no items; Satınalma answers with text (`holdAnswer`) → `bagli`. Open ones are listed in Problemlər, in the 09:30 morning message and in the 16:00 message to Satınalma until answered.
- Satınalma must answer within 12h or the item shows in Problemlər. Late but accepted deliveries are **not** problems — they go to reports.
- Bulk order: **v74 — no split any more** (owner: split-off orders got lost). Receipt keeps every item in the same order; problem items stay there for Satınalma's answer. `splitProblems()` is kept but unused.
- Delete: Admin always (`adminView()`); the sender (Anbar/İnqilab/Texnoloq) only on the same day, before goods arrive (`canOwnEdit`). Edit by the owner resets `yolda`→`acik` and notifies Satınalma.
- Each department sees only its own tabs (`tabsFor`).
- Keyfiyyət keeps all checked orders (30 days + "Hamısını göstər"); expiry warning 7 days ahead. Inspectors: Məcidli Məsumə, Məmmədzadə Aysun.
- Satış tasks (📝 Tapşırıqlar + 📅 Təqvim, separate from Anbar's calendar): Satış (manager, login `satis`) creates tasks, picks assignee (Üzeyir / Elçin / both) and deadline date+time (`due` = `YYYY-MM-DDTHH:MM`). Üzeyir and Elçin have their own logins (`uzeyir`, `elcin`, depts `Üzeyir` / `Elçin`): they see only their own tasks and calendar, mark "Yerinə yetirildi" or "Yerinə yetirilmədi" with a mandatory reason (reason also mandatory after the deadline). Each task = `meta` record `task-<id>` {title,to[],due,by,at,done{st ok|no,by,at,why,late},overAt,deleted}. New task notifies the assignee(s); result notifies Satış; overdue notifies ONLY Satış + Rəhbərlik once (fixed alert id `tk-over-<id>`). Rəhbərlik read-only.
- Requester depts `REQ` = Satış, Üzeyir, Elçin, İstehsalat, Çeşidləmə: own logins (`satis`, `uzeyir`, `elcin`, `istehsalat`, `cesidleme`), order like Texnoloq but pick receiving warehouse (`draft.wh`); they see only their own orders; Anbar/İnqilab/Satınalma see them as normal orders; receipt notifies the requester. Satış tasks are visible only to Satış and Rəhbərlik.
- Warehouse requests (`REQ_W` = Satış, Üzeyir, Elçin): requester picks warehouse + needed date/time (`needAt`). Order gets `req:true`, status `istek` → warehouse presses "Qəbul et" (`reqAcc`, requester notified) → per item "Anbarda var" (`i.rq='give'`) or "Yoxdur" (`i.rq='buy'`) → items in stock are given; missing ones become a normal purchase order P (`from=wh`, `forReq`, `reqFrom`, `needAt`; Satınalma sees the deadline and the arrival date defaults/caps to it). When P is received (`finishReceive`), the request closes (`reqDone`) and the requester is notified. `problem()` ignores req orders; Satınalma only sees the request itself in Sifarişlər. İstehsalat/Çeşidləmə still use the direct purchase flow.
- Meetings and commitments (📋 İclaslar, Rəhbərlik creates; Admin can too): meeting header = `meta` `meet-<id>` {at,title,people[],extra,decision,by,created}; each commitment = `meta` `mt-<meetId>-<n>` {meet,to(dept/person),what,due(optional),at,done,overAt}. Commitments accumulate across meetings and can be added to an old meeting. The assignee sees them on home under "📋 Öhdəliklərim" and can mark done (no reason flow); Rəhbərlik sees by meeting or by person and can mark done. Deadline is only a reminder: `meetSignals()` notifies Rəhbərlik only (fixed id `mt-over-<id>`).
- Daily expense report (💰 Hesabat, İstehsalat + Çeşidləmə only, each sees only its own): `meta` records `exp-<id>` {dept,date,what,amt,photo,at,deleted}; grouped by day with day/month totals.
- Satınalma answer deadline: requester (Anbar/İnqilab/Texnoloq/İstehsalat/Çeşidləmə) may set `ansBy` (datetime); `ansDue(o)` = ansBy or created+24h, used by `overdue`, `leftTxt`, `waitOn`. Satınalma accept box always shows an arrival date per group (also before a firm is chosen) plus "Hamısı üçün eyni gün".
- Keyfiyyət time limit (v65, owner's request; ISO 9001 8.6 / ISO 22000 "conditional release"): `QC_MIN = 60` min from `arrivedAt`. At 30 min left → reminder to Keyfiyyət (`qc-half-ID`); at 0 → Keyfiyyət + warehouse + Rəhbərlik (`qc-late-ID`). Until then Anbar's "Bitir" is disabled with a countdown; after it Anbar may finish → `o.qcSkip {at,by,min}`, log + notify (`qc-skip-ID`). The order stays in Keyfiyyət's list (`qcPend`), in Problemlər ("şərti qəbul") and in the Telegram board until Keyfiyyət checks; a later check sets `qcAt` + `qcLateMin`, bad items → notify warehouse ("malı ayırın"), Satınalma, Rəhbərlik. Card note `qcSkipNote()`. Telegram function has the same `qcLate`/`qcSkipOpen` (owner must redeploy it).
- Keyfiyyət is two-step: "✓ Anbara OK ver" (`qcok`: unmarked items → ok, sets `qcAt` + `qcOpen`) so Anbar can proceed; details (temperature for any item, mfg/exp, inspector) are optional and saved later via "Sifarişi tamamla" (`qcfin` → `qcOpen=false`). Temperature and inspector are no longer required.
- Satınalma's own orders (➕ Sifariş tab, `vBuyNew` / `PT`): 🧪 sample (`buy` mode → existing sample flow), 🏢 office, 📦 cargo, 🔄 swap ("instead of X", reason required) → order `from:"Satınalma"`, `stype`, status `yolda`, firm + date + warehouse + item names required. Office/cargo skip QC. Goods arriving without such an entry → Anbar "📦 Xəbərsiz mal gəldi" → Satınalma + Rəhbərlik, counted in statistics (`st.unann`).
- 🛡 Aktlar (`qa`, meta `qa-<id>`): NCR (`kind:"ncr"`, Keyfiyyət opens: product, type from `QA_TYPES`, description, severity, photo; no prices) → Satınalma answers agree+action / disagree+comment (text required) → Keyfiyyət closes or reopens (comment required). Repeat = same product+type within 60 days → flagged, Rəhbərlik notified (also for severity high). Returns (`kind:"ret"`): Keyfiyyət (Anbar goods, also from the expiry list) or Anbar (İnqilab) (own goods) propose → Satınalma sets return date → Keyfiyyət decides for Anbar goods (İnqilab skips this) → warehouse presses "Qaytarıldı". `qaSignals()` reminds Satınalma daily (fixed ids) while unanswered >24h and when the return date passed. Stats: counts, repeat %, agree/disagree, avg response hours, returns.
- Catalog (📚 Kataloq, v66): Admin and Satınalma (`catEd()`) add firms, add products, assign product→firm (table select, per-firm add/"Firmadan çıxar"), Excel firm–mal import. Deleting firms/products, renaming, size/unit and photos stay Admin-only.
- Excel import: blank row = new order; reads "qalıq" column. Firma–mal Excel: coloured (yellow) cell = firm header, or `Mal | Firma` columns.
- `SINAQ = true` (test mode, session kept in localStorage `almond-sess`). Owner will ask to turn it off and set passwords.

## Look (owner's choice, Nov 2026)
Navy design: splash `#spl` (inline in `<body>`, auto-hides after 2.3s), login `nlLogin()`, loading overlay `nlLoading()` / `ldrHtml()`, navy rounded header, floating bottom tab bar. Default theme is light; 🌙 toggles dark navy. The old lamp/moth login and intro were removed at the owner's request — do not bring them back.

## Key code anchors (app/index.html)
`Cloud` module (`URL0`, `AKEY`, `SINAQ`) ~l.648 · `hasQC` · `problem()` · `splitProblems()` · `notify()` → `Cloud.tg()` · `tabsFor()` · `chainRings()` (ring chain UI).

## Telegram function
- Secrets: `TELEGRAM_TOKEN`, `TG_KOD` (+ Supabase defaults). `APP` constant = site URL for deep links (`#o=ID`).
- `?setup=1` sets the webhook (secret = sha256(token) prefix).
- Commands: `/qosul KOD Şöbə`, `/bugun`, `/geciken`, `/problemler`, `/sobeler`, `/sifaris`, `/hesabat`.
- Work hours 08:00–18:00 Baku (owner, v67): instant alerts (`onAlert`) outside them are NOT sent to Telegram (they stay in the app); the app's Keyfiyyət 1-hour warnings (`qcSignals`) are only created in work hours (`bakuWork`).
- pg_cron (UTC), SQL in `supabase-cron-saatlar.sql`: `almond-seher 0 4` (08:00, per-department "bu gün nə etməlisiniz" via `plan()`/`sendPlan()`; each chat gets its own department, `*`/Rəhbərlik/Admin get all), `almond-gunorta 0 12` (16:00 → Satınalma), `almond-hesabat 45 13` (17:45 Excel), `almond-ehtiyat 55 15` (19:55 backup), `almond-axsam 0 16` (20:00, per-department "nə edilmədi" + day summary for management; last message of the day).

## Backups (free plan has none)
- Bot sends a full JSON backup daily 23:30 Baku (`?backup=1`, cron `almond-ehtiyat`) ONLY to chats connected with `/qosul Ehtiyat KOD` (owner's private chat). File: `{app, made, records:[{kind,id,version,data,updated_at}], tg_chats:[...]}`.
- Restore (owner pastes the file's `records` array into SQL Editor as a literal, or upload to Storage and read it): `insert into almond.records (kind,id,version,data,updated_at) select kind,id,version,data,updated_at from jsonb_to_recordset('<records json>'::jsonb) as x(kind text,id text,version int,data jsonb,updated_at timestamptz) on conflict (kind,id) do update set version=excluded.version, data=excluded.data, updated_at=excluded.updated_at;` Restore `tg_chats` the same way. Do it with the owner step by step.

## Hard rules
- Never put passwords, tokens or the service_role key in the repo, docs or chat; never ask the owner to paste them.
- Never replace the Supabase DB or touch `public`. New SQL must be additive and idempotent.
- No model identifiers in commits/PRs.
- Owner declined (don't re-offer unprompted): photo/scorpion chain login, ordering via Telegram, server-side mayak + phone calls, `/rol` buttons.

## Sadə görünüş (v64)
- Yazılar böyüdü (body 15.5px), köməkçi mətnlər 13.5px.
- Sifariş kartı: `from===wh` olanda yalnız bir ad (`routeTxt`). Zəncirdə yalnız cari addımın adı görünür. Düzəlt/Bağla/Sil kartın altındadır (`ownBtns`).
- Sifarişlər filtrində sayı 0 olan şöbə düymələri gizlidir.
- Menyuda 5-dən çox bölmə varsa: 4 bölmə + "☰ Daha" (aşağıdan açılan `#tsheet`).
- Satınalma "Kim görsün" seçimi bağlı `<details class="more who">` içindədir (`whoOpen`).

## v68 — calmer warehouse home, notifications page
- 🔔 in the header (`#bell`, badge = `myAlerts()`) opens `tab="notif"` (`vNotif`, not in the tab bar; `renderTabs` keeps it). Home shows only one line (`alertsLine`); Texnoloq keeps full alerts on home (it decides on them).
- Anbar / İnqilab home = `whHome()`: 4 tiles (İndi edin · Keyfiyyətdə · Bu gün gələcək · Gecikir, `data-jump` scrolls), "✅ İndi edin" cards (receive-ready, istek, due "Gəldi"), "🔍 Keyfiyyət yoxlayır" as collapsed rows, warehouse reports (xəbərsiz/qaiməsiz) in one `<details>`, link to Sifarişlər instead of the long sent-orders list. Footer moved to `footHtml()`.
- "Gəldi · yoxlanır" count and list use the same filter (the hidden department filter from "Gözlənilir" no longer empties it).
- Keyfiyyət checked on the spot: Anbar may finish at once with "✓ Keyfiyyət yerində yoxladı → Bitir" (`receivelive` → `o.qcSkip.live`). Keyfiyyət gets "nəticəni yazın"; it becomes a problem (Problemlər) only if the result is still missing 1 hour after arrival. After 1 hour without it, the old "şərti qəbul" path applies.
- v69: `laterArrived(i,d,o)` — a short / missing / rejected item is hidden from "Az gələn", "Gəlməyən", "Gəlməyənlər", Keyfiyyət's rejected list and no longer needs Satınalma's answer (`canAnswer`) when it later arrived in full: via the follow-up order (`i.ans.follow`, recursive) or, if Satınalma never answered, via any later received order of the same warehouse with the same product. History and statistics keep the original shortfall. Same logic in the Telegram function (`ALL` set in `load()`).
- v70: such later-arrived items also count as full: `isFull` (→ "✅ Tam gələn"), `needsAnswer` (no stuck alerts), `stage` ("Tam qəbul olundu · qalanı sonra gəldi"), `itemState` ("✓ Sonra tam gəldi").
- v72: partial arrival. A multi-item `yolda` order shows "📦 Hamısı gəldi" + "Bir hissəsi gəldi — seç" (`arrSel`, chips `data-arrit`). "Seçilənlər gəldi" (`arrivedsel`) moves the unchecked items into a new child order (`parent`, `splitFrom`, status `yolda`, same eta; `o.arrSplit` = child id), notifies Satınalma, then runs the normal "arrived" step for the rest — so Keyfiyyət's "OK" only covers goods that really arrived.
- v73 (owner: "bir hissəsi gəldi" lost goods in a new order; Anbar must never wait for Keyfiyyət): v72 split removed. One "📦 Gəldi" button; what came / did not come is chosen per item at receipt (new "Gəlmədi" button sets got=0 next to "Tam"). `arrSplitFix()` merged v72 child orders back into the parent (got=0) and trashed the child. Anbar's "Bitir" is never blocked by Keyfiyyət (no countdown); if Keyfiyyət hasn't checked, `qcSkip` is recorded (live before 1 h, "şərti" after) and Keyfiyyət is notified; it may check later. Keyfiyyət's OK does not mark got=0 items as "uyğun". Fixed: the item "Tam" button was swallowed by the "Ətraflı" `data-full` handler.
- v74 (owner): one-step receipt and Keyfiyyət outside the chain. For `yolda`/`anbar` orders the warehouse writes per item Tam / quantity / Gəlmədi and presses "✓ Qəbul et → Satınalmaya göndər" once (receive also performs "arrived"). No separate "Gəldi" step, no split. Keyfiyyət is informational: notified after receipt (`qc-skip-ID`), checks in its own list (`qcPend`, items with got>0), results go to its own records/stats; a later ✗ is not a Satınalma-answer problem (`problem()` ignores qc bad when `o.qcSkip`), it just informs warehouse/Satınalma/Rəhbərlik (Akt if needed). No QC reminders (`qcSignals` off), no QC entries in Problemlər (`qcSkipOpen`=[]), QC note only visible to Keyfiyyət. Training video scene 8-rehberlik-02 (xəbərsiz mal in Problemlər) is outdated since v71.
- v76: late arrival from the lists. In "Gəlməyən" / "Az gələn" rows the warehouse (`role===o.wh`, no follow-up order) sees "📦 Sonradan gəldi? [qty] Qəbul et" (`lateRecv(key)`): adds to `i.got`, stores `i.lateRecv[{at,qty,days,by}]` (days late vs `o.eta`) and `i.got0` (qty at receipt). Remainder of a never-arrived item stays in "Gəlməyən" ("Gəlmədi · N hələ gəlməyib"); full → leaves the lists, order becomes full. Notifies Satınalma (+ requester, + Keyfiyyət for QC orders). Stats: tile "Sonradan gəldi", row with average/max days late, a list, and the firm table's "Gecikmə" column includes them.
- v77: Sifarişlər tabs = Gözlənilir · Gəldi·yoxlanır · ✅ Gələnlər (warehouses: partially arrived items' arrived part + fully arrived orders) · ⛔ Gəlməyən (every not-arrived remainder, never-arrived and partial; row text "Gəlmədi · N (gələn: M)"; Satınalma answers via `canAnswer`). The "Az gələn" tab was merged into Gəlməyən (`osec "az"` → "gelmeyen"). Stats: "📅 Deyilən tarixdə gəlməyən mallar (gün-gün)" (`st.notOnTime`, grouped by `eta`: order date, promised date, each arrival date + days late, remainder still missing).
- v78: "🔄 Başqa firma" — at receipt (next to Tam / Gəlmədi) and in the Gəlməyən list the warehouse can record that another firm brought the item (`otherFirm(key)`, `otherBox`): sets `i.got` (typed qty or full / remainder), `i.byFirm {firm,at,by,qty,was}`, adds the firm to the list, notifies Satınalma ("…dan artıq gözlənilmir"). Item shows "🔄 X təmin etdi", is not "Gəlmədi"; stats count it under the firm that actually delivered (supplier table) and in "🔄 Başqa firmadan təmin edilən mal"; the original supplier gets no lateness for it.
- v79: "↩ Qaytarıldı" at receipt (separate from Gəlmədi): qty + reason (`retBox`/`retItem`) → `i.ret {qty,why,at,by}`, `i.got` = arrived − returned; "geri al" undoes before the order is closed. After receipt `problem()` = "Qaytarıldı · N — reason" (Gəlməyən list, Satınalma answers, re-delivery via "Sonradan gəldi"). Stats: "↩ Qəbulda qaytarılan mal" row + list. Same in the Telegram function's `problem()`.
- v80: quantity inputs (receipt, "Sonradan gəldi?", return) are `type="text" inputmode="decimal"` — desktop Chrome's number input returned "" for "0,5", so the item became "Gəlmədi" (owner's Vanil ekstratı case). Telegram: evening 20:00 adds "⛔ Gəlməyən mallar" (`openMissing`/`missLine`) to each warehouse section and the full list to the management summary; Sunday (week) / month-end report also sends a text summary (`reportText`): Gəlmədi, Az gəldi, Qaytarıldı, Gec baxılan mövzular (Satınalma >12 h answers, still unanswered, lateness without explanation, slow answers to qaiməsiz), Qaiməsiz, Xəbərsiz. TG `problem()` also knows the v76 "never arrived, part came later" case.
- v81 (owner: "Badam ağ" and a 2-day-old order disappeared): (1) "Gözlənilir" now holds EVERY not-arrived order (`acik/yolda/istek/anbar`, not deleted) — before, late orders without Satınalma's explanation (`lateNeedsAns`) were in no tab. (2) The fuzzy `laterArrived` fallback (same product arriving with another order hides the shortage) was removed in the app and the Telegram function — it hid real shortages. (3) Typing in the Sifarişlər search shows results from ALL orders in every state (with stage pill); Admin also sees deleted ones.
- v82: the Sifarişlər date filter uses the day the order was WRITTEN (`sentDay`), not the arrival day (`odate`/eta) — owner picked 22.11 and saw nothing because the order's eta was later. Quick buttons: Bu gün · Dünən · Son 7 gün · Bu ay · Hamısı. With a date range, answered Gəlməyən rows older than 7 days are shown too.
- v83 (owner approved the plan): Sifarişlər tabs = 🆕 Bu gün yazılan · 📦 Gözlənilir · 📥 Gəldi·yoxlanır · ✅ Gələnlər · ⛔ Gəlməyən (never arrived) · 🟡 Az gələn (part arrived; the v76 `got0` "Gəlmədi · N" variant removed, app + Telegram). Search is item-level across all orders (row → opens the order; "#id" shows the full card); clicking a tab clears the search. Shared `receiveDone(o,note)` for every receipt. **🏭 Firma üzrə qəbul** (`tab="firm"`, `vFirm`/`firmLines`/`firmRecvGo`): all open lines of one firm + warehouse (pending orders and owed remainders of received ones), oldest first; one quantity per product is allocated FIFO, touched pending orders are closed via `receiveDone`, owed lines get `lateRecv`. Entry: warehouse home chips "🏭 Firma üzrə qəbul" and a button in the receipt box. Statistics: `firmCompare` — per firm ordered vs actually received per product; Admin "🔁 Sifarişləri tutuşdur" (`reconcile`) redistributes received quantities of the same firm/warehouse/product oldest-first.
- Tests: `bash app/tests/run.sh` (Playwright; mock data via `helper.txt`). Run before every merge.
- Telegram (owner asked why Satınalma's date gave no Telegram message — it was after 18:00): the 08:00 message now starts with "🌙 Axşam və gecə gələn bildirişlər" (`nightAlerts()` reads `alert` records created 18:00–08:00 Baku; each chat gets those addressed to its departments, management gets all).
- v84: "✓ Sonradan başqa sifarişdə qəbul olunub?" — in Gəlməyən / Az gələn rows (warehouse, Satınalma, Admin) `coverCands(o,i)` lists later-written, received orders of the same warehouse containing the same product (same firm first); one tap (`coverItem`) sets `i.cover {by,at,who}` (+ `coverFor` on the covering line), which `laterArrived` treats as resolved (app + Telegram). Nothing is closed without this confirmation.
- v85 (owner: one early item closed the order and dumped the rest into Gəlməyən): partial receipt. In `receiveDone`, if some items are still blank (`got==null`) the order stays `yolda` ("Qismən gəldi · N mal gözlənilir"), received items get `rcvAt`, Satınalma/requester (and Keyfiyyət) are informed; only items set to 0 ("Gəlmədi") count as not arrived; the order closes when every item is filled. "Qalanları gəlmədi say və bağla" (`restnone`) closes on purpose. Closed orders: "↺ Gəlməyənləri gözlənilənə qaytar" (`reopen`, warehouse/Admin) puts never-arrived, unanswered items back to Gözlənilir. Warehouse home "İndi edin" shows compact cards (`miniCard`: firm + item names; tap → full card, `homeOpen`). Tests updated (`homeOpen`), new `v85.js`.
- v86: (1) Anbar and İnqilab see only their own orders (`ownWh`: `o.wh===role || o.from===role`) in Sifarişlər tabs, search and Gələcək mallar. (2) New tab **📊 Mal izləmə** (`vLedger`, Anbar/İnqilab/Satınalma/Rəhbərlik/Admin): per product, from the start or a date range (order-written day), every order line with ordered qty and each arrival (date + qty, late days, other firm, return, cover). Colours: green full, yellow short, red not arrived, grey still expected; header = ordered / received / missing / pending. Search by product name opens matches automatically; non-warehouse roles can filter by warehouse.
- v87: "🚨 İŞ İLİŞİB" Telegram messages now come from the bot (`?stuck=1`, `stuckRun`, cron `almond-ilisib` hourly 08:15–17:15 Baku in `supabase-cron-saatlar.sql`), independent of anyone having the app open: Satınalma not accepting an order past `ansBy`/24 h (→ Satınalma, Rəhbərlik, requester), unanswered holds, late without explanation, problems unanswered > 12 h; first alert + every 4 h, max 3 repeats (dedup `stk-…-n` in `tg_sent`). The app's own stuck alerts (`kind:"stuck"`) stay in-app only (no Telegram) to avoid duplicates.
- v88 (owner: weekly bulk order must never be split): Satınalma acceptance (`acceptOrder`) no longer creates per-firm orders. Each item gets its own firm `i.sup` and date `i.eta`; the order keeps one number, `o.supplier` = firms joined (", "), `o.eta` = earliest date. Helpers `itemSup(o,i)` / `itemEta(o,i)`; firm receipt (`firmLines`, `firmsOpen`), `reconcile`, `firmCompare` and supplier statistics use the item's firm. Items whose firm differs from the order label show a "Firma · tarix" pill. Old split orders (`group`/`part`) stay as they are; "moveItem" (explicit move to another firm) still creates a part.
- v89: **🧪 Xammallar** tab (`vXam`, `xamAct`), owned by Texnoloq (Admin may edit too); Anbar, İnqilab, Satınalma, Rəhbərlik only view. (1) Xammal + alternatives list (meta `xm-<id>` {name, alts, note}); no other integration (owner's wish). (2) Stopped raw materials (meta `stop-<id>` {ces, dept, names[], pids[], why, at, endAt}): "⛔ Sifarişi dayandır" notifies Anbar, İnqilab, Satınalma, Rəhbərlik; the order form shows a red warning under a stopped item (`stopOf(pid)`), sending is still allowed (owner chose warning, not block); "▶ Yenidən başlat" ends it. Telegram 08:00 message lists active stops for Anbar, İnqilab and Satınalma. Recipes/çeşid composition were explicitly NOT wanted.

## v90 — Texnoloqun dayandırma xəbəri dərhal, bir dəfə
- xamAct stop/restart → `notify(..., "stop", ...)` (Anbar, Anbar (İnqilab), Satınalma, Rəhbərlik).
- telegram-function: `onAlert` kind "stop" üçün iş saatı (08–18) yoxlamasını keçir — gecə də dərhal gedir; başlıq "⚠️⚠️ DİQQƏT · TEXNOLOQ".
- Səhər planındakı "Sifariş olunmamalı xammallar" sətri silindi; gecə yığımı (`nightAlerts`) "stop"u daxil etmir → təkrar yoxdur.

## v91 — qismən qəbuldan sonra sifariş özü bağlanır
- Problem: anbar bir neçə malı qəbul edib "Qəbul et" basırdı (qismən qəbul), qalanlara sonra "Tam / Gəlmədi" basırdı — `saveGot` yalnız miqdarı yazırdı, sifariş "Qismən gəldi · 0 mal gözlənilir" kimi açıq qalırdı, kompüterdə "Qəbul et" yenə görünürdü.
- Həll: `partDone(o)` — `partAt` var, bağlanmayıb, gözlənilən mal qalmayıb → `saveGot` dərhal `receiveDone` çağırır. Köhnə ilişmiş sifarişləri `partDoneFix()` açılışda (anbar / admin) bağlayır.
- `stage`: 0 mal qalanda "Qismən gəldi" yazılmır. Test: `tests/v91.js`.

## v92 — ↩ Qaytarma bölməsi, 📋 Bütün sifarişlər, qəbul anbarı bağlayır
- **↩ Qaytarma** (tab `ret`, meta `rt-*`, `S.rets`): Anbar/İnqilab yazır (məhsul, firma, çəki, səbəb istəyə görə, yerinə yenisi gəlsin/lazım deyil) → Satınalma qaytarma gününü təyin edir (`dated`) → Anbar “Qaytarıldı” → yenisi istənibsə (`repl`) Satınalma gəliş gününü yazır → Anbar “Yenisi gəldi” (`done`). Hər addım bildiriş/Telegram.
- Qəbulda “↩ Qaytarıldı” (+ “Yerinə yenisi gəlsin”) → qəbul bitəndə `rtFromItem` qaytarma yazısı yaradır; həmin mal artıq Gəlməyən/Az gələn deyil (`problem` qaytarılan hissəni əskik saymır).
- Gün keçəndə: proqramda “stuck” xəbərdarlığı (`rtSignals`), Telegrama bot özü (`?stuck`: rt-open 24s, rt-late, rt-repl, rt-new). Səhər/axşam planında Satınalma və anbarlar üçün qaytarma sətirləri.
- **Qəbul et** artıq anbarın işini bitirir: boş qalan mal (gəliş günü çatıbsa) “Gəlmədi” → Gəlməyən; yalnız başqa firmadan sonrakı günə gözlənilən mal açıq qalır. `dueNow` qismən qəbulda yalnız günü çatan mala baxır. `partDoneFix` köhnə ilişmişləri bağlayır.
- **📋 Bütün sifarişlər** bölməsi (Sifarişlər): yazılan hər sifariş gün-gün, statusundan asılı olmayaraq.
- İstehsalat sifarişi silə bilmir (`canDelete`). Keyfiyyət sifariş verir (`pickWh`, tab `new`).

## v93 — Admin hər şeyi silə bilir
- Sifariş birbaşa açılanda (#nömrə, bildirişdən, siyahıdan “Ətraflı”) “🗑 Sil” düyməsi görünmürdü — `vOrders` tək sifarişə `ownBtns` əlavə edir. Admin istənilən mərhələdə (bağlanmış da) silir; silinənlər axtarışda “🗑 Silinənlər”də görünür.
- Admin ↩ Qaytarma yazılarını (`data-rtdel`), 🛡 Aktları (`data-qadel`) və Satış tapşırıqlarını silə bilir. Yalnız `adminView()`.

## v94 — Gündəlik hesabat: götürülən pul və qalıq
- İstehsalat / Çeşidləmə “💵 Pul götürdüm” ilə götürdüyü məbləği yazır (istəyə görə; `S.exps` yazısı `kind:"in"`).
- Yuxarıda: Götürülüb · Xərclənib · **Qalıq** (bütün vaxt üzrə). Hər yazının altında həmin andakı qalıq; xərc yazanda toast qalığı göstərir. Pul yazılmayıbsa — əvvəlki kimi yalnız xərclər.
- Ay başlığı: “xərc X · götürülüb Y”. Test: `tests/v94.js`.

## v95 — Hesabat dəftər formasında
- Pul götürülübsə ay siyahısı `xLedger`: yuxarıdan aşağı xronoloji, hər sətirdə xərc (−15) və sağda böyük “Qalan pul” (200 → 185 → 170). Əvvəlki aydan qalıq ilk sətirdə. Pul yazılmayıbsa — köhnə gün-gün görünüş.

## v96 — Satınalma 3 saatda qəbul etməyibsə anbar birbaşa qəbul edir
- `spCanSkip(o)`: status `acik`, req deyil, saxlanmır, anbar sifarişi. Sifarişdən `SP_SKIP_H`=3 saat sonra anbar (və Admin) “📦 Mal gəldi — birbaşa qəbul et” görür (firma istəyə görə); əvvəl — vaxtı göstərən qeyd.
- `act spskip`: `o.spSkip={at,by,h,firm}`, status `yolda`, eta bu gün → adi qəbul. Satınalma + Rəhbərliyə “⚠ Satınalma sifarişi vaxtında qəbul etməyib” (Telegram).
- Statistika (həftəlik/aylıq): “⚠ Satınalma sifarişi vaxtında qəbul etməyib — anbar birbaşa qəbul etdi”. Test: `tests/v96.js`.

## v97 — Qaytarma yığcam, bir neçə məhsul birdən
- `rtCard`: yığcam sətir (ad + çəki, altında kiçik qeyd: vəziyyət · firma · səbəb); basanda açılır (`rtOpen`), bir neçəsi birdən açıq qala bilər, “▴ Yığ”.
- Forma: `rDraft.rows` — “+ Daha bir məhsul”; firma, səbəb və “yerinə yenisi” hamısına ortaqdır; hər məhsul ayrıca qaytarma yazısı olur, Satınalmaya bir bildiriş (məhsulların siyahısı ilə).

## v98 — Sabah gələcək mallar: 1 gün qabaq Telegram
- `midday` (16:00 Bakı, almond-gunorta) Satınalmaya əvvəlcə “📅 SABAH gələcək — firmaya zəng edib təsdiqləyin”: sabah gəliş günü olan mallar (malın öz `eta`sı da), firma → anbar, #sifariş; sabah qaytarılacaq və qaytarılanın sabah gələcək yenisi. Sonra köhnə “bu gün gəlməli idi” hissəsi. Funksiyanı yenidən Deploy etmək lazımdır.

## v99 — 💬 Çat
- Başlıqda 💬 düyməsi (oxunmamış sayı ilə) → `tab="chat"` (`vChat`). Otaqlar: “🌐 Ümumi otaq” (`room:"all"`) + hər şöbə ilə şəxsi yazışma (`room = chPair(a,b)` = adlar əlifba ilə “A|B”). Şəxsi otağı yalnız iki şöbə görür (Admin hamısını, mesaj silə bilir).
- Mesaj: mətn, şəkil (`chPhoto`, Storage-ə yüklənir), `#123` → sifariş linki. Meta `ch-*`, `S.chats`. Oxunma vaxtı cihazda (`localStorage almond-chat-read`, açar `rol@otaq`).
- Göndərəndə `Cloud.tg({kind:"chat"})` — Telegrama həmin şöbəyə (ümumi otaq: hamıya), iş saatında (08–18); bildirişlər siyahısına yazılmır. TG funksiyasında `kind:"chat"` üçün başlıq/“Kimə” sadələşdirilib — Deploy lazımdır.
- Kiçik ekranlarda başlıq yığcamlaşdı (≤430px), ≤380px-də 🌙 gizlənir.

## v100 — Gəlməyənə səbəb tələb olunmur; Satınalmanın sifarişi; Qaytarmada seçim
- Gəlməyən / az gələn mal və gəliş günü keçən sifariş: Satınalmadan səbəb/cavab/yeni tarix **tələb olunmur** (`ansLeftH`→∞, `lateNeedsAns`→false, waitOn/İŞ İLİŞİB yox). Mallar “⛔ Gəlməyən”də qalır; “Gəlməyən” bölməsinin başında “⏰ Gəliş günü keçib, hələ gəlməyib” (`lateBlock`). Satınalmaya hər gün xatırlatma: proqramda (Satınalma bölməsi, todo sayına daxil deyil) və Telegramda (08:00/20:00 planı: “⏰ Gəliş günü keçib…”, “⛔ Gəlməyən mallar (xatırlatma)”). Bot `?stuck`-da `late-`/`ans-` yoxdur. Cavab vermək istəyə görə qalır.
- Satınalmanın “Sifariş” səhifəsi: Ofis/Kargo/Əvəzinə növləri çıxarıldı; bir forma `PT.order` (firma + gün + anbar → `yolda`, anbar qəbul edir) və “🧪 Nümunə” (`buy`) — Anbar + Texnoloqa (Keyfiyyət yox). Köhnə növlü sifarişlər əvvəlki kimi göstərilir.
- ↩ Qaytarma (anbarlar): bölmələr “➕ Yeni qaytarma · ⏳ Açıq · ✅ Qaytarılanlar” (`rtTab`). Son 30 gündə qəbul olunan mallardan **bir neçəsini seçmək** (`rtRecent`, `data-rpick`, axtarış `rFlt`) + “əl ilə yaz”; hər sətrin öz firması və çəkisi, səbəb və “yerinə yenisi” ortaq.

## v101 — Sabah gələcək: 1 gün qabaq Satınalmaya (səhər də, proqramda da)
- Telegram 08:00 planı (Satınalma): “📅 Sabah gələcək — firmaya zəng edib təsdiqləyin” (malın öz `eta`sı da sayılır). 16:00 mesajındakı eyni siyahı (v98) qalır.
- Proqram: Satınalma bölməsinin başında eyni siyahı (`tmw`).

## v102 — 🗓 Həftəni bağla (Anbar, İnqilab)
- `wkCut()` = bu bazar (bazar günüdürsə) və ya keçən bazar. `wkItems(W)`: bu tarixə qədər yazılan (`sentDay<=cut`) sifarişlərdə açıq (gəlməyib) və ya qəbuldan sonra gəlməyən/əskik mallar; bazardan sonra yazılan sifarişlər qarışmır.
- Anbarın “Bu gün”ündə `wkBlock()` (bazar günündən açılır, iş görülənə qədər qalır): hər mal üçün **⛔ Bağla** (`i.wkClose={at,by,week,rem,open}`, got=0, hamısı yazılıbsa `finishReceive`) və ya **⏭ Növbəti həftə** (`i.wkCarry=cut` — növbəti bazar yenə soruşulur); sifariş üzrə və ümumi “Hamısını bağla”.
- `wkClose` mal: Gəlməyən/Az gələn siyahılarından (`resultRows`), xatırlatmalardan (`canAnswer`, app+TG) və firma üzrə qəbuldan (`firmLines` owed) çıxır — yeni gələn mal köhnə sifarişə yazılmır. Problemlər (son 30 gün) və həftəlik/aylıq statistikada “🗓 Həftə ərzində təmin olunmadı — anbardar bağladı”. Satınalma + Rəhbərliyə bildiriş/Telegram.
- `partDoneFix` ötürülən (`wkCarry`) malı bağlamır. Test: `tests/v102.js`.

## v103 — Bazar 10:00 həftəlik baxış; Texnoloq “🆕 Yeni çeşid”; Satınalmanın vaxtını anbar seçir
- Telegram `?weekly=1` (`weeklyWh`), cron `almond-heftelik` '0 6 * * 0' (bazar 10:00 Bakı) — **Anbar və İnqilab üçün ayrıca** mesaj (Rəhbərlik, Satınalma, həmin anbar): ✅ gələnlər, ⛔ gəlməyənlər (gəliş günü keçənlər də), 🟡 az gələnlər, 🗓 həftə sonu bağlananlar, 👥 işini görməyən şöbələr (Satınalma: vaxtında qəbul etmədi / qəbul edilməyib / təmin olunmadı / qaytarmaya gün yazmadı; Keyfiyyət: yoxlamadı; Texnoloq: nəticə vermədi; anbar: qaytarmadı / qəbulu bitirmədi; Satış tapşırıqları və iclas öhdəlikləri). SQL faylı yenidən Run edilməlidir.
- Texnoloq sifarişində “🆕 Yeni çeşid” (`o.newProd`, nümunə ilə birgə seçilmir): Satınalma + anbar + Rəhbərlik xəbər tutur → anbar qəbul edir → Texnoloqa “yoxlayın, uyğundursa OK verin” → nəticə: “✅ Yeni çeşid xammalı UYĞUNDUR” / “⛔ QƏBUL OLUNMADI” — Satınalma, anbar, Rəhbərlik, Texnoloq (Telegram). Kartda “🆕 Yeni çeşid” nişanı.
- `spSkipAt`: anbarın seçdiyi “⏰ Satınalma ən gec nə vaxt qəbul etsin” (`o.ansBy`), seçməyibsə 3 saat.
- Həftə sonu bağlanan mal Gəlməyən/Az gələndən avtomatik çıxır (v102).

## v104 — Sifarişlər həftə-həftə
- Gələnlər / Gəlməyən / Az gələn bölmələrində `wkBar()`: “‹ Bu həftə · dd.mm – dd.mm ›”, “Bu həftə”, “Hamısı” (`owk`: null — bu həftə, "" — hamısı, tarix — seçilən həftə). Filtr sifarişin **yazıldığı** həftəyə görə (`inWk(sentDay)`), açılanda həmişə bu həftə.
- “⏭ Keçən həftədən ötürülənlər” (`wkCarry`) bu həftənin siyahısına qarışmır — başında ayrıca, “dd.mm həftəsi” nişanı ilə.
- Gözlənilir: “📅 Bu həftə” və “⏮ Keçən həftələrdən açıq qalan” qrupları. Test: `tests/v104.js` (v84 testi `owk=""` ilə).

## v105 — Texnoloq: “Yeni çeşid” seçiləndə “Nümunə” avtomatik götürülür (ikisi birlikdə yazılmır).

## v106 — Gələnlər: bir hissəsi gəlməyən sifarişlərin GƏLƏN malları da görünür
- Əvvəl “✅ Gələnlər” yalnız tam gələn sifarişləri (`isFull`) və əskik gələn malın gələn hissəsini göstərirdi; eyni sifarişdə tam gələn mal (məs. 4 maldan 1-i tam gəlib, 3-ü “Gəlmədi”) heç bir “gələnlər” siyahısında yox idi.
- `partIn`: qəbul olunmuş (`recvDone`), tam olmayan sifarişlərdə `got>0` olan hər mal — “📦 Sifarişin bir hissəsi gələnlər” (✓ tam gəldi / ⛔ x hələ gəlməyib). Həftə filtri (`inWk`) eynidir. Test: `tests/v106.js`.

## v107 — Telegram iş saatı 08:00–22:00
- `WORK_TO = 22*60`: anlıq bildirişlər (qəbul, gəlmədi, qaytarma, çat…) 08:00–22:00 dərhal gedir; 22:00–08:00 arası yaranan — səhər 08:00 mesajına (`nightAlerts` pəncərəsi 10 saat).
- Axşam “bu gün nə edilmədi” 20:00 → **22:00** (`almond-axsam` '0 18 * * *', guard 21:50); “İŞ İLİŞİB” yoxlaması 08:15–21:15 (`almond-ilisib` '15 4-17 * * *'). SQL faylı yenidən Run edilməlidir, Telegram funksiyası Deploy.
- Çatdakı ipucu “08:00–22:00”.

## v108 — “Qəbul et” sifarişi həmişə tam bağlayır
- Problem: boş qalan mal yalnız gəliş günü çatıbsa “Gəlmədi” sayılırdı; Satınalma səhv/gələcək tarix yazıbsa (04.12, 05.12), həmin mallar açıq qalır, sifariş bağlanmır, Gələnlər/Gəlməyən/Satınalmaya düşmürdü.
- İndi “Qəbul et”də boş qalan HƏR mal `got=0` (Gəlmədi) — tarixdən asılı deyil; sonra gəlsə “Gəlməyən”dən qəbul olunur. Qismən qəbul (açıq qalma) yalnız firma üzrə qəbulda qalır. Testlər: v106 (boş xanalarla), v91 (receiveDone ilə).

## v109 — “Həftəni bağla” anbardan götürüldü; keçən həftələrin açıq sifarişlərini Admin bağlayır
- Anbarın “Bu gün”ündə `wkBlock` göstərilmir (ötürmə — “Növbəti həftə” — yoxdur).
- Sifarişlər → Gözlənilir → “⏮ Keçən həftələrdən açıq qalan” başlığında yalnız Admin üçün “⛔ Hamısını bağla — gəlmədi” (`adminCloseOld` → hər sifarişə `adminCloseOrder(o, true)`): boş mallar got=0, `i.ans.closed` → öz həftəsinin Gəlməyən/Az gələn siyahısında və statistikada qalır, xatırlatma (`canAnswer`) getmir, yeni həftədə görünmür. Satınalma + Rəhbərliyə bir xülasə bildirişi. Tək sifariş: “Ətraflı → 🔒 Bağla — gəlmədi”.
- Test: `tests/v109.js` (v102 testi silindi).

## v110 — Həftə malın GƏLİŞ GÜNÜNƏ görə; bazar bitəndə avtomatik bağlanma; 📅 Həftə yekunu
- `dueDay(o,i)` = malın öz `eta`sı / sifarişin `eta`sı / yazıldığı gün. `autoWeekClose()` (render hook; anbarlar öz sifarişləri, Satınalma/Rəhbərlik/Admin hamısı): gəliş günü **bitmiş həftəyə** düşən və gəlməyən mal → `got=0`, `ans.closed` (“Həftə bitdi — təmin olunmadı”), `wkAuto`=həftə; hamısı yazılıbsa `finishReceive`, yoxsa sifariş açıq qalır (gəliş günü gələn həftəyə düşən mal **bağlanmır**). Bağlanmış sifarişlərdə həftəsi bitən cavabsız problemlər də `ans.closed` → xatırlatma getmir. `problem()` `wkAuto` malı sifariş açıq olsa da “Gəlmədi” sayır.
- Sifarişlər: Gələnlər / Gəlməyən / Az gələn həftə filtri `dueDay`-ə görə. Gözlənilir-də köhnə qrup: “⏭ Keçən həftələrdə yazılıb — gəliş günü çatmayıb”. `partDoneFix` boş malı artıq bağlamır.
- Yeni səhifə **📅 Həftə yekunu** (`tab wk`, `vWeek`; Anbar, İnqilab, Satınalma, Keyfiyyət, Texnoloq, Satış, Üzeyir, Elçin, İstehsalat, Çeşidləmə, Rəhbərlik, Admin): həftə seçicisi; Gəldi/Gəlmədi/Az gəldi sayları; “⏳ bu həftə gəlməli — hələ gəlməyib (bazar bağlanacaq)”, ⛔ Gəlmədi, 🟡 Az gəldi, ↩ Qaytarılmayanlar, ⏭ Növbəti həftəyə keçir, ✅ Gəldi. Anbarlar öz, sifariş verən şöbələr öz (`o.from`), Satınalma/Rəhbərlik/Admin hamısı (anbar filtri).
- Yeni sifarişdə təkrar xəbərdarlığı: mal artıq açıq sifarişdə gözlənilirsə `confirm`.
- Telegram bazar 10:00 (`weeklyWhText`): gəliş gününə görə; “bu axşam bağlanır” qeydi; ↩ Qaytarılmayanlar bölməsi. Deploy lazımdır.
- Testlər: v110 yeni; lrecv/v104/v109/v91 yeni qaydaya uyğunlaşdırıldı.

## v111 — Sifarişlər: “↩ Qaytarılan” bölməsi
- “🟡 Az gələn”in yanında “↩ Qaytarılan” (`osec qayt`): `S.rets` (qəbulda “Qaytarıldı” basılanlar — `rtFromItem` — və Qaytarma bölməsində yazılanlar), anbar yalnız özününkünü; həftə seçicisi (yazıldığı gün, `inWk`), açıqlar əvvəl; kart `rtCard`. Test: `tests/v111.js`.
- Firma təsdiqi (firma var/az/yox cavabı) fikri saxlanıldı — sonra.

## v112 — Qəbulda “↩ Qaytarıldı” dərhal qaytarma yazısı yaradır
- Əvvəl `rtFromItem` yalnız `finishReceive`-də (sifariş tam bağlananda) çağırılırdı → sifariş açıq qalanda qaytarma “↩ Qaytarılan”a düşmürdü. İndi `retItem` dərhal `rtFromItem(o,i)` çağırır (`at` = qaytarma vaxtı; Satınalma/Rəhbərliyə xəbər dərhal). “geri al” (`retundo`) bağlı yazını `deleted` edir.
- `rtHeal()` (render hook, anbar öz sifarişləri / Admin): `i.ret` olub `i.ret.rt` olmayan köhnə qaytarmalar üçün yazını səs-küysüz (`quiet`) yaradır. Test: `tests/v112.js`.

## v113 — “↩ Qaytarılan”da Keyfiyyət qaytarma təklifləri də
- Qaytarmanın 3-cü yolu — Keyfiyyət aktı “↩ Qaytarma təklifi” (`S.qas`, `kind ret`; anbar `qdone` ilə “↩ Qaytarıldı” basır) — əvvəl bu bölməyə düşmürdü. İndi `qaR` (qaytarıldığı gün / yazıldığı gün, həftə filtri, `kept` istisna) ayrıca başlıqla `qaCard` ilə göstərilir, say tabda cəmlənir.
- `rtHeal` yazısı sabit id (`h<sifariş>-<mal>`) ilə yaradılır — iki cihaz eyni anda bərpa etsə dublikat olmur.

## v114 — “↩ Qaytarma” bölməsində yazılan qaytarma sifarişin malına bağlanır
- Əvvəl Qaytarma bölməsində yazılan qaytarma (`S.rets`) sifarişin malına toxunmurdu → mal “⛔ Gəlməyən / 🟡 Az gələn”də qalırdı (#222). İndi `rtHeal` hər qaytarma yazısını malına bağlayır: `oid`/`pid` varsa birbaşa; ad əl ilə yazılıbsa — həmin anbarın son 21 gündə qəbul olunmuş, “Gəlmədi/Az” olan eyni adlı malı (ən yeni sifariş). Malda `i.ret = {…, rt, link:true}` (miqdar: gəlməyibsə sifarişin tam miqdarı) → `problem()` boş, mal “↩ Qaytarılan”da. Yazıda `linked`.
- Qaytarma seçicisi (`rtRecent`) indi “Gəlmədi/Az” malları da göstərir. “↩ Qaytarılan” həftəsi: yazıldığı **və ya** qaytarıldığı gün. Admin qaytarma yazısını silsə bağlı `i.ret` da silinir. Test: `tests/v114.js`.

## v115 — Gəlməyən / az gələn mala Satınalmadan cavab TƏLƏB OLUNMUR
- Sahibin qaydası: mal gəlməyəndə və ya az gələndə sifariş “Satınalmanın cavabı gözlənilir”də donmur. “Qəbul et” → sifariş bağlanır (arxivə), mal “⛔ Gəlməyən” / “🟡 Az gələn” siyahısına və statistikaya düşür; Satınalma sadəcə görür (Satınalma səhifəsində “Gəlməyən mallar — istəsəniz yeni tarix yazın”, Telegramda xatırlatma kimi).
- `MISS_PR` (Gəlmədi / Az gəldi / mal yoxdur / tapmadı) `needsAnswer`-dən çıxarıldı. Keyfiyyət/Texnoloq rəddi əvvəlki kimi cavab tələb edir. Kartda bu mallar üçün “cavab gözlənilir” yazılmır; Satınalmaya forma “istəsəniz yeni tarix (məcburi deyil)” kimi görünür, açıqlama məcburi deyil. Status: “Bağlandı · bəzi mallar gəlmədi / az gəldi”. Test: `tests/v115.js`.

## v116 — Həftə yekunu: “📥 Excel-ə yüklə: gəlməyən və az gələn”
- `wkExcel()`: seçilən həftənin (`wyA`) gəlməyən (`R.miss` + gözlənilən `R.open` — cari həftədə “bu axşam bağlanır” qeydi ilə) və az gələn (`R.short`) malları xlsx-ə: Anbar, Vəziyyət, Mal, Sifariş, Gələn, Əskik, Vahid, Firma, Sifariş №, Gəliş günü, Sifarişi verən, Yazılıb. Satınalma/Rəhbərlik/Admin — hər iki anbar (seçicidən asılı olmayaraq); anbar — özününkü. Həftəni bağlamazdan / silməzdən əvvəl siyahını saxlamaq üçün.
- Test: `tests/v116.js` (CDN olmayanda `XLSX_JS=…/xlsx.full.min.js` ilə işə salın, yoxsa keçir). Qeyd: v104 və v106 bazar günü tarixə görə düşür (əvvəldən) — kod səhvi deyil.

## v117 — “📥 Excel-ə yüklə: gözlənilənlər”
- `awaitExcel()`: hələ gəlməyən bütün sifarişlərin malları (status acik / yolda / istek / anbar; qismən gələndə yalnız gəlməyən mal) — Anbar, Vəziyyət (Satınalmada / Yolda / Gecikir / Gəldi·yoxlanır / Anbardan istək), Mal, Miqdar, Vahid, Firma, Sifariş №, Gəliş günü, Həftə (keçən / bu / növbəti), Sifarişi verən, Yazılıb. Düymə: Həftə yekunu və Sifarişlər → 📦 Gözlənilir. Satınalma/Rəhbərlik/Admin — hər iki anbar; anbar — özününkü. Test: `tests/v116.js`.

## v118 — Davam sifarişi qəbul olunanda köhnə sətir ikiqat qalmır; Admin cavablanmış sətri də bağlaya bilir
- `laterArrived`: Satınalma gəlməyən mala tarix yazıb davam sifarişi (`i.ans.follow`) yaradıbsa və o sifariş qəbul olunubsa (`recvDone`, silinməyib) — köhnə sifarişin sətri “Gəlməyən”dən çıxır; mal artıq davam sifarişində izlənir (orada da gəlməyibsə — o sifarişin sətri qalır). Davam sifarişi silinibsə/yoxdursa köhnə sətir qalır.
- `resRow`: Admin paneli (🔒 Bağla / 🗑 Malı sil) “Satınalma qeyd etdi” sətirlərində də görünür. `adminCloseItem` cavablanmış malı da bağlayır (`ans.closed`, `follow` silinir, `wkClose` admin:true → siyahıdan çıxır).
- Telegram (`telegram-function.ts`) eyni `laterArrived` qaydası — Deploy lazımdır (vacib deyil). Test: `tests/v118.js`.

## v119 (yalnız Telegram) — axşam mesajı düzəldi
- `openMissing`: yalnız BU HƏFTƏNİN (gəliş gününə görə) gəlməyən / az gələn malları; Admin bağlayan (`ans.closed`), həftə sonu / Admin bağlayan (`wkClose`) və qəbul olunan davam sifarişi olan mallar düşmür. Başlıq: “Bu həftə gəlməyən və az gələn mallar”.
- `MISS_RE`-dən “Qaytarıldı” çıxarıldı (qaytarılan mal gəlməyən sayılmır). `missLine`-da “cavab yoxdur” yazılmır (v115). `cmdProblemler`: “✅ İlişən iş yoxdur.”
- Deploy lazımdır (Supabase → Edge Functions → telegram).

## v119 — Axtarışda silinən sifarişlər: miqdar, tarixlər, “↺ Geri qaytar”
- Admin axtarışında (Sifarişlər → axtarış) “🗑 Silinənlər” bloku: ən son silinən yuxarıda; axtarılan mal (miqdarı, gəlibsə gələn), yazılma / gəliş günü, kim və nə vaxt sildi; `data-restore` düyməsi (iki dəfə basılır) sifarişi bərpa edir. Test: `tests/v119.js`.

## v120 — “✓ Bu mal başqa sifarişdə gəlib?”: ikinci dəfə yazılan mal
- `coverCands`: eyni anbarda eyni mal başqa qəbul olunmuş sifarişdə gəlibsə — o sifariş SONRA yazılıbsa (əvvəlki kimi) VƏ YA ±10 gün ərzində ƏVVƏL yazılıbsa da təklif olunur (pendir ağ iki dəfə yazılıb, birində gəlib). Test: `tests/v120.js`.

## v121 — 🗑 Silinənlər: axtarış, tək silinən mallar, geri qaytarma
- `trashBlock` (Admin): Sifarişlər səhifəsinin altında (axtarış boşdursa) və Statistika → Şöbələrdə. Axtarış sahəsi həmişə görünür (`trQ`): mal, firma, #nömrə üzrə BÜTÜN silinənlərdə; hər kartda mallar (miqdar, gəlib/gəlməyib), yazılma/gəliş günü, kim/nə vaxt sildi, “↺ Geri qaytar”.
- `adminDelItem` silinən malı `o.delItems`-ə yazır (bundan sonra silinənlər); “Sifarişdən tək silinən mallar” — `restoreItem` malı sifarişə qaytarır (sifariş silinibsə onu da bərpa edir). Əvvəl tək silinən mallar yalnız tarixçədədir. Test: `tests/v121.js`.

## v122 — Satınalmanın cavab vaxtı və gəliş günü yazması LƏĞV; “Nə vaxta lazımdır”ı sifarişi verən yazır
- Sifariş formasında (Anbar, İnqilab, Texnoloq, Keyfiyyət, İstehsalat və b.; Satış istəyində əvvəlki kimi gün+saat) **“📅 Nə vaxta lazımdır — mal bu günə qədər gəlməlidir *”** (məcburi, `o.needAt` = gün). “⏰ Satınalma ən gec nə vaxt qəbul etsin” (`ansBy`, 3 saat) silindi.
- Satınalmanın qəbul formasında gəliş günü sahəsi YOXDUR (needAt olan sifarişdə): yalnız firma seçir → `i.eta = o.eta = needDay(o)`. needAt olmayan köhnə sifarişlərdə tarix sahəsi qalır. Satınalma siyahısı ən tez lazım olana görə sıralanır.
- Vaxt həddi yoxdur: açıq sifariş “ilişib” sayılmır (`waitOn` lim 1e9, noNotify), “Cavab vaxtı keçib” yoxdur; anbar mal gələn kimi “📦 Mal gəldi — birbaşa qəbul et” edə bilər (Satınalmaya məlumat, Rəhbərliyə yox, statistikaya “vaxtında qəbul etmədi” yazılmır).
- `dueDay` = mal eta / sifariş eta / needDay / yazıldığı gün. Kartda “📅 lazımdır: …” (keçibsə qırmızı); status “Satınalmada · lazımdır dd.mm”.
- Telegram: açıq sifariş üçün “İŞ İLİŞİB” və həftəlikdə “vaxtında qəbul etmədi” çıxarıldı — Deploy lazımdır. Testlər: v122 yeni; v96, v103 yeni qaydaya uyğunlaşdırıldı.

## v123 — “Nə vaxta lazımdır” İSTƏYƏ GÖRƏ (məcburi deyil)
- Sahibin düzəlişi: lazım olan günü yazmaq hər kəsin öz seçimidir. Boş qalsa sifariş göndərilir; Satınalma heç vaxt tarix yazmır (qəbul formasında tarix sahəsi yoxdur) — sifariş tarixsiz “yolda” gözlənilir, `autoWeekClose` onu həftə sonu bağlamır (gələnə qədər qalır; Admin bağlaya bilər). Telegram həftəlik baxışda tarixsiz gözlənilən mal “bu axşam bağlanır” sayılmır. `fmtD` boş tarixə dözümlüdür.
- v124: tarixsiz gözlənilən mal kartda “Gözlənilir · tarixsiz” (əvvəl səhvən “Bu gün gəlməlidir”), tarixlisi “Gözlənilir · dd.mm”. v88 testi yeni qaydaya (gəliş günü = lazım olan gün) uyğunlaşdırıldı.

## v125 — Satış, Üzeyir və Elçin proqramdan çıxarıldı
- Sahibin qərarı. `DEPTS`-dən (şöbə seçicisi, çat otaqları, iclas iştirakçıları), giriş siyahısından (`LOGINS`), Sifarişlər filtrindən, dayandırma şöbələrindən (`PRODEPTS`) silindi. `GONE_DEPTS`: bu şöbənin hesabı ilə girişdə “şöbə proqramdan çıxarılıb — Adminə müraciət edin”. Köhnə sifariş/tapşırıq məlumatları bazada qalır (silinmir).
- Telegram: `/qosul satis|uzeyir|elcin` artıq işləmir, səhər/axşam şöbə planlarından çıxarıldı — Deploy lazımdır. Supabase-də bu hesabları silmək istəsəniz: Authentication → Users (istəyə görə).

## v126 — 📷 Barkodla qəbul (1-ci mərhələ: barkod öyrənmə)
- Sahibin seçimi: qalıq hələlik bir anbarda (Anbar), çıxışı yalnız anbardar verir, barkodsuz malın adını yazmaq kifayətdir, telefon kamerası.
- `S.bcs` (meta `bc-<barkod>`): barkod → mal (`pid`), kim/nə vaxt öyrədib; bütün telefonlarda görünür. Kataloqa (product) yazılmır.
- Qəbulda (“📷 Barkodla qəbul”: sifarişin qəbul qutusu və 🏭 Firma üzrə qəbul): `scanOpen` — kamera (Android: `BarcodeDetector`; iPhone: ZXing `@zxing/library@0.21.3` jsdelivr-dən lazım olanda), Bluetooth oxuyucu / əl ilə yazmaq sahəsi. Tanınan barkod → həmin malın “gələn” sahəsi fokuslanır (miqdarı anbardar yazır). Tanınmayan və ya bu siyahıda olmayan → “Bu hansı maldır?” (sifarişin malları + kataloqda axtarış) → `bcTeach` öyrənir/düzəldir.
- “📷 Öyrədilmiş barkodlar” (Mal izləmə və Kataloq səhifələrində): siyahı və “Sil” (səhv bağlanan). Test: `tests/v126.js` (əl ilə yazma yolu; kamera brauzerdə sınanmır). v104/v106 bazar günləri tarixə görə düşür (əvvəldən).
- Növbəti: 2-ci mərhələ — Anbar qalığı (başlanğıc sayım, 📤 Çıxış, Qalıq səhifəsi).

## v127 — 📦 Anbar stoku (sayım), yalnız Admin
- New tab `stock` ("📦 Anbar stoku"), only in the Admin BY list; `vStock()` also guards with `adminView()`.
- Data: meta `cnt-<id>` → `S.cnts = [{id, wh:"Anbar", at, by, status:"open"|"done", doneAt, doneBy, src?:"excel", deleted?, lines:[{pid, qty, at, by, src?}]}]`.
- Flow: "➕ Yeni sayım başlat" → "📷 Barkod oxut" (scanOpen with `allowNew`: an unknown code can create a catalog product by the typed name, `data-bcnew`) or type the name (datalist; a new name → `ensureProd`) → qty → "+ Əlavə et". The same product added again is summed (`cntSum`). "✓ Sayımı bitir" → becomes the current stock.
- Current stock = the latest finished count; the diff vs the previous count is shown per item (+/−); older counts are listed; Excel export (`stExcel`).
- 📋 Exceldən yapışdır: paste rows copied from Excel/1C (Ctrl+C → Ctrl+V). `skParse`: tab-separated (or `;`/2+ spaces), finds name, first number = qty, 8–14 digit cell = barcode, a short text = unit; header and empty rows are skipped; duplicates summed. Preview marks "yeni" items (they are added to the catalog on import). With no open count, the import creates and finishes a count at once (`src:"excel"`); with an open count, the rows are added to it.
- Ids/attrs use the `sk*` prefix (`st*` clashes with the stop section).
- Next stages (not built): movements to production departments/tables deducting from stock; paper slip / invoice photo reading (needs an Anthropic API key in Supabase secrets — owner said "later").

## v128 — barcode slot per item in Cari stok
- Each row of the current stock shows the product's learned barcodes (`codesOf`) and a "📷 Barkod" / "📷 +" button (`data-skbc=pid`).
- It opens `scanOpen` with the new `ctx.onCode(code, oldPid)` mode (`scanGot` calls it before any pid lookup): the scanned (or typed) code is bound to that product with `bcTeach` and kept in `bc-*` meta. A code that belonged to another product is moved, with a toast saying so.
- Stock Excel export now has a "Barkod" column.

## v129 — stock rows: name left, qty right (`.skr` grid), barcode line under the name. Same layout in the open-count list.

## v130 — 🎂 Xüsusi tort (sayt → anbar proqramı)
- New dept/login "Xüsusi tort" (`tort` in LOGINS; Supabase: add user `tort@almond.local` + `almond.add_member('tort@almond.local','Xüsusi tort')`). Tabs: `cake` (Tort sifarişləri), `cakebuy` (Tortlar üçün), new, orders. Admin: cake + cakebuy. Satınalma and Anbar: cakebuy.
- Data: meta `cake-<site order №>` = `{ id, site:{no, at, date, time, delivery, address, name, phone, note, what[], link, photo, total, sure, kg, shape, tiers, laser, laserMat, tops[], text, number, deposit?}, status:new|ok|work|ready|done|cancel, log[], beh, price, memo, buy:{key:{by,at}} }`.
- Written by the customer site (repo `rokinyo123/almond-experience`, `lib/anbar.ts`, called from `placeOrder` for cake orders) through `almond.cake_in(p_key, p)` (file `supabase-tort.sql`): security definer, checks sha256 of `ANBAR_KEY` against `almond.cake_key` (set with `almond.set_cake_key('...')` in the SQL editor). A re-sent order only replaces `data.site`; app fields stay. Without `ANBAR_KEY` in Vercel the site sends nothing.
- Customer name/phone/beh/price/memo are shown only to Xüsusi tort and Admin (`ckSeeCust`). NOTE: the data itself is in almond.records, readable by every logged-in member.
- `cakebuy`: by date, active cakes with needs (`ckNeeds`: laser cut, each top, number). Satınalma/Admin mark "✓ Alındı" (`data-ckbuy`); Anbar sees only.
- Beh: the owner will add a deposit field on the site; if `site.deposit` comes, it fills beh; staff can overwrite.

## v131 — tort sifarişində razılaşma mərhələsi
- A site order arrives as status `new` = "Razılaşdırılır": only Xüsusi tort/Admin see it. `cakebuy` shows only `ckAgreed` (ok/work/ready).
- "✏️ Düzəliş et" (`data-cked`) edits date, time, kg, laser, laserMat, tops (comma list), number, note into `c.ed`; `ckE(c)` = site + ed is what everyone uses (needs, dates, filters). Values equal to the site's are dropped from ed. The card shows the agreed changes next to "saytda: …" and keeps the site's original lines.
- "✓ Razılaşdırıldı" (`new → ok`, sets `agreedAt`) makes it visible to Satınalma/Anbar.
- An edit after agreement: every need whose text changed loses its "Alındı" and gets `c.chg[key]` → a "dəyişdi" pill in Satınalma until it is bought again.

## v132 — tort: “Yeni” → OK → “Təsdiq olunanlar”
- `cake` tab chips: Yeni (`new`, default), ✓ Təsdiq olunanlar (`ckAgreed`: ok/work/ready), Bu gün, Sabah, Təhvil / ləğv. The `new → ok` button reads "✓ OK · təsdiq olundu"; labels of the two statuses changed, keys did not.
- Name, phone, address and the text on the cake are editable too (`CK_ED`). Phone links use the edited number; `ckWa` adds 994 to local numbers.
- The site's panel (`/admin`) shows whether each cake order reached this app and can send it again (`passOn` → `cake_in`, same card).
- `supabase-tort.sql` must be run again for v132: `anon` had no USAGE on schema `almond`, so `cake_in` failed from the site with any key. The new version grants it after revoking every table and function from `anon`, then allows only `cake_in`.

## v133 — tort: hesab (qiymət + çatdırılma − beh = borc)
- Owner's rule: cake price + delivery fee = total; total − deposit received = what the customer owes (70 + 10 − 20 = 60). `c.price`, `c.ship` (only when the effective `delivery` is true), `c.beh`; `ckSum(c)` draws it and updates while typing, `change` saves, and every status button takes the typed amounts first (`ckTake`).
- `site.deposit` is only what the customer promised: it is shown with "✓ Beh alındı" (`data-ckgot`) and is NOT subtracted until staff confirm it (before v133 it was).
- "Düzəliş et" can switch pickup/delivery (`ed.delivery` boolean).
## v134 — Exceldə firma adı = sifarişin firması
- Owner's rule: Anbar/İnqilab anbarı write the supplier's name at the top of the Excel list; after Ctrl+C → Ctrl+V the order must already carry that firm, Satınalma must not pick a firm per item.
- `firmHead(text)`: a known firm (findFirm) or the text itself. Used for: the row above a "Məhsul" block (skipping up to 2 blank rows; a row with a qty next to it is not a firm), a qty-less line in column-pair sheets, a single-cell line above/inside a headed table (parseHeader) and in parseRows.
- `sendOrder` / `sendSheets`: the Excel firm now overrides the catalog firm (`x.firm = i.firm`). New firm names are added to `S.firms`.
- Draft view shows "🏢 <firma>" above each pasted group. Satınalma still can change a firm with the per-item select.

## v135 — Satınalma firma seçmir
- Owner: "Satınalma seçim etməsin, hansı şirkətə gedir bölməsi olmasın". The accept box (`acceptBox`) now only lists "Hansı firmadan nə gələcək": firm heading + items, read-only. No per-item `data-dest` select, no "yadda saxla" checkbox; OK is never disabled. Items without a firm show under "Firma yazılmayıb" and are accepted as they are (`acceptOrder` no longer blocks; `o.supplier` skips empty names).
- The firm comes from the Excel header the warehouse pastes (v134) or the catalog. Moving an item to another firm after acceptance (`moveItem`) is unchanged.

## v136 — Satınalma: yalnız mallar + "OK — gördüm"; kataloq Satınalmada yoxdur
- Owner: when Anbar/İnqilab send an order, Satınalma just presses OK so the warehouse knows it was seen; no firm heading, no "Firma yazılmayıb", no split by firm; the Kataloq/firms section not for Satınalma.
- `acceptBox` = item list + note + "✓ OK — gördüm". `acceptOrder` unchanged inside (items keep any firm they had), notification: "✓ Satınalma #N sifarişini gördü".
- `catalog` removed from Satınalma's tabs (Admin keeps it). Order form hint and send toast no longer mention firms.
