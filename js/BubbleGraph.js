
// ============================================================
// Assistive Robot Studies — Interactive Bubble Graph
//
// Original research dataset preserved.
// Visualization redesigned using Plotly.js.
// ============================================================

document.addEventListener("DOMContentLoaded", function () {

  "use strict";


  // ==========================================================
  // 1. Original research data
  // ==========================================================

  const studies = [

    {
      study: "Rigaud et al",
      year: 2024,
      n_participants: 20,
      dementia: 0
    },

    {
      study: "Gustafsson et al",
      year: 2015,
      n_participants: 18,
      dementia: 4
    },

    {
      study: "Jones et al",
      year: 2018,
      n_participants: 123,
      dementia: 123
    },

    {
      study: "Yu et al",
      year: 2022,
      n_participants: 1148,
      dementia: 1064
    },

    {
      study: "Koh et al",
      year: 2021,
      n_participants: 290,
      dementia: 21
    }

  ];


  // ==========================================================
  // 2. Study color palette
  // ==========================================================

  const studyColors = {

    2015: "#60a5fa",
    2018: "#fb923c",
    2021: "#34d399",
    2022: "#f87171",
    2024: "#a78bfa"

  };


  // ==========================================================
  // 3. Dashboard color palette
  // ==========================================================

  const theme = {

    background: "#0f131d",
    text: "#e5edf9",
    muted: "#94a3b8",
    grid: "#252e3d",
    border: "#344155",
    blue: "#60a5fa",
    cyan: "#22d3ee",
    purple: "#a78bfa"

  };


  // ==========================================================
  // 4. Prepare visualization data
  // ==========================================================

  const data = studies.map(function (item) {

    const percentDementia =
      item.n_participants > 0
        ? (item.dementia / item.n_participants) * 100
        : 0;

    return {

      ...item,

      id: String(item.year),

      study_color: studyColors[item.year],

      percent_dementia: percentDementia,

      percent_dementia_label:
        Number(percentDementia.toFixed(2)),

      full_name:
        `${item.study}. (${item.year})`,

      other_participants:
        item.n_participants - item.dementia

    };

  }).sort(function (a, b) {

    return a.year - b.year;

  });


  // ==========================================================
  // 5. Connect HTML elements
  // ==========================================================

  const elements = {

    chart:
      document.getElementById("container"),

    studyFilter:
      document.getElementById("bg-study-filter"),

    yearFilter:
      document.getElementById("bg-year-filter"),

    viewFilter:
      document.getElementById("bg-view-filter"),

    labelFilter:
      document.getElementById("bg-label-filter"),

    resetButton:
      document.getElementById("bg-reset"),

    downloadButton:
      document.getElementById("bg-download"),

    chartStatus:
      document.getElementById("bg-chart-status"),

    studyLegend:
      document.getElementById("bg-study-legend"),

    studySelect:
      document.getElementById("bg-study-select"),

    detailsPanel:
      document.getElementById("bg-details-panel"),

    studyDetails:
      document.getElementById("bg-study-details"),

    summaryList:
      document.getElementById("bg-summary-list"),

    kpiStudies:
      document.getElementById("bg-kpi-studies"),

    kpiParticipants:
      document.getElementById("bg-kpi-participants"),

    kpiDementia:
      document.getElementById("bg-kpi-dementia")

  };


  // ==========================================================
  // 6. Check required dependencies
  // ==========================================================

  const missingElements = Object.keys(elements).filter(
    function (key) {

      return !elements[key];

    }
  );

  if (missingElements.length > 0) {

    console.error(
      "Bubble Graph: Missing HTML elements:",
      missingElements
    );

    return;

  }

  if (typeof Plotly === "undefined") {

    elements.chart.innerHTML = `

      <div style="
        padding:40px 20px;
        text-align:center;
        color:#f87171;
      ">

        <h3>Unable to load the visualization</h3>

        <p>
          Plotly.js could not be loaded.
          Please check your internet connection
          and refresh the page.
        </p>

      </div>

    `;

    return;

  }


  // ==========================================================
  // 7. Application state
  // ==========================================================

  let selectedStudy = null;

  let visibleStudies = [...data];

  let chartInitialized = false;

  let renderQueue = Promise.resolve();

  const smallStudyThreshold = 300;


  // ==========================================================
  // 8. Formatting helper functions
  // ==========================================================

  function formatNumber(value) {

    return Number(value).toLocaleString("en-US");

  }


  function formatPercent(value) {

    return Number(value).toLocaleString("en-US", {

      minimumFractionDigits: 0,
      maximumFractionDigits: 2

    }) + "%";

  }


  function hexToRgba(hex, alpha) {

    const cleanHex = hex.replace("#", "");

    const r = parseInt(cleanHex.substring(0, 2), 16);

    const g = parseInt(cleanHex.substring(2, 4), 16);

    const b = parseInt(cleanHex.substring(4, 6), 16);

    return `rgba(${r}, ${g}, ${b}, ${alpha})`;

  }


  function findStudy(id) {

    return data.find(function (study) {

      return study.id === String(id);

    });

  }


  // ==========================================================
  // 9. Calculate dashboard KPI values
  //
  // These describe the complete dataset and do not
  // change when graph filters are applied.
  // ==========================================================

  function updateKPIs() {

    const totalParticipants = data.reduce(
      function (sum, study) {

        return sum + study.n_participants;

      },
      0
    );

    const totalDementia = data.reduce(
      function (sum, study) {

        return sum + study.dementia;

      },
      0
    );

    elements.kpiStudies.textContent =
      formatNumber(data.length);

    elements.kpiParticipants.textContent =
      formatNumber(totalParticipants);

    elements.kpiDementia.textContent =
      formatNumber(totalDementia);

  }


  // ==========================================================
  // 10. Apply study filters
  // ==========================================================

  function getFilteredStudies() {

    const studyValue = elements.studyFilter.value;

    const yearValue = elements.yearFilter.value;

    const viewValue = elements.viewFilter.value;

    return data.filter(function (study) {

      const matchesStudy =

        studyValue === "all" ||

        study.study === studyValue;

      const matchesYear =

        yearValue === "all" ||

        String(study.year) === yearValue;

      const matchesView =

        viewValue !== "small" ||

        study.n_participants <= smallStudyThreshold;

      return (

        matchesStudy &&

        matchesYear &&

        matchesView

      );

    });

  }


  // ==========================================================
  // 11. Update chart status
  // ==========================================================

  function updateChartStatus() {

    const count = visibleStudies.length;

    if (count === 0) {

      elements.chartStatus.textContent =
        "No publications match the current filters.";

      return;

    }

    const viewLabel =

      elements.viewFilter.value === "small"

        ? " · Small-study view"

        : "";

    elements.chartStatus.textContent =

      `Showing ${count} of ${data.length} ` +

      `research publications${viewLabel}`;

  }


  // ==========================================================
  // 12. Bubble size configuration
  //
  // Positive bubble area is proportional to the
  // percentage of participants with dementia.
  //
  // Zero values use a separate hollow marker.
  // ==========================================================

  function getBubbleDiameter() {

    return elements.chart.clientWidth < 600

      ? 56

      : 84;

  }


  function getSizeReference() {

    const maximumPercentage = Math.max(

      ...data.map(function (study) {

        return study.percent_dementia;

      })

    );

    const maximumDiameter = getBubbleDiameter();

    return (

      2 * maximumPercentage /

      Math.pow(maximumDiameter, 2)

    );

  }


  // ==========================================================
  // 13. Create Plotly bubble traces
  // ==========================================================

  function createBubbleTrace(study) {

    const isSelected =

      selectedStudy === study.id;

    const hasSelection =

      selectedStudy !== null;

    const isZero =

      study.percent_dementia === 0;

    const showLabels =

      elements.labelFilter.value === "show";

    const opacity =

      hasSelection && !isSelected

        ? 0.38

        : 0.88;

    let textPosition = "top center";

    if (study.year === 2024) {

      textPosition = "bottom right";

    }

    if (study.year === 2015) {

      textPosition = "top right";

    }

    if (study.year === 2022) {

      textPosition = "bottom left";

    }

    if (study.year === 2021) {

      textPosition = "top right";

    }

    const marker = {

      color: study.study_color,

      opacity: opacity,

      line: {

        color: isSelected

          ? "#e0f2fe"

          : study.study_color,

        width: isSelected ? 3 : 1.8

      }

    };

    if (isZero) {

      marker.size = 14;

      marker.symbol = "circle-open";

      marker.line.width = isSelected ? 3 : 2;

    } else {

      marker.size = [study.percent_dementia];

      marker.sizemode = "area";

      marker.sizeref = getSizeReference();

      marker.symbol = "circle";

    }

    return {

      type: "scatter",

      mode: showLabels

        ? "markers+text"

        : "markers",

      name: study.full_name,

      x: [study.n_participants],

      y: [study.dementia],

      text: [

        `${study.study}.<br>${study.year}`

      ],

      textposition: textPosition,

      textfont: {

        family: "Inter, Arial, sans-serif",

        size: 11,

        color: isSelected

          ? "#ffffff"

          : "#cbd5e1"

      },

      marker: marker,

      customdata: [[

        study.id,

        study.year,

        study.n_participants,

        study.dementia,

        study.percent_dementia_label

      ]],

      hovertemplate:

        `<b>${study.full_name}</b><br>` +

        "<br>" +

        "Total participants: %{customdata[2]:,}<br>" +

        "Participants with dementia: " +

        "%{customdata[3]:,}<br>" +

        "Dementia percentage: " +

        "%{customdata[4]:.2f}%" +

        "<extra></extra>",

      hoverlabel: {

        bgcolor: "#192334",

        bordercolor: study.study_color,

        font: {

          family: "Inter, Arial, sans-serif",

          size: 13,

          color: "#f1f5f9"

        },

        align: "left"

      },

      showlegend: false,

      cliponaxis: false

    };

  }


  // ==========================================================
  // 14. Create reference line
  //
  // The diagonal represents a population where
  // 100% of participants have dementia.
  // ==========================================================

  function createReferenceLine(maximum) {

    return {

      type: "scatter",

      mode: "lines",

      x: [0, maximum],

      y: [0, maximum],

      line: {

        color: "rgba(148, 163, 184, 0.28)",

        width: 1.4,

        dash: "dot"

      },

      hoverinfo: "skip",

      showlegend: false,

      name: "100% dementia reference"

    };

  }


  // ==========================================================
  // 15. Create chart layout
  // ==========================================================

  function createLayout() {

    const isSmallView =

      elements.viewFilter.value === "small";

    const isMobile =

      elements.chart.clientWidth < 600;

    const xRange = isSmallView

      ? [-35, 350]

      : [-100, 1350];

    const yRange = isSmallView

      ? [-35, 350]

      : [-100, 1250];

    const annotations = [];

    if (visibleStudies.length > 0) {

      const referencePosition =

        isSmallView ? 270 : 850;

      annotations.push({

        x: referencePosition,

        y: referencePosition,

        xref: "x",

        yref: "y",

        text: "100% dementia reference",

        showarrow: false,

        yshift: 13,

        font: {

          size: isMobile ? 9 : 11,

          color: "#8492a6"

        },

        bgcolor: theme.background,

        borderpad: 3

      });

    }

    if (visibleStudies.length === 0) {

      annotations.push({

        x: 0.5,

        y: 0.5,

        xref: "paper",

        yref: "paper",

        text:

          "<b>No matching publications</b><br>" +

          "Change the filters or select Reset filters.",

        showarrow: false,

        align: "center",

        font: {

          size: 15,

          color: theme.muted

        },

        bgcolor: theme.background,

        borderpad: 15

      });

    }

    return {

      autosize: true,

      paper_bgcolor: "rgba(0,0,0,0)",

      plot_bgcolor: theme.background,

      font: {

        family: "Inter, Arial, sans-serif",

        color: theme.text,

        size: 12

      },

      margin: {

        l: isMobile ? 65 : 90,

        r: isMobile ? 25 : 45,

        t: 55,

        b: 75

      },

      title: {

        text: isSmallView

          ? "Small-study population comparison"

          : "Study population comparison",

        x: 0.5,

        xanchor: "center",

        font: {

          size: isMobile ? 13 : 16,

          color: theme.text

        }

      },

      xaxis: {

        title: {

          text: "Total participants",

          standoff: 18,

          font: {

            size: 13,

            color: theme.text

          }

        },

        range: xRange,

        tickmode: "linear",

        tick0: 0,

        dtick: isSmallView ? 50 : 200,

        tickformat: ",d",

        tickfont: {

          size: 11,

          color: theme.muted

        },

        gridcolor: theme.grid,

        gridwidth: 1,

        zeroline: true,

        zerolinecolor: theme.border,

        zerolinewidth: 1,

        showline: true,

        linecolor: theme.border,

        linewidth: 1,

        ticks: "outside",

        tickcolor: theme.border,

        fixedrange: false,

        automargin: true

      },

      yaxis: {

        title: {

          text: "Participants with dementia",

          standoff: 15,

          font: {

            size: 13,

            color: theme.text

          }

        },

        range: yRange,

        tickmode: "linear",

        tick0: 0,

        dtick: isSmallView ? 50 : 200,

        tickformat: ",d",

        tickfont: {

          size: 11,

          color: theme.muted

        },

        gridcolor: theme.grid,

        gridwidth: 1,

        zeroline: true,

        zerolinecolor: theme.border,

        zerolinewidth: 1,

        showline: true,

        linecolor: theme.border,

        linewidth: 1,

        ticks: "outside",

        tickcolor: theme.border,

        fixedrange: false,

        automargin: true

      },

      annotations: annotations,

      hovermode: "closest",

      hoverdistance: 20,

      dragmode: "zoom",

      showlegend: false,

      uirevision:

        `bubble-view-${elements.viewFilter.value}`

    };

  }


  // ==========================================================
  // 16. Plotly configuration
  // ==========================================================

  const chartConfig = {

    responsive: true,

    displaylogo: false,

    displayModeBar: true,

    scrollZoom: false,

    doubleClick: "reset",

    modeBarButtonsToRemove: [

      "select2d",

      "lasso2d",

      "autoScale2d",

      "toggleSpikelines"

    ],

    toImageButtonOptions: {

      format: "png",

      filename: "assistive-robot-study-populations",

      width: 1400,

      height: 850,

      scale: 2

    }

  };


  // ==========================================================
  // 17. Render or update bubble graph
  // ==========================================================

  async function renderChart() {

    const traces = [];

    const isSmallView =

      elements.viewFilter.value === "small";

    if (visibleStudies.length > 0) {

      traces.push(

        createReferenceLine(

          isSmallView ? 350 : 1250

        )

      );

    }

    // Draw larger bubbles first so smaller
    // bubbles remain accessible in overlapping areas.

    const drawingOrder = [...visibleStudies].sort(

      function (a, b) {

        if (a.id === selectedStudy) {

          return 1;

        }

        if (b.id === selectedStudy) {

          return -1;

        }

        return (

          b.percent_dementia -

          a.percent_dementia

        );

      }

    );

    drawingOrder.forEach(function (study) {

      traces.push(createBubbleTrace(study));

    });

    const layout = createLayout();

    if (!chartInitialized) {

      await Plotly.newPlot(

        elements.chart,

        traces,

        layout,

        chartConfig

      );

      chartInitialized = true;

      bindChartEvents();

    } else {

      await Plotly.react(

        elements.chart,

        traces,

        layout,

        chartConfig

      );

    }

  }


  // ==========================================================
  // 18. Queue chart updates
  //
  // Prevent overlapping Plotly render operations
  // when users change controls quickly.
  // ==========================================================

  function queueChartRender() {

    renderQueue = renderQueue

      .catch(function (error) {

        console.error(

          "Previous chart render failed:",

          error

        );

      })

      .then(function () {

        return renderChart();

      })

      .catch(function (error) {

        console.error(

          "Bubble graph rendering failed:",

          error

        );

        elements.chartStatus.textContent =

          "Unable to render the graph. Please refresh.";

      });

    return renderQueue;

  }


  // ==========================================================
  // 19. Build interactive study legend
  // ==========================================================

  function renderLegend() {

    elements.studyLegend.innerHTML = "";

    if (visibleStudies.length === 0) {

      return;

    }

    visibleStudies.forEach(function (study) {

      const button = document.createElement("button");

      button.type = "button";

      button.className = "bg-legend-item";

      button.style.setProperty(

        "--study-color",

        study.study_color

      );

      button.setAttribute(

        "aria-pressed",

        String(selectedStudy === study.id)

      );

      button.title =

        `Select ${study.full_name}`;

      if (selectedStudy === study.id) {

        button.classList.add("is-active");

      } else if (selectedStudy !== null) {

        button.classList.add("is-muted");

      }

      const dot = document.createElement("span");

      dot.className = "bg-legend-dot";

      dot.setAttribute("aria-hidden", "true");

      if (study.percent_dementia === 0) {

        dot.style.background = "transparent";

        dot.style.border =

          `2px solid ${study.study_color}`;

      }

      const label = document.createElement("span");

      label.textContent =

        `${study.study}. (${study.year})`;

      button.appendChild(dot);

      button.appendChild(label);

      button.addEventListener("click", function () {

        if (selectedStudy === study.id) {

          selectStudy(null);

        } else {

          selectStudy(study.id);

        }

      });

      elements.studyLegend.appendChild(button);

    });

  }


  // ==========================================================
  // 20. Populate selected-study dropdown
  // ==========================================================

  function updateStudyDropdown() {

    elements.studySelect.innerHTML = "";

    const placeholder = document.createElement("option");

    placeholder.value = "";

    placeholder.textContent =

      visibleStudies.length > 0

        ? "Choose a visible study"

        : "No matching publications";

    elements.studySelect.appendChild(placeholder);

    visibleStudies.forEach(function (study) {

      const option = document.createElement("option");

      option.value = study.id;

      option.textContent = study.full_name;

      elements.studySelect.appendChild(option);

    });

    elements.studySelect.disabled =

      visibleStudies.length === 0;

    elements.studySelect.value =

      selectedStudy || "";

  }


  // ==========================================================
  // 21. Render selected study details
  // ==========================================================

  function renderStudyDetails() {

    const study = findStudy(selectedStudy);

    if (!study) {

      elements.detailsPanel.classList.remove(

        "is-selected"

      );

      elements.studyDetails.innerHTML = `

        <p>

          Select a bubble, study name, or publication

          from the dropdown to explore its participant

          counts and dementia percentage.

        </p>

      `;

      return;

    }

    elements.detailsPanel.classList.add(

      "is-selected"

    );

    const percentage =

      formatPercent(study.percent_dementia);

    const interpretation =

      study.dementia === 0

        ? `

          The original project dataset records

          zero participants with dementia for

          this publication. This does not indicate

          that assistive robots were ineffective.

        `

        : `

          ${formatNumber(study.dementia)} of the

          ${formatNumber(study.n_participants)}

          participants recorded for this publication

          are classified as participants with dementia,

          representing ${percentage} of the recorded

          population.

        `;

    elements.studyDetails.innerHTML = `

      <div class="bg-study-name"
           style="color:${study.study_color};">

        ${study.study}.

      </div>

      <div class="bg-study-year">

        Publication year: ${study.year}

      </div>

      <div class="bg-detail-grid">

        <div class="bg-detail-stat">

          <span class="bg-detail-label">

            Total participants

          </span>

          <span class="bg-detail-value">

            ${formatNumber(study.n_participants)}

          </span>

        </div>

        <div class="bg-detail-stat">

          <span class="bg-detail-label">

            Participants with dementia

          </span>

          <span class="bg-detail-value">

            ${formatNumber(study.dementia)}

          </span>

        </div>

        <div class="bg-detail-stat">

          <span class="bg-detail-label">

            Dementia percentage

          </span>

          <span class="bg-detail-value"
                style="color:${study.study_color};">

            ${percentage}

          </span>

        </div>

      </div>

      <div style="
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:12px;
        font-size:12px;
        color:#a0aec0;
      ">

        <span>

          Recorded dementia representation

        </span>

        <strong style="color:${study.study_color};">

          ${percentage}

        </strong>

      </div>

      <div class="bg-detail-progress"
           role="progressbar"
           aria-label="Dementia percentage"
           aria-valuemin="0"
           aria-valuemax="100"
           aria-valuenow="${study.percent_dementia_label}">

        <div class="bg-detail-progress-fill"
             style="
               width:${study.percent_dementia}%;
               background:linear-gradient(
                 90deg,
                 ${hexToRgba(study.study_color, 0.6)},
                 ${study.study_color}
               );
             ">

        </div>

      </div>

      <p style="
        margin:16px 0 0;
        line-height:1.7;
        color:#c5d0df;
      ">

        ${interpretation}

      </p>

      <p style="
        margin:12px 0 0;
        font-size:12px;
        color:#94a3b8;
      ">

        Source: ${study.full_name},

        as represented in the original project dataset.

      </p>

    `;

  }


  // ==========================================================
  // 22. Select or deselect a publication
  // ==========================================================

  function selectStudy(id) {

    if (id === null || id === "") {

      selectedStudy = null;

    } else {

      const isVisible = visibleStudies.some(

        function (study) {

          return study.id === String(id);

        }

      );

      if (!isVisible) {

        return;

      }

      selectedStudy = String(id);

    }

    elements.studySelect.value =

      selectedStudy || "";

    renderStudyDetails();

    renderLegend();

    queueChartRender();

  }


  // ==========================================================
  // 23. Create percentage comparison summary
  //
  // The summary always represents all five
  // publications, independent of graph filters.
  // ==========================================================

  function renderSummary() {

    elements.summaryList.innerHTML = "";

    const summaryData = [...data].sort(

      function (a, b) {

        return (

          b.percent_dementia -

          a.percent_dementia

        );

      }

    );

    summaryData.forEach(function (study) {

      const row = document.createElement("div");

      row.className = "bg-summary-row";

      row.style.setProperty(

        "--study-color",

        study.study_color

      );

      row.innerHTML = `

        <div class="bg-summary-label">

          <span style="
            display:flex;
            align-items:center;
            flex-wrap:wrap;
            gap:8px;
          ">

            <span style="
              display:inline-block;
              width:9px;
              height:9px;
              border-radius:50%;
              background:${study.study_color};
              flex-shrink:0;
            "></span>

            <strong>

              ${study.full_name}

            </strong>

            <span style="
              color:#94a3b8;
              font-size:12px;
            ">

              ${formatNumber(study.dementia)}

              /

              ${formatNumber(study.n_participants)}

            </span>

          </span>

          <span class="bg-summary-percent">

            ${formatPercent(study.percent_dementia)}

          </span>

        </div>

        <div class="bg-bar-track"
             role="progressbar"
             aria-label="${study.full_name} dementia percentage"
             aria-valuemin="0"
             aria-valuemax="100"
             aria-valuenow="${study.percent_dementia_label}">

          <div class="bg-bar-fill"
               style="width:${study.percent_dementia}%;">

          </div>

        </div>

      `;

      elements.summaryList.appendChild(row);

    });

  }


  // ==========================================================
  // 24. Apply filters and refresh dashboard
  // ==========================================================

  function applyFilters() {

    visibleStudies = getFilteredStudies();

    if (selectedStudy !== null) {

      const selectionStillVisible =

        visibleStudies.some(function (study) {

          return study.id === selectedStudy;

        });

      if (!selectionStillVisible) {

        selectedStudy = null;

      }

    }

    updateChartStatus();

    updateStudyDropdown();

    renderLegend();

    renderStudyDetails();

    queueChartRender();

  }


  // ==========================================================
  // 25. Reset all filters
  // ==========================================================

  async function resetFilters() {

    elements.studyFilter.value = "all";

    elements.yearFilter.value = "all";

    elements.viewFilter.value = "full";

    elements.labelFilter.value = "show";

    selectedStudy = null;

    applyFilters();

    await renderQueue;

    if (chartInitialized) {

      const layout = createLayout();

      await Plotly.relayout(elements.chart, {

        "xaxis.range": layout.xaxis.range,

        "yaxis.range": layout.yaxis.range

      });

    }

  }


  // ==========================================================
  // 26. Download graph as PNG
  // ==========================================================

  async function downloadChart() {

    if (visibleStudies.length === 0) {

      elements.chartStatus.textContent =

        "Select at least one publication before downloading.";

      return;

    }

    const originalContent =

      elements.downloadButton.innerHTML;

    elements.downloadButton.disabled = true;

    elements.downloadButton.textContent =

      "Preparing PNG...";

    try {

      await renderQueue;

      if (!chartInitialized) {

        throw new Error("Chart is not initialized.");

      }

      // Create a temporary export chart with an opaque
      // background for better readability in PNG files.

      const exportContainer =

        document.createElement("div");

      exportContainer.style.position = "fixed";

      exportContainer.style.left = "-10000px";

      exportContainer.style.top = "0";

      exportContainer.style.width = "1400px";

      exportContainer.style.height = "850px";

      document.body.appendChild(exportContainer);

      try {

        const exportLayout = {

          ...elements.chart.layout,

          paper_bgcolor: theme.background,

          plot_bgcolor: theme.background,

          autosize: false,

          width: 1400,

          height: 850

        };

        await Plotly.newPlot(

          exportContainer,

          elements.chart.data,

          exportLayout,

          {

            staticPlot: true,

            displayModeBar: false,

            displaylogo: false

          }

        );

        await Plotly.downloadImage(

          exportContainer,

          {

            format: "png",

            filename: "assistive-robot-study-populations",

            width: 1400,

            height: 850,

            scale: 2

          }

        );

      } finally {

        Plotly.purge(exportContainer);

        exportContainer.remove();

      }

    } catch (error) {

      console.error(

        "PNG export failed:",

        error

      );

      elements.chartStatus.textContent =

        "PNG export failed. Please try again.";

    } finally {

      elements.downloadButton.disabled = false;

      elements.downloadButton.innerHTML =

        originalContent;

    }

  }


  // ==========================================================
  // 27. Bind interactive Plotly events
  // ==========================================================

  function bindChartEvents() {

    elements.chart.on(

      "plotly_click",

      function (event) {

        if (

          !event ||

          !event.points ||

          event.points.length === 0

        ) {

          return;

        }

        const point = event.points[0];

        if (

          !point.customdata ||

          point.customdata.length === 0

        ) {

          return;

        }

        const id = String(point.customdata[0]);

        if (selectedStudy === id) {

          selectStudy(null);

        } else {

          selectStudy(id);

        }

      }

    );

    elements.chart.on(

      "plotly_hover",

      function (event) {

        if (

          event.points &&

          event.points[0] &&

          event.points[0].customdata

        ) {

          elements.chart.style.cursor = "pointer";

        }

      }

    );

    elements.chart.on(

      "plotly_unhover",

      function () {

        elements.chart.style.cursor = "";

      }

    );

  }


  // ==========================================================
  // 28. Bind dashboard control events
  // ==========================================================

  elements.studyFilter.addEventListener(

    "change",

    function () {

      // Avoid conflicting study and year selections.

      if (elements.studyFilter.value !== "all") {

        elements.yearFilter.value = "all";

      }

      applyFilters();

    }

  );


  elements.yearFilter.addEventListener(

    "change",

    function () {

      if (elements.yearFilter.value !== "all") {

        elements.studyFilter.value = "all";

      }

      applyFilters();

    }

  );


  elements.viewFilter.addEventListener(

    "change",

    function () {

      applyFilters();

    }

  );


  elements.labelFilter.addEventListener(

    "change",

    function () {

      queueChartRender();

    }

  );


  elements.studySelect.addEventListener(

    "change",

    function () {

      selectStudy(

        elements.studySelect.value || null

      );

    }

  );


  elements.resetButton.addEventListener(

    "click",

    function () {

      resetFilters().catch(function (error) {

        console.error("Reset failed:", error);

      });

    }

  );


  elements.downloadButton.addEventListener(

    "click",

    downloadChart

  );


  // ==========================================================
  // 29. Responsive chart updates
  // ==========================================================

  let resizeTimer;

  window.addEventListener("resize", function () {

    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(function () {

      if (chartInitialized) {

        queueChartRender();

      }

    }, 180);

  });


  // ==========================================================
  // 30. Initialize dashboard
  // ==========================================================

  function initializeDashboard() {

    updateKPIs();

    renderSummary();

    applyFilters();

    console.info(

      "Interactive Bubble Graph initialized.",

      {

        publications: data.length,

        totalParticipants: data.reduce(

          function (sum, study) {

            return sum + study.n_participants;

          },

          0

        ),

        totalDementia: data.reduce(

          function (sum, study) {

            return sum + study.dementia;

          },

          0

        )

      }

    );

  }

  initializeDashboard();

});
