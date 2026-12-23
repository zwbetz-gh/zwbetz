const theToggle = document.querySelector("#the_toggle");
const theText = document.querySelector("#the_text");

if (
  !(theToggle instanceof HTMLButtonElement) ||
  !(theText instanceof HTMLDivElement)
) {
  throw new Error("Missing line clamping demo elements");
}

theToggle.addEventListener("click", () => {
  if (theText.className === "clamped_text") {
    theText.className = "expanded_text";
  } else {
    theText.className = "clamped_text";
  }
});
