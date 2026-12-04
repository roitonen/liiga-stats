import type { GameData } from "./GameData.js";

export class GamesTable {
  private currentPage = 1;
  private readonly pageSize = 15;

  constructor(private games: GameData[]) {}

  render(): void {
    const container = document.querySelector<HTMLElement>("#gamesTable");

    if (!container) {
      throw new Error("Games table container not found");
    }

    // Create selectors
    const teamSelect = document.createElement("select");
    const refereeSelect = document.createElement("select");
    const sortSelect = document.createElement("select");

    teamSelect.className = "form-select";
    refereeSelect.className = "form-select";
    sortSelect.className = "form-select";

    const addOption = (
      select: HTMLSelectElement,
      value: string,
      text: string
    ): void => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = text;
      select.append(option);
    };

    addOption(teamSelect, "all", "Kaikki joukkueet");
    addOption(refereeSelect, "all", "Kaikki tuomarit");

    const teams = [...new Set(this.games.flatMap(game => [game[1], game[2]]))];
    teams.sort((a, b) => a.localeCompare(b, "fi"));

    for (const team of teams) {
      addOption(teamSelect, team, team);
    }

    const referees = [...new Set(this.games.map(game => game[6]))];
    referees.sort((a, b) => a.localeCompare(b, "fi"));

    for (const referee of referees) {
      addOption(refereeSelect, referee, referee);
    }

    addOption(sortSelect, "dateDesc", "Päivämäärä (uusin ensin)");
    addOption(sortSelect, "dateAsc", "Päivämäärä (vanhin ensin)");
    addOption(sortSelect, "attendanceDesc", "Katsojat (eniten ensin)");
    addOption(sortSelect, "attendanceAsc", "Katsojat (vähiten ensin)");

    // Create filter controls
    const filters = document.createElement("div");
    filters.className = "columns flex-centered mb-2";

    const createLabel = (text: string, select: HTMLSelectElement): HTMLDivElement => {
      const column = document.createElement("div");
      column.className = "column col-3 col-md-4 col-sm-12";

      const group = document.createElement("div");
      group.className = "form-group";

      const label = document.createElement("label");
      label.className = "form-label";
      label.textContent = text;
      label.append(select);

      group.append(label);
      column.append(group);
      return column;
    };

    filters.append(
      createLabel("Joukkue:", teamSelect),
      createLabel("Tuomari:", refereeSelect),
      createLabel("Järjestys:", sortSelect)
    );

    // Create table
    const table = document.createElement("table");
    table.className = "table table-striped";

    const tableContainer = document.createElement("div");
    tableContainer.className = "games-table-container";
    tableContainer.append(table);


    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");

    const headers = [
      "Päivämäärä",
      "Kotijoukkue",
      "Vierasjoukkue",
      "Maalit",
      "Tulos",
      "Tuomari",
      "Katsojat"
    ];

    for (const title of headers) {
      const th = document.createElement("th");
      th.textContent = title;
      headerRow.append(th);
    }

    thead.append(headerRow);

    const tbody = document.createElement("tbody");
    table.append(thead, tbody);

    // Create pagination
    const pagination = document.createElement("ul");
    pagination.className = "pagination flex-centered mt-2";

    const prevItem = document.createElement("li");
    prevItem.className = "page-item mr-2";

    const prevButton = document.createElement("button");
    prevButton.type = "button";
    prevButton.className = "btn btn-primary";
    prevButton.textContent = "Edellinen";
    prevItem.append(prevButton);

    const currentItem = document.createElement("li");
    currentItem.className = "page-item";

    const pageInfo = document.createElement("span");
    currentItem.append(pageInfo);

    const nextItem = document.createElement("li");
    nextItem.className = "page-item ml-2";

    const nextButton = document.createElement("button");
    nextButton.type = "button";
    nextButton.className = "btn btn-primary";
    nextButton.textContent = "Seuraava";
    nextItem.append(nextButton);

    pagination.append(prevItem, currentItem, nextItem);

    // Update table
    const updateTable = (): void => {
      const filteredGames = this.games.filter(game => {
        const teamMatches =
          teamSelect.value === "all" ||
          game[1] === teamSelect.value ||
          game[2] === teamSelect.value;

        const refereeMatches =
          refereeSelect.value === "all" ||
          game[6] === refereeSelect.value;

        return teamMatches && refereeMatches;
      });

      filteredGames.sort((a, b) => {
        switch (sortSelect.value) {
          case "dateAsc":
            return a[0].getTime() - b[0].getTime();

          case "dateDesc":
            return b[0].getTime() - a[0].getTime();

          case "attendanceAsc":
            return a[7] - b[7];

          case "attendanceDesc":
            return b[7] - a[7];

          default:
            return 0;
        }
      });

      const totalPages = Math.max(
        1,
        Math.ceil(filteredGames.length / this.pageSize)
      );

      this.currentPage = Math.min(this.currentPage, totalPages);

      const start = (this.currentPage - 1) * this.pageSize;
      const pageGames = filteredGames.slice(start, start + this.pageSize);

      tbody.replaceChildren();

      for (const game of pageGames) {
        const row = document.createElement("tr");

        const values = [
          game[0].toLocaleDateString("fi-FI"),
          game[1],
          game[2],
          `${game[3]}-${game[4]}`,
          game[5],
          game[6],
          game[7].toLocaleString("fi-FI")
        ];

        for (const value of values) {
          const td = document.createElement("td");
          td.textContent = value;
          row.append(td);
        }

        tbody.append(row);
      }

      pageInfo.textContent =
        ` Sivu ${this.currentPage} / ${totalPages} (${filteredGames.length} ottelua) `;

      prevButton.disabled = this.currentPage === 1;
      nextButton.disabled = this.currentPage === totalPages;
    };

    // Register event listeners
    for (const select of [teamSelect, refereeSelect, sortSelect]) {
      select.addEventListener("change", () => {
        this.currentPage = 1;
        updateTable();
      });
    }

    prevButton.addEventListener("click", () => {
      this.currentPage--;
      updateTable();
    });

    nextButton.addEventListener("click", () => {
      this.currentPage++;
      updateTable();
    });

    container.replaceChildren(filters, tableContainer, pagination);

    updateTable();
  }
}
