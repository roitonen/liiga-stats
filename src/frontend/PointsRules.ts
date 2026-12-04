export function renderPointsRules(): void {
  const container = document.querySelector<HTMLElement>("#pointsRules");

  if (!container) {
    throw new Error("Points rules container not found");
  }

  const rules = [
    ["Voitto varsinaisella peliajalla", 3, 0],
    ["Voitto jatkoajalla", 2, 1],
    ["Voitto rangaistuslaukauskilpailussa", 2, 1]
  ];

  const headers = ["Ottelun tulos", "Voittaja", "Häviäjä"];

  const table = document.createElement("table");
  table.className = "table table-striped points-rules-table";

  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");

  for (const title of headers) {
    const th = document.createElement("th");
    th.textContent = title;
    th.className = title === "Ottelun tulos" ? "p-2" : "p-2 text-center";
    headerRow.append(th);
  }

  thead.append(headerRow);

  const tbody = document.createElement("tbody");

  for (const rule of rules) {
    const row = document.createElement("tr");

    rule.forEach((value, index) => {
      const td = document.createElement("td");
      td.textContent = String(value);
      td.dataset.label = headers[index];
      td.className = index === 0 ? "p-2" : "p-2 text-center";
      row.append(td);
    });

    tbody.append(row);
  }

  table.append(thead, tbody);
  container.replaceChildren(table);
}
