// Read the saved IDs from the URL so these local HTML pages can pass selections along.
const currentPage = new URL(window.location.href);
const validPrintIds = new Set(prints.map(print => print.id));
const savedPrintIds = new Set(
  currentPage.searchParams.getAll("saved").filter(id => validPrintIds.has(id))
);
const saveButtons = document.querySelectorAll("[data-save-print]");
const status = document.querySelector("[data-save-status]");
const undo = document.querySelector("[data-undo]");
let lastRemovedIds = null;

function renderShortlist() {
  for (const count of document.querySelectorAll("[data-saved-count]")) {
    count.textContent = "(" + savedPrintIds.size + ")";
  }

  for (const button of saveButtons) {
    const saved = savedPrintIds.has(button.dataset.savePrint);
    button.setAttribute("aria-pressed", String(saved));
    button.textContent = saved ? "Saved · Remove" : "Save print";
  }

  for (const card of document.querySelectorAll("[data-saved-card]")) {
    card.hidden = !savedPrintIds.has(card.dataset.savedCard);
  }

  const empty = document.querySelector("[data-empty-shortlist]");
  if (empty) empty.hidden = savedPrintIds.size > 0;
}

// Carry the current list to linked demo pages. The URL is a teaching device for this small demo.
function carrySelections() {
  function writeSavedIds(url) {
    url.searchParams.delete("saved");
    for (const id of savedPrintIds) url.searchParams.append("saved", id);
  }

  writeSavedIds(currentPage);

  // Some browsers restrict history changes when opening a local file.
  try {
    window.history.replaceState(null, "", currentPage.href);
  } catch {
    // Links still receive the current selections.
  }

  for (const link of document.querySelectorAll("a[href]")) {
    const href = link.getAttribute("href");
    if (href.startsWith("#")) continue;

    const next = new URL(href, currentPage);
    if (next.protocol !== currentPage.protocol || next.origin !== currentPage.origin) continue;
    if (!next.pathname.endsWith(".html")) continue;

    writeSavedIds(next);
    link.href = next.href;
  }
}

function announce(message) {
  status.textContent = message;
}

function removePrint(id) {
  if (!savedPrintIds.has(id)) return false;

  // Take a snapshot so Undo can restore the state before this removal.
  lastRemovedIds = [...savedPrintIds];
  savedPrintIds.delete(id);
  renderShortlist();
  carrySelections();
  undo.hidden = false;
  announce("Print removed. Choose Undo removal to restore it.");
  return true;
}

for (const button of saveButtons) {
  button.addEventListener("click", () => {
    const id = button.dataset.savePrint;
    if (!validPrintIds.has(id)) return;
    if (removePrint(id)) return;

    lastRemovedIds = null;
    undo.hidden = true;
    savedPrintIds.add(id);
    renderShortlist();
    carrySelections();
    announce("Print saved to shortlist.");
  });
}

const removeButtons = [...document.querySelectorAll("[data-remove-print]")];

for (const button of removeButtons) {
  button.addEventListener("click", () => {
    if (!savedPrintIds.has(button.dataset.removePrint)) return;
    // Move focus before hiding the card that contains the Remove button.
    undo.hidden = false;
    undo.focus();
    removePrint(button.dataset.removePrint);
  });
}

undo.addEventListener("click", () => {
  if (!lastRemovedIds) return;

  const restoredId = lastRemovedIds.find(id => !savedPrintIds.has(id));
  savedPrintIds.clear();
  for (const id of lastRemovedIds) savedPrintIds.add(id);
  lastRemovedIds = null;
  renderShortlist();
  carrySelections();

  const restoredControl =
    removeButtons.find(button => button.dataset.removePrint === restoredId) ||
    [...saveButtons].find(button => button.dataset.savePrint === restoredId);
  if (restoredControl) restoredControl.focus();
  undo.hidden = true;
  announce("Print restored to shortlist.");
});

renderShortlist();
carrySelections();
