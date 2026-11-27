const boardPattern = /^(?:endless_stage\{stage\}|campaign_stage\{stage\}_d\{difficulty\})_s[1-9]\d{0,8}$/;
function parseOriginalRankingSeason(raw) {
  if (!raw || typeof raw !== "object") throw Error("invalid original season");
  const v = raw, id = Number(v.id);
  if (!Number.isSafeInteger(id) || id < 1 || typeof v.boards !== "string" || !/^endless_stage\{stage\}_s[1-9]\d{0,8}$/.test(v.boards)) throw Error("invalid original season");
  const campaign = typeof v.campaignBoards === "string" && /^campaign_stage\{stage\}_d\{difficulty\}_s[1-9]\d{0,8}$/.test(v.campaignBoards) ? v.campaignBoards : "campaign_stage{stage}_d{difficulty}_s" + id;
  const out = { id, boards: v.boards, campaignBoards: campaign };
  if (Number.isSafeInteger(v.previousId) && Number(v.previousId) > 0 && typeof v.previousBoards === "string" && /^endless_stage\{stage\}_s[1-9]\d{0,8}$/.test(v.previousBoards)) {
    out.previousId = Number(v.previousId);
    out.previousBoards = v.previousBoards;
    out.previousCampaignBoards = typeof v.previousCampaignBoards === "string" && boardPattern.test(v.previousCampaignBoards) ? v.previousCampaignBoards : "campaign_stage{stage}_d{difficulty}_s" + out.previousId;
  }
  for (const k of ["started", "ends", "now"]) if (typeof v[k] === "number" && Number.isFinite(v[k])) out[k] = v[k];
  return out;
}
function originalPublicBoardName(season, scope, previous = false) {
  if (!Number.isInteger(scope.stage) || scope.stage < 1 || scope.stage > 6 || scope.difficulty !== void 0 && (!Number.isInteger(scope.difficulty) || scope.difficulty < 1 || scope.difficulty > 3)) return;
  const pattern = scope.difficulty === void 0 ? previous ? season.previousBoards : season.boards : previous ? season.previousCampaignBoards : season.campaignBoards;
  return pattern?.replace("{stage}", String(scope.stage)).replace("{difficulty}", String(scope.difficulty ?? 1));
}
function parseOriginalRankingBoard(text) {
  const match = /^ok\t(\d+)\t([^\t\n]*)\t([^\t\n]*)\n([\s\S]*)$/.exec(text);
  if (!match) throw Error("invalid original board");
  const rows = [];
  for (const line of match[4].split("\n")) {
    if (!line) continue;
    const r = /^(\d+)\t([^\t\n]+)\t(-?\d+)\t([^\n]*)$/.exec(line);
    if (r) rows.push({ rank: Number(r[1]), id: r[2], score: Number(r[3]), ...r[4] ? { name: r[4] } : {} });
  }
  const place = Number(match[2]);
  return { status: "ready", rows, total: Number(match[1]), ...Number.isFinite(place) && place > 0 ? { myRank: place } : {}, .../^[A-Z]{2}$/.test(match[3]) ? { country: match[3] } : {} };
}
class OriginalPublicLeaderboard {
  constructor(host) {
    this.host = host;
  }
  season;
  seasonAt = -Infinity;
  seasonPending;
  disposed = false;
  controllers = /* @__PURE__ */ new Set();
  boards = /* @__PURE__ */ new Map();
  async get(path) {
    const abort = new AbortController();
    this.controllers.add(abort);
    const timer = setTimeout(() => abort.abort(), 1e4);
    try {
      const r = await (this.host.fetch ?? fetch)("/__original-ranking/" + path, { method: "GET", credentials: "omit", signal: abort.signal });
      if (!r.ok) throw Error("public original board HTTP " + r.status);
      return { text: await r.text(), age: Math.max(0, Number(r.headers.get("Age")) || 0) };
    } finally {
      clearTimeout(timer);
      this.controllers.delete(abort);
    }
  }
  secondsLeft() {
    const s = this.season;
    return s?.ends !== void 0 && s.now !== void 0 ? Math.floor((s.ends - s.now) / 1e3 - (this.host.now() - this.seasonAt)) : void 0;
  }
  async refreshSeason() {
    if (this.disposed || this.season && this.host.now() - this.seasonAt < 3600) return;
    if (this.seasonPending) return this.seasonPending;
    this.seasonPending = (async () => {
      try {
        const response = await this.get("season"), season = parseOriginalRankingSeason(JSON.parse(response.text));
        if (this.disposed) return;
        this.season = season;
        this.seasonAt = this.host.now() - response.age;
      } finally {
        this.seasonPending = void 0;
        if (!this.disposed) this.host.changed?.();
      }
    })();
    return this.seasonPending;
  }
  view(scope, view) {
    if (!["global", "previous"].includes(view)) return { status: "error", rows: [] };
    const key = scope.stage + ":" + (scope.difficulty ?? "endless") + ":" + view, old = this.boards.get(key);
    if (old && (old.value.status === "loading" || old.value.loading || this.host.now() - old.at < 60)) return old.value;
    const row = { value: old?.value.status === "ready" ? { ...old.value, loading: true } : { status: "loading", rows: [] }, at: this.host.now() };
    this.boards.set(key, row);
    void (async () => {
      let age = 0;
      try {
        await this.refreshSeason();
        if (this.disposed) return;
        const name = this.season && originalPublicBoardName(this.season, scope, view === "previous");
        if (name) {
          const response = await this.get("board?board=" + encodeURIComponent(name) + "&view=global");
          age = response.age;
          row.value = parseOriginalRankingBoard(response.text);
        } else row.value = { status: "missing", rows: [] };
      } catch {
        row.value = old?.value.status === "ready" ? { ...old.value, loading: false } : { status: "error", rows: [] };
      } finally {
        row.at = this.host.now() - age;
        if (!this.disposed) this.host.changed?.();
      }
    })();
    return row.value;
  }
  destroy() {
    this.disposed = true;
    for (const abort of this.controllers) abort.abort();
    this.controllers.clear();
    this.boards.clear();
  }
}
export {
  OriginalPublicLeaderboard,
  originalPublicBoardName,
  parseOriginalRankingBoard,
  parseOriginalRankingSeason
};
