(() => {
  "use strict";
  const controls = document.querySelectorAll("[data-case-filter]");
  const cases = document.querySelectorAll("[data-case-category]");
  const count = document.querySelector("[data-case-count]");
  if (!controls.length || !cases.length) return;

  const applyFilter = (filter) => {
    let visible = 0;
    cases.forEach((item) => {
      const categories = (item.dataset.caseCategory || "").split(" ");
      const show = filter === "all" || categories.includes(filter);
      item.hidden = !show;
      if (show) visible += 1;
    });
    controls.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.caseFilter === filter));
    });
    if (count) count.textContent = `${visible} case ${visible === 1 ? "study" : "studies"} shown`;
  };

  controls.forEach((button) => {
    button.addEventListener("click", () => applyFilter(button.dataset.caseFilter || "all"));
  });
})();
