const LEAGUE_ID = 39;
const SEASON = 2024;

const teamList = document.querySelector("#team-list");
const teamCount = document.querySelector("#team-count");
const playerContent = document.querySelector("#player-content");
const playerHeading = document.querySelector("#players-heading");
const syncButton = document.querySelector("#sync-button");

let selectedTeam = null;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

async function requestJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) {
    let detail = "";
    try {
      const body = await response.json();
      detail = body.message || body.error || "";
    } catch (_) {
      // Keep the generic message when the server response is not JSON.
    }
    throw new Error(detail || `リクエストに失敗しました（${response.status}）`);
  }
  return response.json();
}

function logoNode(team, className = "team-logo") {
  const wrapper = element("span", className);
  const image = document.createElement("img");
  image.src = team.logo || "";
  image.alt = "";
  image.loading = "lazy";
  image.addEventListener("error", () => {
    wrapper.textContent = (team.code || team.name || "FC").slice(0, 3);
  }, { once: true });
  wrapper.append(image);
  return wrapper;
}

function showTeamError(message) {
  teamList.replaceChildren(element("div", "state-card error", message));
  teamCount.textContent = "取得できません";
}

function renderTeams(teams) {
  teamCount.textContent = `${teams.length} TEAMS`;
  if (!teams.length) {
    teamList.replaceChildren(element("div", "state-card", "チームデータがありません。先にチームを同期してください。"));
    return;
  }

  const cards = teams.map((team) => {
    const button = element("button", `team-card${selectedTeam?.id === team.id ? " selected" : ""}`);
    button.type = "button";
    button.setAttribute("aria-pressed", String(selectedTeam?.id === team.id));
    const meta = element("span", "team-meta");
    meta.append(element("span", "team-name", team.name));
    meta.append(element("span", "team-code", team.code || "CLUB"));
    button.append(logoNode(team), meta);
    button.addEventListener("click", () => selectTeam(team));
    return button;
  });
  teamList.replaceChildren(...cards);
}

function renderEmptyPlayers(message, title = "選手データがありません") {
  const panel = element("div", "empty-panel");
  panel.append(element("span", "empty-icon", "◎"));
  panel.append(element("strong", "", title));
  panel.append(element("span", "", message));
  playerContent.replaceChildren(panel);
}

function renderPlayers(team, players) {
  if (!players.length) {
    renderEmptyPlayers("「選手データを同期」からこのチームの選手を取得できます。");
    return;
  }

  const banner = element("div", "player-team-banner");
  banner.append(logoNode(team));
  const summary = element("div");
  summary.append(element("div", "player-team-title", team.name));
  summary.append(element("div", "player-team-subtitle", `${players.length} PLAYERS · API-FOOTBALL SQUAD`));
  banner.append(summary);

  const grid = element("div", "player-grid");
  players.forEach((player) => {
    const card = element("article", "player-card");
    const photo = element("span", "player-photo");
    if (player.photo) {
      const image = document.createElement("img");
      image.src = player.photo;
      image.alt = "";
      image.loading = "lazy";
      image.addEventListener("error", () => { photo.textContent = player.name?.charAt(0) || "?"; }, { once: true });
      photo.append(image);
    } else {
      photo.textContent = player.name?.charAt(0) || "?";
    }
    const info = element("div", "player-info");
    info.append(element("div", "player-name", player.name || "名前未設定"));
    info.append(element("span", "player-position", player.position || "ポジション未設定"));
    card.append(photo, info);
    if (player.number != null) card.append(element("span", "player-number", `#${player.number}`));
    grid.append(card);
  });
  playerContent.replaceChildren(banner, grid);
}

async function selectTeam(team) {
  selectedTeam = team;
  playerHeading.textContent = `${team.name} の選手`;
  syncButton.hidden = false;
  syncButton.disabled = false;
  renderTeams(teams);
  renderEmptyPlayers("選手一覧を読み込んでいます…", "読み込み中");
  try {
    const players = await requestJson(`/api/players?team=${encodeURIComponent(team.id)}`);
    if (selectedTeam?.id === team.id) renderPlayers(team, players);
  } catch (error) {
    renderEmptyPlayers(error.message, "選手を取得できませんでした");
  }
}

let teams = [];

async function loadTeams() {
  try {
    teams = await requestJson(`/api/teams?league=${LEAGUE_ID}&season=${SEASON}`);
    renderTeams(teams);
  } catch (error) {
    showTeamError(`${error.message}。Spring Bootアプリが起動しているか確認してください。`);
  }
}

syncButton.addEventListener("click", async () => {
  if (!selectedTeam || syncButton.disabled) return;
  syncButton.disabled = true;
  syncButton.textContent = "同期しています…";
  renderEmptyPlayers("APIから選手情報を取得しています…", "同期中");
  try {
    const players = await requestJson(`/api/players/sync?team=${encodeURIComponent(selectedTeam.id)}`, { method: "POST" });
    renderPlayers(selectedTeam, players);
  } catch (error) {
    renderEmptyPlayers(error.message, "選手を同期できませんでした");
  } finally {
    syncButton.disabled = false;
    syncButton.innerHTML = '<span aria-hidden="true">↻</span> 選手データを同期';
  }
});

loadTeams();
