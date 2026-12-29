/** The GitHub star count in the header, the same on every page. Kept until the tab closes, so it doesn't flicker between pages. */
const KEY = "typefling-stars", STAR = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 1.900l1.850 3.900 4.250.550-3.100 2.950.780 4.200L8 11.450 4.220 13.500 5 9.300 1.900 6.350l4.250-.550z" stroke="currentColor" stroke-width="1.400" stroke-linejoin="round"/></svg>';
const short = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(n));
function show(n) {
  document.getElementById("github-stars").innerHTML = `${STAR}${short(n)}`;
  document.getElementById("github-link").setAttribute("aria-label", `View Typefling on GitHub (${n} ${n === 1 ? "star" : "stars"})`);
}
export async function showStars() {
  let kept = null;
  try { kept = JSON.parse(sessionStorage.getItem(KEY)); } catch {}
  if (Number.isFinite(kept?.n)) { show(kept.n); if (Date.now() - kept.at < 600000) return; }
  try {
    const res = await fetch("https://api.github.com/repos/ashishgowdamj/Typefling", { headers: { Accept: "application/vnd.github+json" } });
    const n = (await res.json()).stargazers_count;
    if (!Number.isFinite(n)) return;
    show(n);
    sessionStorage.setItem(KEY, JSON.stringify({ n, at: Date.now() }));
  } catch {}
}
