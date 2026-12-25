const { execFileSync } = require("node:child_process");

module.exports = function siteUpdated() {
  // В GitHub Actions берём время пуша, локально — последнего коммита.
  const timestamp = process.env.SITE_PUSHED_AT ||
    execFileSync("git", ["log", "-1", "--format=%ct"], { encoding: "utf8" }).trim();
  const date = new Date(/^\d+$/.test(timestamp) ? Number(timestamp) * 1000 : timestamp);
  const timeZone = "Europe/Moscow";
  const iso = date.toLocaleDateString("sv-SE", { timeZone });
  const day = date.toLocaleDateString("ru-RU", { timeZone, day: "numeric", month: "long" });

  return { iso, label: `${day}, ${iso.slice(2, 4)} года` };
};
