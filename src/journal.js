import { printAttrs } from './print'
import { titleLink, inlineRail } from './growing'
import { byId, photoInfo, url } from "./data";
import { btn, esc, icon, link, read, save } from "./ui";
import { stories } from "./stories";

const lemonSeries = { lemon: "3.jpg", baskets: "4.jpg", orchard: "8.png" };
const number = (id) => String(id).padStart(2, "0");
export const issues = stories.map((story) => ({
  ...story,
  photos: story.shots.map((key, i) => {
    const description = story.captions[i];
    if (lemonSeries[key]) {
      const original = "Limone di Siracusa IGP " + lemonSeries[key];
      return {
        src: "journal/" + key + ".webp",
        description,
        original,
        author: "Laila Pozzo",
        license: "CC BY 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
        source:
          "https://commons.wikimedia.org/wiki/File:" +
          original.replaceAll(" ", "_"),
      };
    }
    const [, original, author, license, licenseUrl, source] = photoInfo[key];
    return {
      src: (i === 0 ? "journal/" : "photos/") + key + ".webp",
      description,
      original,
      author,
      license,
      licenseUrl,
      source,
    };
  }),
}));

// Pick once per document. Re-rendering search, closing a dialog or returning
// from a feature must not interrupt the reader. #journal is the original issue.
let issue = issues[0];
export function selectIssue(id) {
  issue = issues.find((s) => s.id === +id) || issues[0];
}
export function nextIssue(onLoad = false) {
  const recent = read("recentIssues", []);
  let avoid = Array.isArray(recent)
    ? recent.filter((id) => issues.some((s) => s.id === id))
    : [];
  // A fresh reader starts with lemon. From then on draw without
  // replacement, including when "换一期" follows a shared cover link.
  const previous = onLoad ? avoid.at(-1) : issue.id;
  if (!onLoad && !avoid.includes(previous)) avoid.push(previous);
  let remaining = issues.filter((s) => !avoid.includes(s.id));
  if (!remaining.length) {
    avoid = [previous];
    remaining = issues.filter((s) => s.id !== previous);
  }
  issue = onLoad && !avoid.length
    ? issues[0]
    : remaining[Math.floor(Math.random() * remaining.length)];
  save("recentIssues", [...avoid, issue.id]);
}
export const issueTitle = () => issue.title;
export const issueRoute = () =>
  issue.id === 37 ? "journal" : "journal/" + issue.id;
const photo = (i, cls) => {
  const shot = issue.photos[i];
  return btn(
    "print:" + i,
    `<img ${printAttrs(shot.src.startsWith("journal/")?shot.src:"p"+issue.shots[i])} src="${url(shot.src)}" alt="${esc(shot.description)}" ${i === 0 ? 'fetchpriority="high"' : ""}>`,
    cls + " pressPhoto",
    "放大查看" + shot.description,
  );
};
const credit = (p) =>
  link(p.source, p.original) +
  " · " +
  esc(p.author) +
  " · " +
  link(p.licenseUrl, p.license);
export const journalCredits = () =>
  `<h3>食材特写 · 摄影</h3><p>图片转为 WebP，预览按版面裁切。柔光模式会微调部分照片的明暗与饱和度。点开图片可查看原色全图和署名。</p>${issues.map((s) => `<details><summary>${s.title} · Nº ${number(s.id)}</summary>${s.photos.map((p) => `<p class="credit">${credit(p)}</p>`).join("")}</details>`).join("")}`;
export const movePrint = (i, d) =>
  (i + d + issue.photos.length) % issue.photos.length;
export function printZoom(i) {
  const p = issue.photos[i];
  return (
    btn("unzoom", icon("X"), "circle close", "关闭大图") +
    `<div class="zoomview">
      ${btn("print:" + movePrint(i, -1), icon("ChevronLeft"), "circle", "上一张")}
      <img src="${url(p.src)}" alt="${esc(p.description)}">
      ${btn("print:" + movePrint(i, 1), icon("ChevronRight"), "circle", "下一张")}
    </div><strong>${number(i + 1)}　${esc(p.description)}</strong><div class="credit">${credit(p)} · 转为 WebP</div>`
  );
}
export const wordmark =
  '<span class="wordmark" lang="en">Flavor<wbr>Flora</span>';
export function cover() {
  const [front, second] = issue.photos;
  return `<section class="hero wrap" aria-label="食趣园 · 食材特写" data-issue="${issue.id}">
    <div class="folioMast"><div class="masthead">${wordmark}</div>${titleLink()}</div>
    <div class="coverSpread">
      <figure class="openingPhoto">
        ${photo(0, "coverPhoto")}
        <figcaption><span><span class="photoNumber">01</span>摄影　<a href="${esc(front.source)}" target="_blank" rel="noopener noreferrer">${esc(front.author)}</a></span><span lang="${issue.id === 37 ? "it" : "la"}">${issue.place}</span></figcaption>
      </figure>
      <div class="coverCopy">
        <div>
          <p class="featureLabel">食材特写 <span lang="en">Nº ${number(issue.id)}</span></p>
          <h1>${issue.title}</h1>
          <p class="deck">${issue.lead.join("<br>")}</p>
          <div class="coverLinks">
            ${btn("go:journal", "读这篇 " + icon("MoveRight", 26), "readFeature", "读这篇 · " + issue.title)}
            ${btn("changeIssue", "换一篇", "swapCover", "随机换一篇食材特写")}
          </div>
        </div>
        <figure class="basketPhoto">
          ${photo(1, "pickers")}
          <figcaption><span>02</span> ${second.description}</figcaption>
        </figure>
      </div>
    </div>
    ${inlineRail(issue.id)}
  </section>`;
}
function illustration(i) {
  const p = issue.photos[i];
  return `<figure>${photo(i, "storyPhoto")}<figcaption><span>${number(i + 1)}</span> ${p.description}　摄影 ${esc(p.author)}</figcaption></figure>`;
}
export function feature() {
  const { id, lead, title, pages } = issue;
  return `<article class="wrap feature">
    <div class="runningTitle">
      ${btn("go:home", icon("ArrowLeft", 18) + " 返回封面", "textbutton")}
      <span>食材特写　Nº ${number(id)}</span>
    </div>
    <div class="featureHead">
      <h1>${title}</h1>
      <p>${lead.join("<br>")}</p>
    </div>
    ${pages
      .map(
        (
          [head, ...paragraphs],
          i,
        ) => `<section class="featureRow${i ? " reverse" : ""}">
      <div><h2>${head}</h2>${paragraphs.map((t) => `<p>${t}</p>`).join("")}
      ${
        i
          ? `<div class="actions">${btn("item:" + id, "看" + byId(id).name + "图鉴 " + icon("MoveRight", 23), "readFeature")}
      ${btn("compare:" + id, "对比风味", "textbutton")}</div>`
          : ""
      }</div>
      ${illustration(i + 2)}
    </section>`,
      )
      .join("")}
    <nav class="allStories" aria-label="更多食材特写"><h2>食材特写</h2>${issues
      .filter((s) => s !== issue)
      .map((s) =>
        btn(
          "issue:" + s.id,
          `<small>${number(s.id)}</small> ${s.title}`,
          "textbutton",
        ),
      )
      .join("")}</nav>
    <div class="featureEnd">
      ${btn("about", "摄影与资料来源", "textbutton")}
      ${btn("browse", "翻阅全部食材 " + icon("MoveRight", 24), "textbutton")}
    </div>
  </article>`;
}
