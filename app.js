(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const club = window.READING_CLUB;
  if (!club || !Array.isArray(club.archive)) {
    $("load-error").hidden = false;
    return;
  }
  const make = (tag, className, value) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (value != null) el.textContent = value;
    return el;
  };
  const parseDate = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return null;
    const date = new Date(`${value}T12:00:00`);
    if (Number.isNaN(date.getTime())) return null;
    const parts = [date.getFullYear(), date.getMonth() + 1, date.getDate()];
    return parts.join("-") === value.split("-").map(Number).join("-") ? date : null;
  };
  const dateLabel = (value) => {
    const date = parseDate(value);
    return date ? new Intl.DateTimeFormat("en-GB", { year: "numeric", month: "long", day: "numeric" }).format(date) : "Date to be announced";
  };
  // Allow relative paths and HTTP(S) links; reject accidental script URLs.
  const safeUrl = (value) => {
    if (typeof value !== "string" || !value.trim()) return null;
    const path = value.trim();
    if (/^[a-z][a-z\d+.-]*:/i.test(path) && !/^https?:/i.test(path)) return null;
    try {
      const url = new URL(path, document.baseURI);
      if (["http:", "https:"].includes(url.protocol)) return url;
      if (location.protocol === "file:" && url.protocol === "file:") return url;
    } catch { /* Invalid links are not shown. */ }
    return null;
  };
  const addLinks = (container, session) => {
    container.replaceChildren();
    const choices = [["readingUrl", session.readingLabel || "Reading material", false], ["slides", session.slidesLabel || "Download slides", session.slidesDownload !== false], ["pdf", "View PDF ↗", false]];
    for (const [key, label, download] of choices) {
      const url = safeUrl(session[key]);
      if (!url) continue;
      const a = make("a", "button", label);
      a.href = url.href;
      if (download && url.origin === location.origin) a.setAttribute("download", "");
      else { a.target = "_blank"; a.rel = "noopener noreferrer"; }
      container.append(a);
    }
    if (!container.childElementCount) container.append(make("span", "muted", "Materials coming soon"));
  };
  document.title = club.name || "Reading Club";
  document.querySelectorAll("[data-club-name]").forEach((el) => { el.textContent = club.name || "Reading Club"; });
  $("club-description").textContent = club.description || "Read and discuss together every two weeks.";
  $("demo-note").hidden = !club.demo;
  const {paused, next: nextSession, isFinal} = window.getReadingClubState(club);
  document.body.classList.toggle("club-paused", paused);
  if (nextSession && !paused) {
    const cadence = $("club-cadence");
    if (cadence) cadence.textContent = "Every other Thursday";
    const next = nextSession;
    if (isFinal) {
      $("next-heading").textContent = "Final session before a pause";
      const finalEyebrow = $("next").querySelector(".eyebrow");
      if (finalEyebrow) finalEyebrow.textContent = "FINAL SESSION";
      $("join-heading").textContent = "Join the final session";
      if (cadence) cadence.textContent = "Final session";
      const navLink = document.querySelector('nav a[href="#next"]');
      if (navLink) navLink.textContent = "Final session";
      const introLink = document.querySelector(".intro .text-link");
      if (introLink) introLink.textContent = "See our final session ↗";
    }

    document.querySelectorAll("[data-next-time]").forEach((el) => { el.textContent = next.time || dateLabel(next.date); });
    const date = parseDate(next.date);
    $("next-date").textContent = dateLabel(next.date);
    $("next-weekday").textContent = date ? new Intl.DateTimeFormat("en-GB", { weekday: "long" }).format(date) : "";
    $("next-title").textContent = next.title || "Topic to be announced";
    $("next-summary").textContent = next.summary || "Our reading plan is coming soon.";
    for (const [label, value] of [["Presenter", next.speaker], ["Time", next.time], ["Location", next.location]]) {
      if (value) {
        const group = make("div");
        group.append(make("dt", "", label), make("dd", "", value));
        $("next-meta").append(group);
      }
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    $("schedule-note").hidden = !date || date >= today;
    addLinks($("next-links"), next);
    const references = $("next-references");
    const list = make("ul");
    for (const reference of next.references || []) {
      const url = safeUrl(reference.url);
      if (!url) continue;
      const link = make("a", "", reference.title || "Related reading");
      link.href = url.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      const item = make("li");
      item.append(link);
      list.append(item);
    }
    if (list.childElementCount) {
      references.append(make("h4", "", "Further reading"), list);
      references.hidden = false;
    }
  } else if (paused) {
    $("next-title").textContent = club.status.title || "Reading Club on Pause";
    $("next-summary").textContent = club.status.message || "Sessions are temporarily paused. A return date will be announced.";
    $("next-heading").textContent = "Club update";
    $("next-date").textContent = "Return date to be announced";
    $("next-weekday").hidden = true;
    $("next-meta").hidden = true;
    $("schedule-note").hidden = true;
    $("next-references").hidden = true;
    document.querySelectorAll("[data-next-time]").forEach(el => { el.textContent = "Return date to be announced"; });
    const eyebrow = $("next").querySelector(".eyebrow");
    if (eyebrow) eyebrow.textContent = "CLUB UPDATE";
    const cadence = $("club-cadence");
    if (cadence) cadence.textContent = "Sessions temporarily paused";
    const introLink = document.querySelector(".intro .text-link");
    if (introLink) introLink.textContent = "Read the club update ↗";
    const navLink = document.querySelector('nav a[href="#next"]');
    if (navLink) navLink.textContent = "Club update";
    $("join-heading").textContent = "Stay in touch";
    const joinEyebrow = $("join").querySelector(".eyebrow");
    if (joinEyebrow) joinEyebrow.textContent = "THANK YOU FOR READING WITH US";
    $("next-links").replaceChildren();
    const lastSlides = safeUrl(club.status.lastSlides);
    if (lastSlides) {
      const link = make("a", "button", "View the final presentation ↗");
      link.href = lastSlides.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      $("next-links").append(link);
    }
    const archiveLink = make("a", "button", "Browse past sessions");
    archiveLink.href = "#archive";
    $("next-links").append(archiveLink);
    const description = document.querySelector(".reminder-description");
    if (description) description.textContent = "Email invitations are paused along with the reading club.";
    $("reminder-privacy").textContent = "Existing subscribers can unsubscribe using the link in any previous email. Email subscriptions are managed by Buttondown.";
  } else {
    $("next-title").textContent = "Next session coming soon";
  }
  const sessions = [...club.archive].sort((a, b) => (parseDate(b.date)?.getTime() || 0) - (parseDate(a.date)?.getTime() || 0));
  function renderArchive() {
    const query = $("search").value.trim().toLocaleLowerCase();
    const filtered = sessions.filter((s) => [s.title, s.speaker, s.summary, ...(s.tags || [])].join(" ").toLocaleLowerCase().includes(query));
    const fragment = document.createDocumentFragment();
    filtered.forEach((session) => {
      const article = make("article", "archive-card");
      if (session.discussionIssue) article.dataset.discussionIssue = String(session.discussionIssue);
      const date = make("p", "archive-date", dateLabel(session.date));
      const body = make("div", "archive-body");
      body.append(make("h3", "", session.title || "Untitled session"));
      body.append(make("p", "speaker", `Presenter · ${session.speaker || "To be announced"}`));
      if (session.summary) body.append(make("p", "summary", session.summary));
      const tags = make("div", "tags");
      (session.tags || []).forEach((tag) => tags.append(make("span", "tag", tag)));
      const actions = make("div", "actions");
      addLinks(actions, session);
      body.append(tags, actions);
      article.append(date, body);
      fragment.append(article);
    });
    $("archive-list").replaceChildren(fragment);
    $("archive-count").textContent = `${filtered.length} of ${sessions.length} ${club.demo ? "sample " : ""}${sessions.length === 1 ? "session" : "sessions"}`;
    $("empty-state").hidden = filtered.length > 0;
    $("empty-state").textContent = query ? "No matching sessions. Try a different keyword." : "Past sessions and their materials will appear here after our first discussion.";
  }
  $("search").addEventListener("input", renderArchive);
  renderArchive();
})();
