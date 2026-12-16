const viewer = document.querySelector("dialog");
const art = [...document.querySelectorAll(".art")];
const preview = viewer.querySelector("img");
const [closeButton, previous, next] = viewer.querySelectorAll("button");
let current = 0;

function show(index) {
  current = (index + art.length) % art.length;
  const source = art[current].querySelector("img");
  preview.src = source.src;
  preview.alt = source.alt;
  preview.classList.toggle("logo", !!source.closest(".logo-grid"));
  viewer.querySelector("span").textContent = (current + 1) + " / " + art.length + " · " + source.alt;
}

art.forEach((link, index) => {
  link.addEventListener("click", event => {
    if (!viewer.showModal || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    show(index);
    viewer.showModal();
  });
});

closeButton.onclick = () => viewer.close();
previous.onclick = () => show(current - 1);
next.onclick = () => show(current + 1);
viewer.onkeydown = event => {
  if (event.key === "ArrowLeft") previous.click();
  if (event.key === "ArrowRight") next.click();
};
