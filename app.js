const elements = {
  collectionCount: document.querySelector("#collection-count"),
  status: document.querySelector("#status"),
  rowsSelect: document.querySelector("#rows-select"),
  columnsSelect: document.querySelector("#columns-select"),
  searchForm: document.querySelector("#search-form"),
  searchInput: document.querySelector("#search-input"),
  searchButton: document.querySelector("#search-button"),
  previousButton: document.querySelector("#previous-button"),
  nextButton: document.querySelector("#next-button"),
  pageJumpForm: document.querySelector("#page-jump-form"),
  pageJumpInput: document.querySelector("#page-jump-input"),
  pageJumpButton: document.querySelector("#page-jump-button"),
  pageCountHint: document.querySelector("#page-count-hint"),
  generationButtons: document.querySelectorAll("[data-generation]"),
  spreadLabel: document.querySelector("#spread-label"),
  spreadRange: document.querySelector("#spread-range"),
  leftPageLabel: document.querySelector("#left-page-label"),
  rightPageLabel: document.querySelector("#right-page-label"),
  leftPageRange: document.querySelector("#left-page-range"),
  rightPageRange: document.querySelector("#right-page-range"),
  binder: document.querySelector("#binder"),
  leftGrid: document.querySelector("#left-grid"),
  rightGrid: document.querySelector("#right-grid")
};

const generationStarts = [1, 152, 252, 387, 494, 650, 722, 810, 906];
// Alternate-form sprite IDs keyed by each entry's original checklist order.
const alternateSpriteIds = new Map([
  [20, 10091], [22, 10092], [29, 10100], [31, 10101], [33, 10102],
  [43, 10103], [45, 10104], [58, 10105], [60, 10106], [62, 10107],
  [63, 10161], [65, 10108], [71, 10229], [73, 10230], [89, 10109],
  [91, 10110], [93, 10111], [95, 10162], [97, 10163], [99, 10164],
  [101, 10165], [105, 10166], [111, 10112], [113, 10113], [125, 10231],
  [127, 10232], [130, 10114], [133, 10115], [139, 10167], [152, 10168],
  [159, 10250], [160, 10251], [161, 10252], [178, 10169], [180, 10170],
  [182, 10171], [194, 10233], [232, 10253], [238, 10172], [251, 10234],
  [256, 10235], [264, 10173], [306, 10174], [308, 10175], [396, 10013],
  [397, 10014], [398, 10015], [434, 10001], [435, 10002], [436, 10003],
  [466, 10004], [467, 10005], [537, 10008], [538, 10009], [539, 10010],
  [540, 10011], [541, 10012], [546, 10245], [548, 10246], [552, 10007],
  [558, 10006], [570, 10236], [617, 10237], [619, 10016], [620, 10247],
  [625, 10176], [627, 10017], [628, 10177], [629, 10178], [637, 10179],
  [646, 10238], [648, 10239], [702, 10180], [713, 10240], [727, 10019],
  [729, 10020], [733, 10021], [735, 10023], [736, 10022], [738, 10024],
  [740, 10018], [788, 10025], [792, 10026], [817, 10241], [819, 10242],
  [827, 10243], [834, 10181], [835, 10120], [838, 10086], [843, 10244],
  [861, 10123], [862, 10124], [863, 10125], [868, 10126], [869, 10152],
  [871, 10127], [900, 10136], [928, 10155], [929, 10156],
  [975, 10182], [981, 10184], [1008, 10185], [1010, 10186],
  [1012, 10187], [1024, 10188], [1026, 10189], [1030, 10191],
  [1042, 10272], [1044, 10248], [1048, 10249], [1060, 10254],
  [1069, 10257], [1113, 10256], [1134, 10255], [1152, 10263],
  [1171, 10273], [1172, 10274],
  [1173, 10275], [1181, 10276]
]);
let collection = [];
let spreadIndex = 0;

function parseCSV(text) {
  const source = text.replace(/^\uFEFF/, "");
  const records = [];
  let record = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];

    if (quoted) {
      if (character === '"' && source[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"' && field.length === 0) {
      quoted = true;
    } else if (character === ",") {
      record.push(field);
      field = "";
    } else if (character === "\n") {
      record.push(field.replace(/\r$/, ""));
      if (record.some((value) => value.length > 0)) records.push(record);
      record = [];
      field = "";
    } else {
      field += character;
    }
  }

  if (field.length > 0 || record.length > 0) {
    record.push(field.replace(/\r$/, ""));
    if (record.some((value) => value.length > 0)) records.push(record);
  }

  return records;
}

function setStatus(message, isError = false) {
  elements.status.textContent = message;
  elements.status.classList.toggle("error", isError);
}

function getRowsPerPage() {
  return Number(elements.rowsSelect.value);
}

function getColumnsPerPage() {
  return Number(elements.columnsSelect.value);
}

function getSlotsPerPage() {
  return getRowsPerPage() * getColumnsPerPage();
}

function getSpreadCount() {
  return Math.ceil((getPageCount() + 1) / 2);
}

function getPageCount() {
  return Math.ceil(collection.length / getSlotsPerPage());
}

function getGenerationForEntry(entry) {
  const dexNumber = Number(entry.pokedexNumber);
  if (!Number.isInteger(dexNumber)) return null;

  for (let index = generationStarts.length - 1; index >= 0; index -= 1) {
    if (dexNumber >= generationStarts[index]) return index + 1;
  }

  return null;
}

function formatRange(entries) {
  if (entries.length === 0) return "Empty page";
  return `Cards ${entries[0].cardOrder}–${entries[entries.length - 1].cardOrder}`;
}

function createPocket(entry, position, pageNumber) {
  const pocket = document.createElement("article");
  pocket.className = "pocket";

  if (!entry) {
    pocket.classList.add("empty");
    pocket.setAttribute("aria-label", `Empty pocket ${position} on page ${pageNumber}`);
    const emptyMark = document.createElement("span");
    emptyMark.className = "empty-mark";
    emptyMark.setAttribute("aria-hidden", "true");
    emptyMark.textContent = "+";
    pocket.append(emptyMark);
    return pocket;
  }

  pocket.setAttribute(
    "aria-label",
    `${entry.name}, pocket ${position} on page ${pageNumber}, Pokédex ${entry.pokedexNumber}`
  );

  const metadata = document.createElement("div");
  metadata.className = "card-meta";
  metadata.textContent = entry.pokedexNumber === "????" ? "POKÉDEX —" : `POKÉDEX ${entry.pokedexNumber}`;

  const spriteFrame = document.createElement("div");
  spriteFrame.className = "card-sprite-frame";
  if (/^\d+$/.test(entry.pokedexNumber)) {
    const dexNumber = Number(entry.pokedexNumber);
    const spriteIds = [alternateSpriteIds.get(entry.originalCardOrder) ?? dexNumber, dexNumber]
      .filter((id, index, ids) => ids.indexOf(id) === index);
    const sprite = document.createElement("img");
    sprite.className = "card-sprite";
    sprite.alt = `${entry.name} sprite`;
    sprite.loading = "lazy";
    sprite.decoding = "async";
    const spriteSources = spriteIds.flatMap((id) => [
      `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
      `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`
    ]);
    let nextSpriteSource = 0;
    sprite.addEventListener("error", () => {
      if (nextSpriteSource < spriteSources.length) {
        sprite.src = spriteSources[nextSpriteSource];
        nextSpriteSource += 1;
        return;
      }

      sprite.hidden = true;
      const unavailable = document.createElement("span");
      unavailable.className = "card-sprite-placeholder";
      unavailable.textContent = "Sprite unavailable";
      spriteFrame.append(unavailable);
    });
    spriteFrame.append(sprite);
    sprite.src = spriteSources[nextSpriteSource];
    nextSpriteSource += 1;
  } else {
    spriteFrame.classList.add("no-dex");
    const unavailable = document.createElement("span");
    unavailable.className = "card-sprite-placeholder";
    unavailable.textContent = "No Pokédex number";
    spriteFrame.append(unavailable);
  }

  const name = document.createElement("h2");
  name.className = "card-name";
  name.textContent = entry.name;

  const mainContent = document.createElement("div");
  mainContent.className = "card-main";
  mainContent.append(spriteFrame, name);
  const location = document.createElement("p");
  location.className = "card-location";
  location.textContent = `Pocket ${position} · Page ${pageNumber}`;
  mainContent.append(location);

  pocket.append(metadata, mainContent);
  return pocket;
}

function renderPage(grid, entries, pageNumber, rows, columns) {
  grid.replaceChildren();
  grid.style.setProperty("--grid-rows", rows);
  grid.style.setProperty("--grid-columns", columns);
  const denseRows = Math.max(0, rows - 3);
  grid.style.setProperty("--sprite-size", `${Math.max(24, 58 - denseRows * 10)}px`);
  grid.style.setProperty("--card-name-size", `${Math.max(10, 15.5 - denseRows * 1.5)}px`);

  const label = grid === elements.leftGrid ? elements.leftPageLabel : elements.rightPageLabel;
  const range = grid === elements.leftGrid ? elements.leftPageRange : elements.rightPageRange;
  grid.closest(".binder-page").classList.toggle("inside-cover", pageNumber === null);
  if (pageNumber === null) {
    label.textContent = "Inside cover";
    range.textContent = "";
    return;
  }

  for (let index = 0; index < rows * columns; index += 1) {
    grid.append(createPocket(entries[index], index + 1, pageNumber));
  }

  label.textContent = `Page ${pageNumber}`;
  range.textContent = formatRange(entries);
}

function renderSpread() {
  if (collection.length === 0) return;

  const rows = getRowsPerPage();
  const columns = getColumnsPerPage();
  const slotsPerPage = rows * columns;
  const spreadCount = getSpreadCount();
  spreadIndex = Math.min(spreadIndex, spreadCount - 1);
  const leftPageNumber = spreadIndex === 0 ? null : spreadIndex * 2;
  const rightPageNumber = spreadIndex === 0 ? 1 : leftPageNumber + 1;
  const leftStart = leftPageNumber === null ? 0 : (leftPageNumber - 1) * slotsPerPage;
  const rightStart = (rightPageNumber - 1) * slotsPerPage;
  const leftEntries = leftPageNumber === null
    ? []
    : collection.slice(leftStart, leftStart + slotsPerPage);
  const rightEntries = collection.slice(rightStart, rightStart + slotsPerPage);
  const firstCard = (leftEntries[0] ?? rightEntries[0])?.cardOrder ?? 0;
  const lastEntries = rightEntries.length > 0 ? rightEntries : leftEntries;
  const lastCard = lastEntries[lastEntries.length - 1]?.cardOrder ?? 0;
  const currentEntry = [...leftEntries, ...rightEntries].reverse()
    .find((entry) => /^\d+$/.test(entry.pokedexNumber));
  const currentGeneration = currentEntry ? getGenerationForEntry(currentEntry) : null;

  renderPage(elements.leftGrid, leftEntries, leftPageNumber, rows, columns);
  renderPage(elements.rightGrid, rightEntries, rightPageNumber, rows, columns);
  elements.generationButtons.forEach((button) => {
    if (Number(button.dataset.generation) === currentGeneration) {
      button.setAttribute("aria-current", "location");
    } else {
      button.removeAttribute("aria-current");
    }
  });

  elements.spreadLabel.textContent = `Spread ${spreadIndex + 1} of ${spreadCount}`;
  elements.spreadRange.textContent = `Cards ${firstCard}–${lastCard}`;
  elements.collectionCount.textContent = `${collection.length.toLocaleString()} checklist entries`;
  elements.pageJumpInput.max = String(getPageCount());
  elements.pageJumpInput.value = String(leftPageNumber ?? rightPageNumber);
  elements.pageCountHint.textContent = `of ${getPageCount()} pages`;
  elements.previousButton.disabled = spreadIndex === 0;
  elements.nextButton.disabled = spreadIndex >= spreadCount - 1;
}

function findEntry(query) {
  const value = query.trim().toLocaleLowerCase();
  if (!value) return null;

  return collection.find((entry) =>
    entry.name.toLocaleLowerCase().includes(value)
    || entry.pokedexNumber.toLocaleLowerCase() === value.replace(/^#/, "").padStart(4, "0")
    || String(entry.cardOrder) === value.replace(/^#/, "")
  );
}

function goToEntry(entry) {
  const index = collection.indexOf(entry);
  if (index < 0) return;
  const pageNumber = Math.floor(index / getSlotsPerPage()) + 1;
  spreadIndex = Math.floor(pageNumber / 2);
  renderSpread();
}

function goToGeneration(generation) {
  const firstDexNumber = generationStarts[generation - 1];
  const entryIndex = collection.findIndex((entry) => Number(entry.pokedexNumber) >= firstDexNumber);
  if (entryIndex < 0) {
    setStatus(`Generation ${generation} is not present in the checklist.`, true);
    return;
  }

  const pageNumber = Math.floor(entryIndex / getSlotsPerPage()) + 1;
  spreadIndex = Math.floor(pageNumber / 2);
  renderSpread();
  elements.pageJumpInput.value = String(pageNumber);
  setStatus(`Opened Generation ${generation} at ${collection[entryIndex].name}.`);
}

async function loadCollection() {
  try {
    const response = await fetch("./pokemon_card_order.csv", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Could not load the checklist (HTTP ${response.status}).`);
    }

    const records = parseCSV(await response.text());
    if (records.length < 2) {
      throw new Error("The checklist file has no Pokémon entries.");
    }

    collection = records.slice(1).map((record) => ({
      name: record[0]?.trim() ?? "",
      pokedexNumber: record[1]?.trim() ?? "",
      cardOrder: Number(record[2]),
      originalCardOrder: Number(record[3] || record[2])
    })).filter((entry) => entry.name && Number.isInteger(entry.cardOrder))
      .sort((first, second) => first.cardOrder - second.cardOrder);

    if (collection.length === 0) {
      throw new Error("No valid checklist entries were found.");
    }

    elements.rowsSelect.disabled = false;
    elements.columnsSelect.disabled = false;
    elements.searchInput.disabled = false;
    elements.searchButton.disabled = false;
    elements.previousButton.disabled = false;
    elements.nextButton.disabled = false;
    elements.pageJumpInput.disabled = false;
    elements.pageJumpButton.disabled = false;
    elements.generationButtons.forEach((button) => {
      button.disabled = false;
    });
    setStatus(`Showing the full collection in checklist order. ${collection.length.toLocaleString()} entries loaded.`);
    renderSpread();
  } catch (error) {
    elements.collectionCount.textContent = "Checklist unavailable";
    setStatus(error instanceof Error ? error.message : "The checklist could not be loaded.", true);
  }
}

elements.generationButtons.forEach((button) => {
  button.addEventListener("click", () => {
    goToGeneration(Number(button.dataset.generation));
  });
});

elements.rowsSelect.addEventListener("change", () => {
  spreadIndex = 0;
  renderSpread();
  setStatus(`Layout updated: ${getRowsPerPage()} rows × ${getColumnsPerPage()} columns per page.`);
});

elements.columnsSelect.addEventListener("change", () => {
  spreadIndex = 0;
  renderSpread();
  setStatus(`Layout updated: ${getRowsPerPage()} rows × ${getColumnsPerPage()} columns per page.`);
});

elements.previousButton.addEventListener("click", () => {
  if (spreadIndex > 0) {
    spreadIndex -= 1;
    renderSpread();
  }
});

elements.nextButton.addEventListener("click", () => {
  if (spreadIndex < getSpreadCount() - 1) {
    spreadIndex += 1;
    renderSpread();
  }
});

elements.pageJumpForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const pageNumber = Number(elements.pageJumpInput.value);
  const pageCount = getPageCount();
  if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > pageCount) {
    setStatus(`Enter a page number from 1 to ${pageCount}.`, true);
    return;
  }

  spreadIndex = Math.floor(pageNumber / 2);
  renderSpread();
  elements.pageJumpInput.value = String(pageNumber);
  setStatus(`Opened page ${pageNumber} in spread ${spreadIndex + 1} of ${getSpreadCount()}.`);
});

elements.searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = elements.searchInput.value;
  const entry = findEntry(query);
  if (!entry) {
    setStatus(query.trim() ? `No Pokémon or checklist number matched “${query.trim()}”.` : "Enter a Pokémon name or number to search.");
    return;
  }

  goToEntry(entry);
  setStatus(`Found ${entry.name} at card order ${entry.cardOrder}; opened its binder spread.`);
});

loadCollection();
