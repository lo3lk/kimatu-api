const LEAGUE_ID = 39;
const TEAM_LIST_SEASON = 2026;
const SQUAD_SEASON = 2026;
const PROFILE_SEASON = 2024;

const teamList = document.querySelector("#team-list");
const teamCount = document.querySelector("#team-count");
const teamDetail = document.querySelector("#team-detail");
const teamHero = document.querySelector("#team-hero");
const playerList = document.querySelector("#player-list");
const playerCount = document.querySelector("#player-count");
const syncButton = document.querySelector("#sync-button");
const listCaption = document.querySelector("#list-caption");
const pageTitle = document.querySelector("#page-title");
const pageIntro = document.querySelector("#page-intro");
const playersPage = document.querySelector("#players-page");
const playerSearch = document.querySelector("#player-search");
const teamFilter = document.querySelector("#filter-team");
const positionFilter = document.querySelector("#filter-position");
const nationalityFilter = document.querySelector("#filter-nationality");
const filterReset = document.querySelector("#filter-reset");
const directoryCount = document.querySelector("#directory-count");
const directoryGrid = document.querySelector("#directory-grid");
const breadcrumbCurrent = document.querySelector("#breadcrumb-current");
const playerDetail = document.querySelector("#player-detail");

let teams = [];
let selectedTeam = null;
let playerRequestId = 0;
let directoryRequestId = 0;
let directoryPlayers = [];
let directoryLoaded = false;
let searchTimer = null;

function element(tag, className, text) {
    const node = document.createElement(tag);

    if (className) {
        node.className = className;
    }

    if (text !== undefined) {
        node.textContent = text;
    }

    return node;
}

async function requestJson(url, options = {}) {
    // ログイン中なら、保存されているトークンを送る（閲覧は今まで通り誰でも可能）
    const session = getSession();
    const headers = new Headers(options.headers || {});

    if (session) {
        headers.set("Authorization", `Bearer ${session.token}`);
    }

    const response = await fetch(url, {...options, headers});

    if (!response.ok) {
        let message = "";

        try {
            const body = await response.json();
            message = body.message || body.error || "";
        } catch (_) {
            // HTTPステータスをエラーメッセージとして使用
        }

        throw new Error(message || `リクエストに失敗しました（${response.status}）`);
    }

    return response.json();
}

/* チームロゴ */

function logoNode(team, className = "team-logo") {
    const compactLogo = [40, 47].includes(Number(team.id))
        ? " compact-logo"
        : "";

    const wrapper = element("span", `${className}${compactLogo}`);
    const image = document.createElement("img");

    image.src = team.logo || "";
    image.alt = "";
    image.loading = "lazy";

    image.addEventListener("error", () => {
        image.remove();

        wrapper.append(
            element(
                "span",
                "team-logo-fallback",
                (team.code || team.name || "FC").slice(0, 3)
            )
        );
    }, {once: true});

    wrapper.append(image);

    return wrapper;
}

/* チーム一覧 */

function renderTeams() {
    teamCount.textContent = String(teams.length);

    if (!teams.length) {
        teamList.replaceChildren(
            element(
                "div",
                "state-panel",
                `${TEAM_LIST_SEASON}/${String(TEAM_LIST_SEASON + 1).slice(-2)}シーズンのチームデータがありません。`
            )
        );
        return;
    }

    const cards = teams.map((team) => {
        const card = element("button", "team-card");

        card.type = "button";
        card.setAttribute("aria-label", `${team.name}の選手一覧を見る`);

        const main = element("span", "team-card-main");

        main.append(logoNode(team));
        main.append(element("span", "team-code", team.code || "CLUB"));
        main.append(element("span", "team-name", team.name));
        main.append(
            element(
                "span",
                "team-stadium",
                team.venueName || "スタジアム情報なし"
            )
        );

        const action = element("span", "view-squad");

        action.append(document.createTextNode("選手一覧を見る"));
        action.append(element("span", "", "→"));

        card.append(main, action);

        card.addEventListener("click", () => {
            window.location.hash = `team/${team.id}`;
        });

        return card;
    });

    teamList.replaceChildren(...cards);
}

/* メッセージ表示 */

function setPlayerMessage(title, message, isError = false) {
    const panel = element(
        "div",
        `empty-panel${isError ? " error" : ""}`
    );

    panel.append(element("strong", "", title));
    panel.append(element("span", "", message));

    playerList.replaceChildren(panel);
}

function setDirectoryMessage(title, message, isError = false) {
    const panel = element(
        "div",
        `empty-panel${isError ? " error" : ""}`
    );

    panel.append(element("strong", "", title));
    panel.append(element("span", "", message));

    directoryGrid.replaceChildren(panel);
}

/* チーム詳細 */

function renderTeamHero(team) {
    const copy = element("div", "team-hero-copy");

    copy.append(
        element(
            "span",
            "team-hero-code",
            `${team.code || "CLUB"} · CURRENT SQUAD 2026 / 27`
        )
    );

    copy.append(element("h2", "team-hero-name", team.name));

    copy.append(
        element(
            "span",
            "team-hero-stadium",
            team.venueName || "ホームスタジアム情報なし"
        )
    );

    teamHero.replaceChildren(logoNode(team), copy);
}

/* 選手プロフィール */

function appendProfileValue(parent, label, value) {
    const item = element("span");

    item.append(document.createTextNode(`${label} `));
    item.append(element("strong", "", value || "未登録"));

    parent.append(item);
}

/* チーム別選手一覧 */

function renderPlayers(players) {
    playerCount.textContent = `${players.length} players`;

    if (!players.length) {
        syncButton.hidden = false;

        setPlayerMessage(
            "選手データがまだありません",
            "「選手名鑑を同期」を押すと、最新スカッドと2024シーズンのプロフィールを保存します。"
        );

        return;
    }

    syncButton.hidden = false;

    const cards = players.map((player) => {
        const card = element("article", "player-card");

        attachPlayerLink(card, player);
        const photo = element("span", "player-photo");

        if (player.photo) {
            const image = document.createElement("img");

            image.src = player.photo;
            image.alt = "";
            image.loading = "lazy";

            image.addEventListener("error", () => {
                image.remove();

                photo.append(
                    element("span", "", player.name?.charAt(0) || "?")
                );
            }, {once: true});

            photo.append(image);
        } else {
            photo.textContent = player.name?.charAt(0) || "?";
        }

        const main = element("div", "player-main");

        main.append(
            element("div", "player-name", player.name || "名前未設定")
        );

        const metadata = element("div", "player-meta");

        if (player.position) {
            metadata.append(
                element("span", "player-position", player.position)
            );
        }

        if (player.number != null) {
            metadata.append(
                element("span", "player-number", `#${player.number}`)
            );
        }

        main.append(metadata);

        const profile = element("div", "player-profile");

        appendProfileValue(
            profile,
            "年齢",
            player.age == null ? null : `${player.age}歳`
        );

        appendProfileValue(profile, "身長", player.height);
        appendProfileValue(profile, "体重", player.weight);

        const nationality = element(
            "span",
            "player-nationality",
            `国籍　${player.nationality || "未登録"}`
        );

        card.append(photo, main, profile, nationality);

        return card;
    });

    playerList.replaceChildren(...cards);
}

/* セレクトボックス */

function addOptions(select, values) {
    for (const value of values) {
        const option = element("option", "", value.label);

        option.value = value.value;

        select.append(option);
    }
}

function populateDirectoryFilters() {
    addOptions(
        teamFilter,
        teams.map((team) => ({
            value: String(team.id),
            label: team.name
        }))
    );

    const positions = [
        ...new Set(
            directoryPlayers
                .map((player) => player.position)
                .filter(Boolean)
        )
    ].sort((a, b) => a.localeCompare(b));

    const nationalities = [
        ...new Set(
            directoryPlayers
                .map((player) => player.nationality)
                .filter(Boolean)
        )
    ].sort((a, b) => a.localeCompare(b));

    addOptions(
        positionFilter,
        positions.map((value) => ({
            value,
            label: value
        }))
    );

    addOptions(
        nationalityFilter,
        nationalities.map((value) => ({
            value,
            label: value
        }))
    );
}

/* 全選手一覧 */

function renderDirectoryPlayers(players) {
    directoryCount.textContent = String(players.length);

    if (!players.length) {
        setDirectoryMessage(
            "選手が見つかりません",
            "検索条件を変えるか、各チームの選手名鑑を同期してください。"
        );

        return;
    }

    const cards = players.map((player) => {
        const card = element("article", "directory-card");

        attachPlayerLink(card, player);
        const photo = element("div", "directory-photo");

        if (player.photo) {
            const image = document.createElement("img");

            image.src = player.photo;
            image.alt = "";
            image.loading = "lazy";

            image.addEventListener("error", () => {
                image.remove();

                photo.insertBefore(
                    element("span", "", player.name?.charAt(0) || "?"),
                    photo.firstChild
                );
            }, {once: true});

            photo.append(image);
        } else {
            photo.append(
                element("span", "", player.name?.charAt(0) || "?")
            );
        }

        /* 所属クラブのロゴ */

        const badge = element("span", "directory-team-badge");

        if (player.teamLogo) {
            const logo = document.createElement("img");

            logo.src = player.teamLogo;
            logo.alt = "";
            logo.loading = "lazy";

            logo.addEventListener("error", () => {
                logo.remove();

                badge.append(
                    element(
                        "span",
                        "",
                        (player.teamName || "FC").slice(0, 3).toUpperCase()
                    )
                );
            }, {once: true});

            badge.append(logo);
        } else {
            badge.append(
                element(
                    "span",
                    "",
                    (player.teamName || "FC").slice(0, 3).toUpperCase()
                )
            );
        }

        photo.append(badge);

        /* 選手情報 */

        const body = element("div", "directory-card-body");

        body.append(
            element(
                "h2",
                "directory-player-name",
                player.name || "名前未設定"
            )
        );

        body.append(
            element(
                "div",
                "directory-team-name",
                player.teamName || "所属チーム未登録"
            )
        );

        const metadata = element("div", "directory-player-meta");

        if (player.position) {
            metadata.append(
                element("span", "", player.position)
            );
        }

        if (player.number != null) {
            metadata.append(
                element("span", "", `#${player.number}`)
            );
        }

        body.append(metadata);

        const profile = element("div", "directory-profile");

        appendProfileValue(profile, "国籍", player.nationality);
        appendProfileValue(profile, "身長", player.height);
        appendProfileValue(profile, "体重", player.weight);

        body.append(profile);
        card.append(photo, body);

        return card;
    });

    directoryGrid.replaceChildren(...cards);
}

/* 選手検索・絞り込み */

async function loadDirectoryPlayers() {
    const requestId = ++directoryRequestId;

    const params = new URLSearchParams({
        season: String(SQUAD_SEASON)
    });

    if (teamFilter.value) {
        params.set("team", teamFilter.value);
    }

    if (playerSearch.value.trim()) {
        params.set("q", playerSearch.value.trim());
    }

    if (positionFilter.value) {
        params.set("position", positionFilter.value);
    }

    if (nationalityFilter.value) {
        params.set("nationality", nationalityFilter.value);
    }

    try {
        const players = await requestJson(
            `/api/players?${params.toString()}`
        );

        if (requestId === directoryRequestId) {
            renderDirectoryPlayers(players);
        }
    } catch (error) {
        if (requestId === directoryRequestId) {
            directoryCount.textContent = "--";

            setDirectoryMessage(
                "選手一覧を読み込めませんでした",
                error.message,
                true
            );
        }
    }
}

async function loadDirectory() {
    directoryCount.textContent = "…";

    setDirectoryMessage(
        "選手データを読み込んでいます",
        "データベースから保存済みの選手情報を取得しています。"
    );

    try {
        directoryPlayers = await requestJson(
            `/api/players?season=${SQUAD_SEASON}`
        );

        directoryLoaded = true;

        populateDirectoryFilters();
        renderDirectoryPlayers(directoryPlayers);
    } catch (error) {
        directoryCount.textContent = "--";

        setDirectoryMessage(
            "選手一覧を読み込めませんでした",
            error.message,
            true
        );
    }
}

/* ナビゲーション */

function setActiveNavigation(route) {
    document.querySelectorAll(".main-nav a").forEach((link) => {
        if (link.dataset.route === route) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

function setBreadcrumb(label) {
    if (breadcrumbCurrent) {
        breadcrumbCurrent.textContent = label;
    }
}

/* チーム詳細画面を開く */

async function openTeam(team) {
    selectedTeam = team;

    const requestId = ++playerRequestId;

    listCaption.hidden = true;
    teamList.hidden = true;
    teamDetail.hidden = false;
    playersPage.hidden = true;
    pageIntro.hidden = false;

    setActiveNavigation("teams");
    setBreadcrumb(team.name);

    pageTitle.innerHTML = "クラブのプロフィール<span>.</span>";

    renderTeamHero(team);

    playerCount.textContent = "読み込み中…";

    syncButton.hidden = true;
    syncButton.disabled = false;

    setPlayerMessage(
        "選手一覧を読み込んでいます",
        "保存済みのプロフィールを表示しています…"
    );

    try {
        const players = await requestJson(
            `/api/players?team=${encodeURIComponent(team.id)}&season=${SQUAD_SEASON}`
        );

        if (requestId === playerRequestId) {
            renderPlayers(players);
        }
    } catch (error) {
        if (requestId !== playerRequestId) {
            return;
        }

        playerCount.textContent = "";
        syncButton.hidden = false;

        setPlayerMessage(
            "選手を読み込めませんでした",
            error.message,
            true
        );
    }
}

/* チーム一覧画面 */

function showTeamList() {
    selectedTeam = null;
    playerRequestId++;

    teamList.hidden = false;
    teamDetail.hidden = true;
    playersPage.hidden = true;
    pageIntro.hidden = false;
    listCaption.hidden = false;
    syncButton.hidden = true;

    setActiveNavigation("teams");
    setBreadcrumb("Teams");

    pageTitle.innerHTML = "Teams<span>.</span>";
}

/* 全選手画面 */

function showPlayersPage() {
    selectedTeam = null;
    playerRequestId++;

    teamList.hidden = true;
    teamDetail.hidden = true;
    listCaption.hidden = true;
    pageIntro.hidden = true;
    playersPage.hidden = false;
    syncButton.hidden = true;

    setActiveNavigation("players");
    setBreadcrumb("Players");

    if (!directoryLoaded) {
        loadDirectory();
    }
}

/* 選手詳細画面 */

const POSITION_LABELS = {
    Goalkeeper: "ゴールキーパー",
    Defender: "ディフェンダー",
    Midfielder: "ミッドフィールダー",
    Attacker: "フォワード",
};

const RATING_ITEMS = [
    {key: "shoot", label: "シュート"},
    {key: "pass", label: "パス"},
    {key: "dribble", label: "ドリブル"},
    {key: "defense", label: "守備"},
    {key: "physical", label: "フィジカル"},
    {key: "speed", label: "スピード"},
];

let playerDetailRequestId = 0;

/* 選手カードをクリックまたはEnterで詳細へ移動できるようにする */

function attachPlayerLink(card, player) {
    const open = () => {
        window.location.hash = `player/${player.apiId}`;
    };

    card.classList.add("is-clickable");
    card.tabIndex = 0;
    card.addEventListener("click", open);
    card.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            open();
        }
    });
}

/* レーダーチャート（SVG）。値は1〜10 */

function buildRadarSvg(values) {
    const center = 160;
    const maxRadius = 110;

    const point = (index, ratio) => {
        const angle = (Math.PI / 3) * index - Math.PI / 2;

        return [
            center + Math.cos(angle) * maxRadius * ratio,
            center + Math.sin(angle) * maxRadius * ratio,
        ];
    };

    const grid = [0.25, 0.5, 0.75, 1]
        .map((ratio) => {
            const points = RATING_ITEMS
                .map((_, index) => point(index, ratio).join(","))
                .join(" ");

            return `<polygon class="radar-grid" points="${points}"></polygon>`;
        })
        .join("");

    const axes = RATING_ITEMS
        .map((_, index) => {
            const [x, y] = point(index, 1);

            return `<line class="radar-axis" x1="${center}" y1="${center}" x2="${x}" y2="${y}"></line>`;
        })
        .join("");

    const shape = RATING_ITEMS
        .map((item, index) => point(index, (values[item.key] || 0) / 10).join(","))
        .join(" ");

    const labels = RATING_ITEMS
        .map((item, index) => {
            const [x, y] = point(index, 1.22);

            return `<text class="radar-label" x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle">${item.label}</text>`;
        })
        .join("");

    return `<svg viewBox="0 0 320 320" role="img" aria-label="能力のレーダーチャート">`
        + `${grid}${axes}<polygon class="radar-shape" points="${shape}"></polygon>${labels}</svg>`;
}

/* 評価の1行（ラベル・スライダー・数値） */

function buildRatingRow(item, values, onChange) {
    const row = element("label", "rating-row");
    const input = document.createElement("input");
    const output = element("output", "rating-value", String(values[item.key]));

    input.type = "range";
    input.min = "1";
    input.max = "10";
    input.step = "1";
    input.value = String(values[item.key]);
    input.setAttribute("aria-label", item.label);

    input.addEventListener("input", () => {
        values[item.key] = Number(input.value);
        output.textContent = input.value;
        onChange();
    });

    row.append(element("span", "rating-label", item.label), input, output);

    return row;
}

/* 選手の基本情報（写真・名前・所属・数値） */

function appendFact(parent, label, value) {
    const wrap = element("div", "player-fact");

    wrap.append(
        element("dt", "", label),
        element("dd", "", value || "未登録")
    );

    parent.append(wrap);
}

function buildPlayerHero(player) {
    const hero = element("header", "player-hero");
    const photo = element("div", "player-hero-photo");

    if (player.number != null) {
        photo.append(element("span", "player-hero-number", String(player.number)));
    }

    if (player.photo) {
        const image = document.createElement("img");

        image.src = player.photo;
        image.alt = player.name || "";
        image.addEventListener("error", () => {
            image.remove();
            photo.append(element("span", "player-hero-initial", player.name?.charAt(0) || "?"));
        }, {once: true});

        photo.append(image);
    } else {
        photo.append(element("span", "player-hero-initial", player.name?.charAt(0) || "?"));
    }

    const info = element("div", "player-hero-info");

    info.append(
        element("p", "kicker", POSITION_LABELS[player.position] || player.position || "ポジション未登録"),
        element("h2", "player-hero-name", player.name || "名前未設定")
    );

    const teamLink = element("a", "player-hero-team");

    teamLink.href = `#team/${player.teamId}`;

    if (player.teamLogo) {
        const logo = document.createElement("img");

        logo.src = player.teamLogo;
        logo.alt = "";
        logo.className = "player-hero-logo";
        teamLink.append(logo);
    }

    teamLink.append(element("span", "", player.teamName || "所属未登録"));
    info.append(teamLink);

    const facts = element("dl", "player-facts");

    appendFact(facts, "国籍", player.nationality);
    appendFact(facts, "背番号", player.number == null ? null : `#${player.number}`);
    appendFact(facts, "身長 / 体重", [player.height, player.weight].filter(Boolean).join(" / "));
    appendFact(facts, "年齢", player.age == null ? null : `${player.age}歳`);
    info.append(facts);

    const favorite = element("button", "favorite-button", "お気に入り（準備中）");

    favorite.type = "button";
    favorite.disabled = true;
    info.append(favorite);

    hero.append(photo, info);

    return hero;
}

/* 選手評価パネル（見た目のみ。保存は評価機能の実装後） */

function buildRatingPanel() {
    const values = Object.fromEntries(RATING_ITEMS.map((item) => [item.key, 5]));
    const panel = element("section", "detail-panel rating-panel");
    const body = element("div", "rating-body");
    const sliders = element("div", "rating-sliders");
    const radar = element("div", "radar-wrap");

    const redraw = () => {
        radar.innerHTML = buildRadarSvg(values);
    };

    RATING_ITEMS.forEach((item) => {
        sliders.append(buildRatingRow(item, values, redraw));
    });

    redraw();
    body.append(sliders, radar);

    panel.append(
        element("h3", "", "選手評価"),
        element("p", "panel-note", "各項目を自分の視点で10段階で評価"),
        body,
        element("p", "panel-footnote", "評価の保存は、評価機能の実装後に対応します。")
    );

    return panel;
}

/* スカウティングメモパネル（見た目のみ） */

function buildMemoPanel() {
    const panel = element("section", "detail-panel memo-panel");
    const textarea = document.createElement("textarea");
    const save = element("button", "save-button", "メモと評価を保存（準備中）");

    textarea.placeholder = "選手の強みや印象に残ったプレーを記録…";
    textarea.disabled = true;

    save.type = "button";
    save.disabled = true;

    panel.append(
        element("h3", "", "スカウティングメモ"),
        element("p", "panel-note", "どんなところが印象に残りましたか？"),
        textarea,
        save
    );

    return panel;
}

/* 選手詳細画面を開く */

async function openPlayerDetail(playerId) {
    const requestId = ++playerDetailRequestId;

    teamList.hidden = true;
    teamDetail.hidden = true;
    playersPage.hidden = true;
    listCaption.hidden = true;
    pageIntro.hidden = true;
    syncButton.hidden = true;
    playerDetail.hidden = false;

    setActiveNavigation("players");
    setBreadcrumb("選手詳細");

    playerDetail.replaceChildren(element("p", "panel-note", "選手情報を読み込んでいます…"));

    try {
        const player = await requestJson(`/api/players/${encodeURIComponent(playerId)}`);

        if (requestId !== playerDetailRequestId) {
            return;
        }

        renderPlayerDetail(player);
    } catch (error) {
        if (requestId !== playerDetailRequestId) {
            return;
        }

        playerDetail.replaceChildren(
            element("p", "panel-note", `選手を読み込めませんでした：${error.message}`)
        );
    }
}

function renderPlayerDetail(player) {
    const back = element("a", "back-link", "← 選手一覧へ戻る");

    back.href = "#players";
    setBreadcrumb(player.name || "選手詳細");

    playerDetail.replaceChildren(
        back,
        buildPlayerHero(player),
        buildRatingPanel(),
        buildMemoPanel()
    );
}

/* URLによる画面切り替え */

function renderRoute() {
    const playerMatch = window.location.hash.match(/^#player\/(\d+)$/);
    const match = window.location.hash.match(/^#team\/(\d+)$/);

    playerDetailRequestId++;
    playerDetail.hidden = true;

    if (playerMatch) {
        openPlayerDetail(playerMatch[1]);
        return;
    }

    if (window.location.hash === "#players") {
        showPlayersPage();
        return;
    }

    if (!match) {
        showTeamList();
        return;
    }

    const team = teams.find(
        (item) => String(item.id) === match[1]
    );

    if (!team) {
        showTeamList();
        return;
    }

    openTeam(team);
}

/* チームデータ取得 */

async function loadTeams() {
    try {
        teams = await requestJson(
            `/api/teams?league=${LEAGUE_ID}&season=${TEAM_LIST_SEASON}`
        );

        renderTeams();

        renderRoute();
    } catch (error) {
        teamCount.textContent = "--";

        teamList.replaceChildren(
            element(
                "div",
                "state-panel error",
                `${error.message}。Spring Bootアプリが起動しているか確認してください。`
            )
        );
    }
}

/* 選手名鑑同期 */

syncButton.addEventListener("click", async () => {
    if (!selectedTeam || syncButton.disabled) {
        return;
    }

    const team = selectedTeam;
    const requestId = playerRequestId;

    syncButton.disabled = true;
    syncButton.textContent = "同期しています…";

    setPlayerMessage(
        "プロフィールを取得しています",
        "同期が終わるまでこの画面を開いたままにしてください。"
    );

    try {
        const players = await requestJson(
            `/api/players/sync?team=${encodeURIComponent(team.id)}&season=${SQUAD_SEASON}&profileSeason=${PROFILE_SEASON}`,
            {method: "POST"}
        );

        if (
            selectedTeam?.id === team.id &&
            requestId === playerRequestId
        ) {
            renderPlayers(players);
        }
    } catch (error) {
        if (requestId === playerRequestId) {
            setPlayerMessage(
                "選手名鑑を同期できませんでした",
                error.message,
                true
            );
        }
    } finally {
        if (requestId === playerRequestId) {
            syncButton.disabled = false;
            syncButton.textContent = "選手名鑑を再同期";
        }
    }
});

/* 検索イベント */

teamFilter.addEventListener("change", loadDirectoryPlayers);
positionFilter.addEventListener("change", loadDirectoryPlayers);
nationalityFilter.addEventListener("change", loadDirectoryPlayers);

playerSearch.addEventListener("input", () => {
    window.clearTimeout(searchTimer);

    searchTimer = window.setTimeout(
        loadDirectoryPlayers,
        250
    );
});

/* 検索条件リセット */

filterReset.addEventListener("click", () => {
    playerSearch.value = "";
    teamFilter.value = "";
    positionFilter.value = "";
    nationalityFilter.value = "";

    loadDirectoryPlayers();
});

/* 画面切り替え */

window.addEventListener("hashchange", renderRoute);

/* ログイン・新規登録 */

const AUTH_TOKEN_KEY = "football-hub.token";
const AUTH_USERNAME_KEY = "football-hub.username";
const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,20}$/;
const MIN_PASSWORD_LENGTH = 8;

const authArea = document.querySelector("#auth-area");
const authModal = document.querySelector("#auth-modal");
const authForm = document.querySelector("#auth-form");
const authTitle = document.querySelector("#auth-title");
const authUsername = document.querySelector("#auth-username");
const authPassword = document.querySelector("#auth-password");
const authPasswordHint = document.querySelector("#auth-password-hint");
const authError = document.querySelector("#auth-error");
const authSubmit = document.querySelector("#auth-submit");
const authClose = document.querySelector("#auth-close");
const authTabs = document.querySelectorAll("[data-mode]");
const passwordToggle = document.querySelector("#password-toggle");
const logoutModal = document.querySelector("#logout-modal");
const logoutCancel = document.querySelector("#logout-cancel");
const logoutConfirm = document.querySelector("#logout-confirm");

let authMode = "login";
let authBusy = false;

/* 保存領域（使えない環境でも画面が止まらないようにする） */

function readStorage(key) {
    try {
        return window.localStorage.getItem(key);
    } catch (_) {
        return null;
    }
}

function writeStorage(key, value) {
    try {
        window.localStorage.setItem(key, value);
    } catch (_) {
        // 保存できない場合は、ページを閉じるとログインが消えるだけ
    }
}

function removeStorage(key) {
    try {
        window.localStorage.removeItem(key);
    } catch (_) {
        // 何もしない
    }
}

/* トークンの有効期限（exp）を確認する。読めない・期限切れなら true */

function isTokenExpired(token) {
    try {
        const payload = token.split(".")[1];
        const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
        const claims = JSON.parse(window.atob(base64));

        return typeof claims.exp !== "number" || claims.exp * 1000 <= Date.now();
    } catch (_) {
        return true;
    }
}

function saveSession(token, username) {
    writeStorage(AUTH_TOKEN_KEY, token);
    writeStorage(AUTH_USERNAME_KEY, username);
}

function clearSession() {
    removeStorage(AUTH_TOKEN_KEY);
    removeStorage(AUTH_USERNAME_KEY);
}

/* 有効なログイン情報があれば返す。期限切れのものは削除する */

function getSession() {
    const token = readStorage(AUTH_TOKEN_KEY);
    const username = readStorage(AUTH_USERNAME_KEY);

    if (!token || !username) {
        return null;
    }

    if (isTokenExpired(token)) {
        clearSession();
        return null;
    }

    return {token, username};
}

/* ヘッダーの表示（未ログイン：ログインボタン／ログイン中：ユーザー名とログアウト） */

function renderAuthArea() {
    const session = getSession();

    if (!session) {
        const loginButton = element("button", "auth-button", "ログイン");

        loginButton.type = "button";
        loginButton.addEventListener("click", () => openAuthModal("login"));

        authArea.replaceChildren(loginButton);
        return;
    }

    const avatar = element(
        "span",
        "profile-avatar",
        session.username.charAt(0).toUpperCase()
    );
    const name = element("span", "auth-user", session.username);
    const logout = element("button", "auth-logout", "ログアウト");

    logout.type = "button";
    logout.addEventListener("click", openLogoutModal);

    authArea.replaceChildren(avatar, name, logout);
}

/* ログアウトの確認 */

function openLogoutModal() {
    logoutModal.hidden = false;
    logoutCancel.focus();
}

function closeLogoutModal() {
    logoutModal.hidden = true;
}

function handleLogout() {
    clearSession();
    renderAuthArea();
    closeLogoutModal();
}

/* ログインのモーダル */

function setAuthMode(mode) {
    authMode = mode;

    const isRegister = mode === "register";

    authTitle.textContent = isRegister ? "新規登録" : "ログイン";
    authSubmit.textContent = isRegister ? "登録してはじめる" : "ログイン";
    authPassword.autocomplete = isRegister ? "new-password" : "current-password";
    authPasswordHint.hidden = !isRegister;

    authTabs.forEach((tab) => {
        tab.setAttribute("aria-selected", String(tab.dataset.mode === mode));
    });
}

function showAuthError(message) {
    authError.textContent = message;
    authError.hidden = !message;
}

/* パスワードの表示・非表示は、開くたびに「隠す」状態に戻す */

function setPasswordVisible(visible) {
    authPassword.type = visible ? "text" : "password";
    passwordToggle.setAttribute("aria-label", visible ? "パスワードを隠す" : "パスワードを表示");
    passwordToggle.setAttribute("aria-pressed", String(visible));
}

function openAuthModal(mode) {
    setAuthMode(mode);
    authForm.reset();
    setPasswordVisible(false);
    showAuthError("");
    authModal.hidden = false;
    authUsername.focus();
}

function closeAuthModal() {
    authModal.hidden = true;
    setPasswordVisible(false);
}

passwordToggle.addEventListener("click", () => {
    setPasswordVisible(authPassword.type === "password");
    authPassword.focus();
});

/* 送信前の入力チェック（サーバー側と同じ条件） */

function validateAuthInput(username, password) {
    if (!USERNAME_PATTERN.test(username)) {
        return "ユーザー名は3〜20文字の英数字と _ で入力してください";
    }

    if (!password) {
        return "パスワードを入力してください";
    }

    if (authMode === "register" && password.length < MIN_PASSWORD_LENGTH) {
        return "パスワードは8文字以上で入力してください";
    }

    return "";
}

authTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
        setAuthMode(tab.dataset.mode);
        showAuthError("");
    });
});

authClose.addEventListener("click", closeAuthModal);

authModal.addEventListener("click", (event) => {
    if (event.target === authModal) {
        closeAuthModal();
    }
});

logoutCancel.addEventListener("click", closeLogoutModal);
logoutConfirm.addEventListener("click", handleLogout);

logoutModal.addEventListener("click", (event) => {
    if (event.target === logoutModal) {
        closeLogoutModal();
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") {
        return;
    }

    if (!logoutModal.hidden) {
        closeLogoutModal();
    } else if (!authModal.hidden) {
        closeAuthModal();
    }
});

authForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (authBusy) {
        return;
    }

    const username = authUsername.value.trim();
    const password = authPassword.value;
    const message = validateAuthInput(username, password);

    if (message) {
        showAuthError(message);
        return;
    }

    authBusy = true;
    authSubmit.disabled = true;
    authSubmit.textContent = "送信しています…";
    showAuthError("");

    try {
        const path = authMode === "register" ? "/api/auth/register" : "/api/auth/login";
        const result = await requestJson(path, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({username, password}),
        });

        saveSession(result.token, result.username);
        closeAuthModal();
        renderAuthArea();
    } catch (error) {
        showAuthError(error.message);
    } finally {
        authBusy = false;
        authSubmit.disabled = false;
        setAuthMode(authMode);
    }
});

/* 初期化 */

renderAuthArea();
loadTeams();
