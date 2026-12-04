import { GameReader } from "./GameReader.js";
import { renderPointsRules } from "./PointsRules.js";
import { WinAnalyzer } from "./analyzers/WinAnalyzer.js";
import { MatchStatsAnalyzer } from "./analyzers/MatchStatsAnalyzer.js";
import { PointsAnalyzer } from "./analyzers/PointsAnalyzer.js";
import { AttendanceAnalyzer } from "./analyzers/AttendanceAnalyzer.js";
import { AverageAttendanceAnalyzer } from "./analyzers/AverageAttendanceAnalyzer.js";
import { GamesTable } from "./GamesTable.js";
import Chart from "chart.js/auto";
import type { ChartOptions } from "chart.js";

function createBarChart(
  selector: string,
  label: string,
  labels: string[],
  data: number[],
  options: ChartOptions<"bar"> = {}
): void {
  const canvas = document.querySelector<HTMLCanvasElement>(selector);

  if (!canvas) {
    throw new Error(`Chart canvas not found: ${selector}`);
  }

  new Chart(canvas, {
    type: "bar",
    data: {
      labels,
      datasets: [{ label, data, backgroundColor: "#8d8ce3" }]
    },
    options: {
      indexAxis: "y",
      aspectRatio: window.innerWidth <= 600 ? 1 : 1.5,
      ...options
    }
  });
}

const button = document.querySelector<HTMLButtonElement>("#loadButton");

button?.addEventListener("click", async () => {
  button.disabled = true;

  try {
    const reader = GameReader.apiData("/api/games");
    await reader.load();

    document.querySelectorAll<HTMLCanvasElement>("canvas").forEach(canvas => {
      Chart.getChart(canvas)?.destroy();
    });

    // Sarjapisteet joukkueittain
    const pointsAnalyzer = new PointsAnalyzer(reader.games);
    const { labels: pointsLabels, data: pointsData } = pointsAnalyzer.runAnalysis();

    createBarChart("#pointsChart", "Sarjapisteet", pointsLabels, pointsData);
    renderPointsRules();

    // Voitot joukkuetta kohden
    const matchStats = document.querySelector<HTMLElement>("#matchStats");

    const analyzer = new WinAnalyzer(reader.games);
    const { labels, data } = analyzer.runAnalysis();

    createBarChart("#winsChart", "Voitot", labels, data);

    // Ottelutilastot
    const teamSelect = document.querySelector<HTMLSelectElement>("#teamSelect");
    const matchCanvas = document.querySelector<HTMLCanvasElement>("#matchStatsChart");

    if (!teamSelect || !matchCanvas || !matchStats) {
      throw new Error("Match statistics elements not found");
    }

    teamSelect.length = 1;

    for (const team of labels) {
      const option = document.createElement("option");
      option.value = team;
      option.textContent = team;
      teamSelect.append(option);
    }

    const statsAnalyzer = new MatchStatsAnalyzer(reader.games);
    const initialStats = statsAnalyzer.runAnalysis();

    const matchColors: Record<string, string> = {
      Kotivoitot: "#8d8ce3",
      Vierasvoitot: "#4CAF50",
      Kotitappiot: "#FF9800",
      Vierastappiot: "#F44336"
    };

    const matchChart = new Chart(matchCanvas, {
      type: "pie",
      data: {
        labels: initialStats.labels,
        datasets: [{
          data: initialStats.data,
          backgroundColor: initialStats.labels.map(label => matchColors[label])
        }]
      },
      options: {
        aspectRatio: 1.3,
        animation: {
          duration: 200
        }
      }
    });

    teamSelect.onchange = () => {
      const stats = statsAnalyzer.runAnalysis(teamSelect.value);

      matchChart.data.labels = stats.labels;
      matchChart.data.datasets[0].data = stats.data;
      matchChart.data.datasets[0].backgroundColor = stats.labels.map(
        label => matchColors[label]
      );

      matchChart.update();
    };

    // Suurimmat yleisömäärät
    const attendanceAnalyzer = new AttendanceAnalyzer(reader.games);
    const {
      labels: attendanceLabels,
      data: attendanceData,
      dates: attendanceDates
    } = attendanceAnalyzer.runAnalysis();

    createBarChart("#attendanceChart", "Katsojat", attendanceLabels, attendanceData, {
      plugins: {
        tooltip: {
          callbacks: {
            title: items =>
              `Pvm. ${attendanceDates[items[0].dataIndex].toLocaleDateString("fi-FI")}`,
            label: context =>
              `Katsojat: ${context.parsed.x?.toLocaleString("en-US")}`
          }
        }
      }
    });

    // Yleisömäärät joukkueittain
    const averageAttendanceAnalyzer = new AverageAttendanceAnalyzer(reader.games);
    const {
      labels: averageLabels,
      data: averageData
    } = averageAttendanceAnalyzer.runAnalysis();

    createBarChart(
      "#averageAttendanceChart",
      "Katsojia keskimäärin",
      averageLabels,
      averageData
    );

    // Ottelut
    const gamesTable = new GamesTable(reader.games);
    gamesTable.render();

    // Show only the selected section
    const tabs = document.querySelector<HTMLElement>("#sectionTabs");
    const statsCard = document.querySelector<HTMLElement>("#statsCard");
    const sections = document.querySelectorAll<HTMLElement>(".dataSection");

    if (!tabs || !statsCard) {
      throw new Error("Statistics navigation not found");
    }

    const showSection = (sectionId: string): void => {
      sections.forEach(section => {
        section.hidden = section.id !== sectionId;
      });

      tabs.querySelectorAll<HTMLButtonElement>("button[data-section]").forEach(tabButton => {
        tabButton.classList.toggle(
          "btn-primary",
          tabButton.dataset.section === sectionId
        );
      });

      requestAnimationFrame(() => {
        const canvas = document.querySelector<HTMLCanvasElement>(
          `#${sectionId} canvas`
        );

        if (canvas) {
          const chart = Chart.getChart(canvas);

          chart?.resize();
          chart?.reset();
          chart?.update();
        }
      });
    };

    tabs.onclick = event => {
      const target = event.target;

      if (!(target instanceof Element)) return;

      const tabButton = target.closest<HTMLButtonElement>(
        "button[data-section]"
      );

      if (!tabButton || !tabs.contains(tabButton)) return;

      const sectionId = tabButton.dataset.section;

      if (sectionId) {
        showSection(sectionId);
      }
    };

    statsCard.classList.remove("d-hide");
    showSection("pointsStats");

    button.textContent = "Lataa uudelleen";

    // const analyzer = new WinAnalyzer("Ilves");
    // console.log(analyzer.runAnalysis(reader.games));

    // console.log(reader.games);
    // console.log(`Total games: ${reader.games.length}`);
    // console.log(reader.games[0]);

  } catch (error) {
    console.error("Failed to load games:", error);
  } finally {
    setTimeout(() => {
      button.disabled = false;
    }, 3000);
  }
});
