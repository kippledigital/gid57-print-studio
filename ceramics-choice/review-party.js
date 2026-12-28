const partySize = document.querySelector("#party-size");
const preview = document.querySelector("#party-preview");

function updatePreview() {
  const seats = Number(partySize.value);
  const seatLabel = seats === 1 ? "seat" : "seats";
  preview.textContent = `${seats} ${seatLabel} in your review.`;
}

partySize.addEventListener("change", updatePreview);
updatePreview();
