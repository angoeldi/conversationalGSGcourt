let nextIndex = 1;
const normal = (text) =>
  (text || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export function provincePicker(provinces, select) {
  const input = document.createElement("input");
  const wrapper = document.createElement("div");
  wrapper.className = "atlas-finder";
  const results = document.createElement("ul");
  results.className = "atlas-results";
  results.id = "atlas-index-" + nextIndex++;
  results.setAttribute("role", "listbox");
  results.setAttribute("aria-label", "Matching provinces");
  input.setAttribute("type", "search");
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-label", "Find a province");
  input.setAttribute("aria-controls", results.id);
  input.setAttribute("aria-expanded", "false");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("autocomplete", "off");
  input.placeholder = "Find a province or town";
  results.hidden = true;
  wrapper.append(input, results);
  const entries = provinces.map((place) => ({
    place,
    name: normal(place.name),
    city: normal(place.city),
    context: normal(
      [place.id, place.region, place.polity, ...(place.aliases || [])].join(
        " ",
      ),
    ),
  }));
  let matches = [],
    active = -1;
  function close() {
    results.hidden = true;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
    active = -1;
  }
  function activate(index) {
    active = index;
    for (const [i, option] of Array.from(results.children).entries()) {
      option.setAttribute("aria-selected", String(i === index));
    }
    if (active >= 0) {
      const option = results.children[active];
      input.setAttribute("aria-activedescendant", option.id);
      if (option.offsetTop < results.scrollTop)
        results.scrollTop = option.offsetTop;
      else if (
        option.offsetTop + option.offsetHeight >
        results.scrollTop + results.clientHeight
      )
        results.scrollTop =
          option.offsetTop + option.offsetHeight - results.clientHeight;
    } else input.removeAttribute("aria-activedescendant");
  }
  function choose(i) {
    if (!matches[i]) return;
    input.value = "";
    close();
    select(matches[i].id);
  }
  function show() {
    const query = normal(input.value.trim());
    const sorted = entries
      .map(({ place, name, city, context }) => {
        let score = Infinity;
        if (!query) score = place.kind === "campaign" ? 0 : 1;
        else if (name === query || city === query) score = 0;
        else if (name.startsWith(query) || city.startsWith(query)) score = 1;
        else if (name.includes(query) || city.includes(query)) score = 2;
        else if (context.includes(query)) score = 3;
        return { place, score };
      })
      .filter((entry) => Number.isFinite(entry.score))
      .sort(
        (a, b) => a.score - b.score || a.place.name.localeCompare(b.place.name),
      );
    matches = sorted.map((entry) => entry.place);
    const list = document.createDocumentFragment();
    for (const [i, p] of matches.entries()) {
      const option = document.createElement("li");
      option.setAttribute("role", "option");
      option.id = results.id + "-" + i;
      option.dataset.index = String(i);
      option.textContent = p.name;
      const detail = document.createElement("small");
      detail.textContent = [p.city !== p.name && p.city, p.region]
        .filter(Boolean)
        .join(" · ");
      option.append(detail);
      list.append(option);
    }
    if (!matches.length) {
      const empty = document.createElement("li");
      empty.className = "atlas-search-empty";
      empty.textContent = "No matching province";
      list.append(empty);
    }
    results.replaceChildren(list);
    results.scrollTop = 0;
    results.hidden = false;
    input.setAttribute("aria-expanded", "true");
    activate(query && matches.length ? 0 : -1);
  }
  input.addEventListener("focus", show);
  input.addEventListener("click", () => {
    if (results.hidden) show();
  });
  input.addEventListener("input", show);
  input.addEventListener("blur", close);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      close();
      return;
    }
    if (event.key === "Tab") {
      close();
      return;
    }
    if (event.key === "Enter" && !results.hidden && matches.length) {
      event.preventDefault();
      choose(Math.max(0, active));
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    if (results.hidden) show();
    if (matches.length)
      activate(
        Math.max(
          0,
          Math.min(
            matches.length - 1,
            active + (event.key === "ArrowDown" ? 1 : -1),
          ),
        ),
      );
  });
  results.addEventListener("mousedown", (event) => event.preventDefault());
  results.addEventListener("click", (event) => {
    const option = event.target.closest("[data-index]");
    if (option) choose(Number(option.dataset.index));
  });
  return wrapper;
}
