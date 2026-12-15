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

async function requestJson(url, options) {
    const response = await fetch(url, options);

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

/* URLによる画面切り替え */

function renderRoute() {
    const match = window.location.hash.match(/^#team\/(\d+)$/);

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

/* 初期化 */

loadTeams();
