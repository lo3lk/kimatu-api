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

let teams = [];
let selectedTeam = null;
let playerRequestId = 0;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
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
      // Use the HTTP status when the server did not return JSON.
    }
    throw new Error(message || `リクエストに失敗しました（${response.status}）`);
  }
  return response.json();
}

function logoNode(team, className = "team-logo") {
  const compactLogo = [40, 47].includes(Number(team.id)) ? " compact-logo" : "";
  const wrapper = element("span", `${className}${compactLogo}`);
  const image = document.createElement("img");
  image.src = team.logo || "";
  image.alt = "";
  image.loading = "lazy";
  image.addEventListener("error", () => {
    image.remove();
    wrapper.append(element("span", "team-logo-fallback", (team.code || team.name || "FC").slice(0, 3)));
  }, { once: true });
  wrapper.append(image);
  return wrapper;
}

function renderTeams() {
  teamCount.textContent = String(teams.length);
  if (!teams.length) {
    teamList.replaceChildren(element("div", "state-panel", `${TEAM_LIST_SEASON}/${String(TEAM_LIST_SEASON + 1).slice(-2)}シーズンのチームデータがありません。`));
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
    main.append(element("span", "team-stadium", team.venueName || "スタジアム情報なし"));
    const action = element("span", "view-squad");
    action.append(document.createTextNode("選手一覧を見る"));
    action.append(element("span", "", "→"));
    card.append(main, action);
    card.addEventListener("click", () => { window.location.hash = `team/${team.id}`; });
    return card;
  });
  teamList.replaceChildren(...cards);
}

function setPlayerMessage(title, message, isError = false) {
  const panel = element("div", `empty-panel${isError ? " error" : ""}`);
  panel.append(element("strong", "", title));
  panel.append(element("span", "", message));
  playerList.replaceChildren(panel);
}

function renderTeamHero(team) {
  const copy = element("div", "team-hero-copy");
  copy.append(element("span", "team-hero-code", `${team.code || "CLUB"} · CURRENT SQUAD 2026 / 27`));
  copy.append(element("h2", "team-hero-name", team.name));
  copy.append(element("span", "team-hero-stadium", team.venueName || "ホームスタジアム情報なし"));
  teamHero.replaceChildren(logoNode(team), copy);
}

function renderPlayers(players) {
  playerCount.textContent = `${players.length} players`;
  if (!players.length) {
    syncButton.hidden = false;
    setPlayerMessage("選手データがまだありません", "「選手名鑑を同期」を押すと、最新スカッドと2024シーズンのプロフィールを保存します。");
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
        photo.append(element("span", "", player.name?.charAt(0) || "?"));
      }, { once: true });
      photo.append(image);
    } else {
      photo.textContent = player.name?.charAt(0) || "?";
    }

    const main = element("div", "player-main");
    main.append(element("div", "player-name", player.name || "名前未設定"));
    const metadata = element("div", "player-meta");
    if (player.position) metadata.append(element("span", "player-position", player.position));
    if (player.number != null) metadata.append(element("span", "player-number", `#${player.number}`));
    main.append(metadata);

    const profile = element("div", "player-profile");
    appendProfileValue(profile, "年齢", player.age == null ? null : `${player.age}歳`);
    appendProfileValue(profile, "身長", player.height);
    appendProfileValue(profile, "体重", player.weight);
    const nationality = element("span", "player-nationality", `国籍　${player.nationality || "未登録"}`);
    card.append(photo, main, profile, nationality);
    return card;
  });
  playerList.replaceChildren(...cards);
}

function appendProfileValue(parent, label, value) {
  const item = element("span");
  item.append(document.createTextNode(`${label} `));
  item.append(element("strong", "", value || "未登録"));
  parent.append(item);
}

async function openTeam(team) {
  selectedTeam = team;
  const requestId = ++playerRequestId;
  listCaption.hidden = true;
  teamList.hidden = true;
  teamDetail.hidden = false;
  pageTitle.innerHTML = "クラブのプロフィール<span>.</span>";
  renderTeamHero(team);
  playerCount.textContent = "読み込み中…";
  syncButton.hidden = true;
  syncButton.disabled = false;
  setPlayerMessage("選手一覧を読み込んでいます", "保存済みのプロフィールを表示しています…");
  try {
    const players = await requestJson(`/api/players?team=${encodeURIComponent(team.id)}&season=${SQUAD_SEASON}`);
    if (requestId === playerRequestId) renderPlayers(players);
  } catch (error) {
    if (requestId !== playerRequestId) return;
    playerCount.textContent = "";
    syncButton.hidden = false;
    setPlayerMessage("選手を読み込めませんでした", error.message, true);
  }
}

function showTeamList() {
  selectedTeam = null;
  playerRequestId++;
  teamList.hidden = false;
  teamDetail.hidden = true;
  listCaption.hidden = false;
  syncButton.hidden = true;
  pageTitle.innerHTML = "チームを見つけよう<span>.</span>";
}

function renderRoute() {
  const match = window.location.hash.match(/^#team\/(\d+)$/);
  if (!match) {
    showTeamList();
    return;
  }
  const team = teams.find((item) => String(item.id) === match[1]);
  if (!team) {
    showTeamList();
    return;
  }
  openTeam(team);
}

async function loadTeams() {
  try {
    teams = await requestJson(`/api/teams?league=${LEAGUE_ID}&season=${TEAM_LIST_SEASON}`);
    renderTeams();
    renderRoute();
  } catch (error) {
    teamCount.textContent = "--";
    teamList.replaceChildren(element("div", "state-panel error", `${error.message}。Spring Bootアプリが起動しているか確認してください。`));
  }
}

syncButton.addEventListener("click", async () => {
  if (!selectedTeam || syncButton.disabled) return;
  const team = selectedTeam;
  const requestId = playerRequestId;
  syncButton.disabled = true;
  syncButton.textContent = "同期しています…";
  setPlayerMessage("プロフィールを取得しています", "同期が終わるまでこの画面を開いたままにしてください。");
  try {
    const players = await requestJson(
      `/api/players/sync?team=${encodeURIComponent(team.id)}&season=${SQUAD_SEASON}&profileSeason=${PROFILE_SEASON}`,
      { method: "POST" },
    );
    if (selectedTeam?.id === team.id && requestId === playerRequestId) renderPlayers(players);
  } catch (error) {
    if (requestId === playerRequestId) setPlayerMessage("選手名鑑を同期できませんでした", error.message, true);
  } finally {
    if (requestId === playerRequestId) {
      syncButton.disabled = false;
      syncButton.textContent = "選手名鑑を再同期";
    }
  }
});

window.addEventListener("hashchange", renderRoute);
loadTeams();
