// Look for print detail lines on the current page.
for (const line of document.querySelectorAll("[data-print-id]")) {
  const print = prints.find(item => item.id === line.dataset.printId);

  if (print) {
    line.textContent = print.widthIn + " × " + print.heightIn + " in · $" + print.price;
  } else {
    line.textContent = "Print details unavailable.";
  }
}
