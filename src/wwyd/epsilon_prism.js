const pctStr = (x) => `${(x * 100).toFixed(1)}%`;
const pad = (s, n) => s.toString().padStart(n, " ");

const formatAnalysisCompact = (data, hide = false) => {
  const lines = [];

  lines.push("       EV    SE          95% CI   Win %  Sims");

  for (let tileData of data.data) {
    const tile = tileData.tile;
    const ev = tileData.mean.toFixed(0);

    const std_num = Math.sqrt(tileData.var / tileData.num_sims);

    const std = std_num.toFixed(0);
    const lowerCI = (tileData.mean - 1.96 * std_num).toFixed(0);
    const upperCI = (tileData.mean + 1.96 * std_num).toFixed(0);

    const win = pctStr(tileData.win);

    lines.push(
      tile +
        "  " +
        pad(ev, 5) +
        "  " +
        pad(std, 4) +
        "  " +
        pad(`(${lowerCI},${upperCI})`, 14) +
        "  " +
        pad(win, 6) +
        "  " +
        pad(tileData.num_sims, 4),
    );
  }

  if (data.paired) {
    lines.push("");
    lines.push("2 Sample Paired T-Test");

    let flag = false;

    for (let test of data.paired) {
      if (flag) lines.push("");

      lines.push(`H_α: EV ${test.tiles[0]} ≠ ${test.tiles[1]}`);
      lines.push(`d=${test.mean_diff.toFixed(2)}, s=${test.stderr.toFixed(2)}`);
      lines.push(`p=${test.p.toFixed(4)}`);

      flag = true;
    }
  }

  const blocks = [];
  let cur = (hide ? "||" : "") + "```text\n";
  for (const ln of lines) {
    if (cur.length + ln.length + 4 > 1024) {
      cur += "```";
      blocks.push(cur);
      cur = "```text\n";
    }
    cur += ln + "\n";
  }
  cur += "```" + (hide ? "||" : "");
  blocks.push(cur);
  return blocks.join("\n");
};

module.exports = {
  formatAnalysisCompact,
};
