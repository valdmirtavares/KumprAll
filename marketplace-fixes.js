// KUMPRALL UI: open the listing form after the authentication guard allows the click.
// The authentication module registers its capture-phase guard before this module runs.
const announceButton = document.getElementById("openForm");
const listingDialog = document.getElementById("listingDialog");
if (announceButton && listingDialog) {
  announceButton.addEventListener("click", () => {
    if (!listingDialog.open) listingDialog.showModal();
  });
}
