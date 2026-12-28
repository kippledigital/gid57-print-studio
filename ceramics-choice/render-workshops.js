document.querySelectorAll("[data-workshop-id]").forEach((spot) => {
  const workshop = workshops.find((record) => record.id === spot.dataset.workshopId);

  if (!workshop) {
    spot.textContent = "Session details unavailable.";
    return;
  }

  const seatLabel = workshop.seats === 1 ? "seat" : "seats";
  spot.textContent = `Saturday · ${workshop.time} · ${workshop.level} · ${workshop.seats} ${seatLabel} available`;
});
