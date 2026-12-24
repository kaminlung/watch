# Handover: Where to watch (movie streaming lookup)

Read this first. It was written at the end of a long chat in the Claude app. The owner is Ka-Min, a UX/UI designer and a beginner at coding ("vibe coder"). Explain things in plain words, one step at a time, and keep answers short. He is cost-conscious, so don't guess when you can check.

## First job: get this app onto GitHub and live at watch.kaminlung.com

Goal: every change to `index.html` goes live by itself after a push to GitHub. No more FTP.

What you can do here:
1. Check this folder holds `index.html` (the whole app, one file) and that git works.
2. Ask Ka-Min for his GitHub username. He has already created an empty public repo called `where-to-watch` (or help him create it at github.com, New repository, Public, no README).
3. `git init`, commit `index.html` and this file, use branch `main`, add the remote `https://github.com/<username>/where-to-watch.git`, and push. The first push asks him to log in to GitHub. Tell him what the pop-up or prompt means.

What only he can do in a browser (guide him through it, one step at a time, and ask him to say when each step is done):
4. GitHub repo, Settings, Pages: Source "Deploy from a branch", branch `main`, folder `/ (root)`, Save. Wait about a minute. Test the `<username>.github.io/where-to-watch/` address.
5. Same page, Custom domain: `watch.kaminlung.com`, Save (a DNS warning is normal at first).
6. Porkbun DNS for kaminlung.com: delete the existing `watch` ALIAS record, then add a **CNAME**: Host `watch`, Answer `<username>.github.io`.
7. Porkbun hosting, Routing page, Subdomains table: delete the `watch` row (it points at the old FTP folder).
8. Back in GitHub Pages, once the DNS check is green, tick **Enforce HTTPS**. DNS changes can take 10 to 60 minutes, and browsers cache old answers, so test in a private window.

The old site keeps working until step 6, so nothing breaks while he sets this up.

After that, the routine is: you edit `index.html`, he reviews, you commit and push, and the site updates in a minute or two.

## About the app

- **One file, no build step.** Plain HTML, CSS and JavaScript in `index.html`. Keep it that way unless he asks otherwise.
- **Purpose:** search a movie and see which countries and streaming services have it, so he can pick a VPN country. Similar to wheretowatch.stream.
- **Search and posters:** TMDB API (`/search/movie`, poster images).
- **Availability:** with no Streaming Availability key, it uses TMDB's `/movie/{id}/watch/providers` (JustWatch data, no subtitle info). With a key in `API_KEY`, it uses the Streaming Availability API on RapidAPI (`/shows/movie/{tmdb id}`), which has subtitles, and saves answers in `localStorage` to save requests.
- **Results screen:** after a search, up to 6 matches show as a list. The top one opens straight away and the list collapses into one slim bar, so the details sit high on the screen. Tap the bar to expand it.
- **Details:** poster, title, year and two filters. The type filter defaults to **Subscription**. The subtitle language filter is always visible but disabled when there is no subtitle data.
- **Grouping:** results are grouped by service, with country rows (flag, name, type on the right, subtitle pills on a second line). Main services come first in this order: Netflix, Prime Video, Disney+, Apple TV, HBO Max. Name variants are merged (for example "Netflix Standard with Ads"). Every other service is in a collapsed "Other services (N)" section.
- **Mobile:** at 600px and narrower the search is a centered pill with the Search button underneath, like Google. Before the first search the block sits about 22% down the screen.
- **People search and person drawer:** one TMDB `/search/multi` call returns movies, TV shows and people, shown as "People" and "Movies & TV" groups (the group with the best match first). A person opens a drawer on top (photo, job, birth date and place, then one newest-first list). The list only has titles on Netflix, Prime Video, Disney+, Apple TV or HBO Max (subscription, any country), no films under 40 minutes, and no "Self", uncredited, archive-footage or own-name roles. TMDB cannot filter that, so each title's providers are checked 15 at a time as the list is opened; answers are kept in `localStorage` for 24 hours (keys start with `tmdbc:`). Director and cast names in the movie drawer open this drawer. A movie and a person drawer can stack; the top one gets a back button. TMDB has no ethnicity data, so none is shown.
- **UI conventions:** icons are inline line SVGs (24 viewBox, round caps); font weights are only 400, 600 and 800 (the ones loaded); control heights are 40px (chips, pills, round buttons) or 44px (base buttons and menu items); the first control on each page (search bar, Browse filter bar, For you tabs) sits in a 48px zone (`--lead`; the Browse chips stay 40px like on Home and are centred in it) that starts 16px under the title, so switching pages doesn't move anything; icons built in JavaScript all come from `svgIcon` / `lineIcon`; dropdowns are `.chipb.dd` chips that open `openMenu`, never native selects.
- **Safe rendering:** all API data is inserted with `textContent` or element properties, never `innerHTML`. Keep it that way.

## Decisions and preferences from the owner

- He wants a really simple interface. Don't add things he didn't ask for. He was annoyed when I added TMDB notices to the main screen, so they are gone. (TMDB's terms do ask for a credit on public apps. Mention this to him once and let him decide.)
- Keep the "details as high as possible without scrolling" goal on mobile.
- He mainly uses Netflix, Prime Video and Disney+, and sometimes Apple TV and HBO Max.
- Tell him plainly when something is untested or a guess.

## Secrets and security

- The TMDB API key sits in `index.html` as `TMDB_KEY`. The repo is public, so it will be visible. The risk is low, but he should regenerate it in his TMDB account soon. His key and read-access token were both pasted in chat.
- **Never put the Streaming Availability (RapidAPI) key in this public file.** `API_KEY` must stay the placeholder until a small serverless function (Cloudflare Pages or Netlify) can hold it. GitHub Pages is static files only, so that is a later step and may mean changing host.
- Never ask him to paste FTP or hosting passwords into a chat.

## Hosting and DNS background

- Domain `kaminlung.com` is at Porkbun, using Porkbun's nameservers.
- The root domain has a Porkbun **URL forward** to `https://kaminlung.framer.website` (his Framer portfolio). Wildcard is off and path is not included. **Don't remove it**, and don't tick the wildcard box, or subdomains would also go to Framer.
- Old setup: Porkbun FTP hosting. The app was in the `/watch` folder, with a Subdomains routing row and a DNS ALIAS record. Pointing the `watch` record at the same target as the root record gave a 404 ("pixie proxy"), because that target is the forwarding server. It worked after the record used the same target as `www`.
- There is a separate `/v2` folder on that hosting. It's a different project, so leave it alone.
- Don't press Porkbun's "Fix DNS" button. It may reset the records.

## Not verified yet

- The layout has only been tested with mocked data in a simulated browser, never on a real phone. Spacing numbers such as the 22% offset are guesses. Ask him for a screenshot after changes.
- The Streaming Availability API calls were written from memory of its docs and never tested against the live service.
- TMDB's streaming data comes from JustWatch and can be wrong. He was shown wrong data early on (that was my sample data, now removed), and he hasn't yet confirmed that the real data matches Netflix.

## Ideas for later

- A hidden-key proxy so the Streaming Availability key and subtitle filter can work.
- A Content-Security-Policy meta tag, and self-hosting the Google Font.
- Show other matches or remember the last search.

## Added later (PWA and drawer)

- **PWA:** the iPhone status bar is `black-translucent`, so the page runs under it; `env(safe-area-inset-top)` pushes the page and the sticky bars down, and a soft dark fade with no hard edge (`html::before`, no blur) fades in behind the clock once scrolled. The app is dark only, so the clock is always white; there is no light theme. iOS reads these tags when the app is added to the Home Screen, so a change needs the app removed and added again. `manifest.webmanifest`, `sw.js` (network first, app shell cached, API calls never cached) and the icons next to `index.html`. Not yet tested on a real phone.
- **Drawer:** opens at full size. Handle and ✕ are fixed; only `#detail` scrolls. On phones a drag down from the upper part (or from the top of the content) moves it, and it closes after 20% of its height or a quick flick. On desktop there is no drag, only ✕, Esc or a click outside. Closing always slides down.
- **TV shows:** two home rows (New TV and Popular TV) and TV details use TMDB's `/tv` endpoints. A pasted IMDb link or `tt` id in the search opens that title.
- **Browse grid (Browse page):** title, then straight into the filter bar (Filters drawer, Sort chip Popular/New/Top rated, Country chip, quick chips Made in <country>, Platform, Movies & TV, Genre) above a grid of 8 rows (3 columns on phones, 4 from 600px) with numbered pages. The grid loads the first time Browse is opened. Movies and TV are merged per page in proportion to how many each has. All filters live in one `browse` object; `changed()` refreshes everything. The Sort chip always shows the current sort (Popular by default) and is gold only when it is not the default; sort is not part of the Filters drawer or the badge count. The Filters drawer works like the movie drawer (handle, ✕, drag to close, Back closes it) and applies its choices when it closes; the quick chips apply right away. Tested in headless Chrome against live TMDB, not on a real phone.

- **Watchlist (called Bookmarks in the code):** the user-facing name is "Watchlist" since v1.50 (tab on For you, "Watchlist" / "On watchlist" pill in the movie drawer, "Add to watchlist" button in Get inspired, toasts). In the code and in `localStorage` it is still `bookmarks` / `bm`, so saved data keeps working; the poster icon is still a bookmark ribbon. Saved on the device only (`localStorage` key `bookmarks`, newest first; each item keeps id, kind, title, year, poster, rating). Bookmark icon on every poster card (top right), a count badge on the For you tab, a "Watchlist" pill in the movie drawer, and the Bookmarks tab on the For you page. A glass toast with Undo confirms each change; it moves into an open drawer because a modal drawer blocks clicks outside it, and sits above the tab bar otherwise. Removing from the list keeps the row dimmed until the toast ends. The `popstate` handler keeps a drawer open only while its history flag (`sheet`, `filters`, `person`, `insp`) is the current state, so drawers can stack.

## Also added (latest state)

- **Movie drawer header:** a poster on the left about a third of the screen wide (`.pwrap`: `min(33vw, 190px)`) with the Like heart top right on the poster (Bookmark is a text pill at the right end of the pill row); title and info top-aligned on the right ("2001 · Japanese", then "8.3 TMDB · IMDb ↗", IMDb as a text link). Pill row: Trailer (YouTube from TMDB videos), Share, Bookmark (right). While loading, the drawer shows a shimmering placeholder of the same layout (`detailSkeleton`) with the poster, title and year already filled in, so nothing jumps. Description is clamped to 4 lines (tap to expand). Service tiles with no countries are disabled.
- **Share and deep link:** Share passes only `{url}` to `navigator.share` (so "Copy" copies exactly the link), with a clipboard fallback. `?movie=ID` or `?tv=ID` opens that title on load (`openFromLink`).
- **Sticky bars:** on Home the country chip row is sticky; on Browse the filter bar is sticky on its own (the country is a chip in it, always gold). A bar on a hidden page is skipped when measuring.
- **Filters chip** shows only the icon and a count badge when filters are active. The Filters drawer applies on close.
- **Pager:** phones and tablets (under 1024px) show Previous, a typeable page box ("4 / 36") and Next. Desktop shows 7 slots with the same number of pages at both ends (`1 2 3 … 498 499 500`, see `pageSlots`).
- **Sorting never hides titles.** No vote, runtime or date limits on New, Popular or Top rated (the first pages of Top rated therefore hold titles with very few votes). Titles with no poster get a grey tile in the grid. Still limited: the five services, the Subscription default, and TMDB's cap of 500 pages (10,000 titles) per query.
- **Drawers and scrolling:** with a drawer open, the mouse wheel only scrolls inside the drawer content (`wheel` listener); Back closes a drawer only while its history flag is not current.
- **Background:** the colour clouds are static; only the film grain moves (in steps). The drawer's movie still has a slow drift.
- **Not tested on a real phone yet:** drag and flick feel, the sticky handoff, the share sheet, the toast position above the home bar, small poster bookmark taps, battery use.

- **Pages and tab bar:** three pages in one document (`#pgHome`, `#pgBrowse`, `#pgYou`) switched by a floating glass tab bar (`#tabbar`: Home, Browse, For you) with `showPage()`. The address shows the page (`#browse`, `#you`) via `replaceState`, so tabs add no history entries and Back still closes drawers. Each page keeps its own scroll position; tapping the current tab scrolls to the top. The eyebrow above the title names the page.
- **Home:** title, search, the smaller gold Get inspired button (two real posters from the first row that loads, fanned out and peeking over the top edge), the country chips, then up to 7 rows: New from <country>, Picked for you from <country> (second, personal: built by `pickedForYou` from the same taste profile as Get inspired: films made in that country in the genre pair of your top liked titles (up to 3 pairs, e.g. Action + Sci-Fi from The Matrix), plus films with your most liked person, mixed one by one; titles you liked, bookmarked or skipped are left out; hidden until you have interests; never cached; `updateInterestRow` reloads it when likes, bookmarks, skips or interests change), Trending in <country> (most popular on the five services there, made anywhere), Popular from, Hidden gems from <country> (made there, rated 6.8+, only 40 to 1500 votes, best rated first). The earlier "Only in <country>" row (popular there but not on the five services in the NL) was dropped: it mostly showed American films. Then New TV from and Popular TV from.
- **For you page:** a segmented control (Watchlist, Likes, Interests; `libTab`, gold thumb slides via `--seg`). Bookmarks and Likes are poster grids like Browse (3 across on phones) with an All / Movies / TV shows chip row (`libKind`); the icon on a poster removes it, and the poster stays dimmed in place until the Undo toast ends (`ghost`, for both lists). Likes are saved on the device (`localStorage` `likes`, same item shape as bookmarks); toggle them with the heart pill in the movie drawer (movies and TV) or by swiping right in Get inspired.
- **Interests tab:** what the app learned (`prof.learned`) as small badge-sized pills (28px) with 1 to 3 strength dots: Genres, Countries, People, plus "Add genre" / "Add country" menus. Tap a pill to remove it: it disappears and a toast offers Undo. Removed genres and countries come back through the Add menus (or Undo); removed people through a "Removed (n)" chip at the end of the People section (a menu of the removed names), or Undo / "Reset my changes". Stored in `localStorage` `interests` (`add.g/c`, `mute.g/c/p`), applied in `applyInterests()`: added items count like a strong like, removed (muted) ones are left out, and muted genres are left out of every pick (`without_genres`). The earlier "pick for you" card on this tab was removed (it duplicated Get inspired); its "Because you like X" reason now lives on the swipe cards.
- **Get inspired (swipe overlay):** the gold button under the search bar opens `#inspire`. Left = Not for me, right = "Liked it" (I watched it and liked it), up or the neutral "Skip" button = skip (no judgement: maybe seen it, maybe not interested enough to like or reject; kind `seen` in code). Under the cards a row holds "Add to watchlist" (saves quietly and moves on to the next movie) and "Skip". Seen it and Not for me hide the title for good (`seen`); only Like and Not for me teach the taste profile (Not for me goes into `skips` and takes a little off those genres, never below zero). Each card says why it was picked ("Because you liked The Matrix", "With Keanu Reeves", "Made in Japan"). The card is smaller with the next two cards peeking out below it. A pill floating over the top of the poster (`#inspireNote`, takes no space) says what a Like or Not for me changed ("New interest: Crime", "More Action & Thriller coming up", "Less Horror from now on"); a Like also throws away the queued taste and people picks (`refreshTaste`) and fetches new ones, so the next cards already reflect it. Picks are mixed from four pools: taste (~50%: mostly one liked title's own genres together, e.g. Action + Sci-Fi from The Matrix, otherwise single genres; half of them in the chosen country), local (~20%: made in the chosen country), related (~20%: movies with a director or actor from your likes/bookmarks, movies only because TV discover cannot filter by person), random (~10%). Likes count 1, bookmarks 0.5. With nothing liked or bookmarked: 65% local, 35% random. Movies only for now (`INSPIRE_TV` flag in `sourceQuery`). Details (genres, country, people) are looked up once and kept in `localStorage` key `taste`. All picks are on the five services (subscription) in the chosen country. The overlay closes by dragging down from its top bar only (`enableDragClose(..., true)`). Not tested on a real phone.

## Case study notes (where ideas came from)

Kept here so the story is accurate when Ka-Min writes the case study.

- **Origin of the swipe overlay ("Get inspired"):** it came from a real user's request. A young user said he doesn't have the patience to search for a movie, and wanted a quick, Tinder-like way to find one instead. Everything else about the idea was designed by Ka-Min.
- **Ka-Min's own design decisions on top of that:** the gold call-to-action (first below the 4th row, later smaller and under the search bar, with two movie cards peeking over its edge); left/right swipe meaning; the country dropdown in the overlay; learning from bookmarks (genres, country of origin, related actors and directors) with a share of the chosen country and a little randomness; movies only for now; splitting "not interested" from "seen it" after noticing most movies are unseen but not wanted; Likes as a separate signal from Bookmarks (right swipe = Like, up swipe or small button = Bookmark); the list becoming a full screen with Bookmarks and Likes tabs; Like toggle in the movie drawer; the taste profile also using the movie information of liked movies; the glass bottom tab bar (Home, Browse, For you) with Browse as its own page; two new country rows (Trending in, and Hidden gems from <country> after "Only in" was dropped); the For you page with Bookmarks, Likes and Interests tabs, a recommended pick with New movie / New TV show buttons, and interest pills the user can adjust (the tap-to-mute / Add model and the row ideas were Claude's suggestions, picked by Ka-Min from options).
- **Later decisions by Ka-Min (v1.10 to v1.52), for the case study:**
  - **Layout from his screenshots:** he spotted the empty space under the poster in Get inspired and asked for the Bookmark button to move below it as a wide secondary button; then asked for a full-height screen with equal 16pt paddings between card, button and button row, and a shorter card stack. Claude measured the gaps in headless Chrome until they matched.
  - **Seen it became Skip:** he asked to replace "Seen it" with a neutral text button next to Bookmark, because the user might have seen it, or is simply not interested enough to like it or mark it "Not for me". Wording to be neutral, not negative ("Skip" was Claude's pick).
  - **Bookmark moves on:** adding to the watchlist also goes to the next movie (his request).
  - **Liked it:** he noticed "Like" did not say the person had watched the movie. Claude offered Liked it / Seen & liked / Loved it; he chose "Liked it". The four buttons now mean: Liked it (watched and liked), Add to watchlist (want to see it), Skip (neutral), Not for me (no).
  - **Bookmarks became Watchlist:** his idea (clearer that it means "to watch", and it separates it from Like). Claude agreed and noted IMDb uses the same ribbon icon for its Watchlist, so the icon stayed.
  - **Consistency pass:** he noticed the search bar, Browse filter bar and For you tabs changed size and position when switching pages. Claude gave the first control on every page one 48px zone; the chips stayed 40px after he pointed out the Browse chips had become bigger than the Home ones ("only make the container larger"). The version label now shows on every page.
  - **Sticky bars:** he saw page content showing above the sticky bar under the iPhone status bar, and chips not centred inside the bars. Fixes: the frosted background stretches up behind the status bar; chips are centred with equal space above and below. The For you segmented control became sticky too.
  - **Movie drawer:** he asked for the Bookmark/Watchlist button back as a text pill (Like stays on the poster, top right) and for a shimmering placeholder instead of "Loading…" so the drawer does not jump. (Claude built it so the poster, title and year show at once.)
  - **Interests:** he asked for the pills to be as small as rating badges, and questioned why removed pills stayed on the page. Claude explained that was the earlier tap-to-mute design (which he had picked); he then chose removal with an Undo message, and also a way back for removed people (a "Removed (n)" chip). Dropdown menus were fixed after he found they closed when scrolled.
  - **Home "Picked for you from <country>":** his idea for the second Home row, hidden until the user has interests. He noticed the first version was a copy of Popular and asked for it to be based on the personalisation algorithm, so it now uses the same taste profile as Get inspired.
  - **Naming:** he asked for a new app name that contains "watch" (the old one is taken). Claude checked domains and the App Store; Watchroam was Claude's favourite, no decision yet.
  - **Speed pass:** he asked for a cleanup and a faster app; Claude merged duplicate icon code, remembers repeated requests, keeps Home rows on the device for 3 hours and removed the heaviest blur effects.
- **Built with Claude Code:** Ka-Min directed and reviewed; Claude wrote the code, and tested it in headless Chrome (not on a real phone yet).


## Version history

The version shows small, in muted gold, top right on every page (`APP_VERSION` in `index.html`). Rule from Ka-Min: Claude decides per iteration how big it is. Small fix or tweak: add 0.01 (1.10 > 1.11). Bigger change or new feature: next tenth (1.10 > 1.20). Big overhaul: 2.00. Bump `APP_VERSION` and add a line here with every change that is pushed.

- **1.10** (2026-12-24): starting point. Glass tab bar (Home, Browse, For you); For you page with Bookmarks, Likes and Interests; Like in the movie drawer; Hidden gems row; Get inspired reworked: reasons on cards ("Because you liked X"), smaller card with a stack behind it, bookmark icon on the poster, Seen it button, feedback line after a swipe, taste picks built from one liked title's genres, and a Like refreshes the next picks. The "pick for you" card on Interests was removed.
- **1.11** (2026-12-24): the dark frosted band behind the iPhone status bar is now a soft fade that blends into the page.
- **1.12** (2026-12-24): Home rows reordered: New from <country> first, Trending in <country> second (trending is not bound to the country).
- **1.13** (2026-12-24): Get inspired: the bookmark moved from an icon on the poster to a wide secondary button under the cards ("Bookmark for later").
- **1.14** (2026-12-24): Get inspired is a full-height screen on phones (no empty band above it), so the cards are bigger; the drag-to-close zone follows the top bar's real height.
- **1.15** (2026-12-24): Get inspired: Bookmark for later now also moves on to the next movie (Undo removes the bookmark again); equal 16pt gaps between the card stack, the Bookmark button and the button row; the stack behind the card is shorter; the feedback line floats over the poster instead of reserving a row.
- **1.16** (2026-12-24): Get inspired: the small "Seen it" eye button is replaced by a neutral "Skip" button next to "Bookmark for later" (same hide-for-good behaviour, no taste change).
- **1.17** (2026-12-24): the frosted background of the sticky bars now stretches up behind the iPhone status bar, so content no longer shows above the bar when scrolled.
- **1.20** (2026-12-24): the search bar, Browse filter bar and For you tabs now have the same height (48px) and the same position on every page; the version shows on all pages. Faster: repeated TMDB requests in one visit come from memory (`tmdbMemo`), Home rows are kept on the device for 3 hours (`tmdbc:row:` keys) so the app opens with posters right away, poster badges no longer use a live blur, and endless animations rest while off screen or while scrolling. Icon code merged into `svgIcon` / `lineIcon`.
- **1.30** (2026-12-24): movie drawer: Like heart moves to the top right of the poster, Bookmark is a text pill again (right end of the pill row); loading shows a shimmering placeholder of the same layout instead of "Loading…" (no layout shift). For you: the segmented control (Bookmarks, Likes, Interests) is sticky like the other bars.
- **1.31** (2026-12-24): Browse chips are 40px again (same as the Home country chips); only the zone around them is 48px so nothing shifts between pages. Chips in the sticky bars are centred vertically (8px above and below).
- **1.32** (2026-12-24): movie drawer: the Bookmark pill follows Share on the left instead of being pushed to the right edge. Interest pills are small, like the rating badges (28px high).
- **1.33** (2026-12-24): Interests: tapping a pill removes it (no more dimmed, struck-through pills) and shows an Undo message.
- **1.40** (2026-12-24): new second Home row "Picked for you from <country>": films made in the chosen country in your top genres, hidden while you have no interests. Removed people in Interests can be brought back from a "Removed (n)" chip.
- **1.41** (2026-12-24): dropdown menus (for example Add genre) can be scrolled: they used to close on their own scrolling, now only the page or drawer scrolling closes them.
- **1.42** (2026-12-24): the heart icon of the "Picked for you" row was black; it is a gold line icon now, like the other rows.
- **1.43** (2026-12-24): the "Picked for you" row is now really personal (same taste profile as Get inspired) instead of a copy of Popular: genre pairs of your liked titles made in the country, plus films with your favourite person; known titles left out.
- **1.50** (2026-12-24): Bookmarks renamed to Watchlist everywhere the user sees it (tab, drawer pill, Get inspired button, toasts, empty text). Code names and saved data are unchanged. Case study: the rename was Ka-Min's idea (clearer that it means "to watch", and it separates it from Like).
- **1.51** (2026-12-24): Get inspired button: shorter description ("Swipe left to skip, right to like") that fits on one row on normal phones; on very narrow phones it wraps to two rows instead of being cut off.
- **1.52** (2026-12-24): Get inspired: the Like button and swipe tag now say "Liked it" (past tense: you watched it and liked it), so it is clearly different from "Add to watchlist" (want to see it) and "Skip". The drawer heart and the Likes tab keep "Like".
