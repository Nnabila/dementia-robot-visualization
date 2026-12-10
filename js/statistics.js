
// ============================================================
// STATISTICS PAGE
// Interactive research charts, source navigation,
// percentage views, tooltips, and chart downloads.
// ============================================================

(() => {
  "use strict";

  // ==========================================================
  // 1. RESEARCH DATA
  // ==========================================================

  const sources = [
    {
      id: "source-1",
      short: "Source 1",
      label: "Yu and colleagues (2022)",
      author: "Yu et al.",
      color: "#d62728",
      displayColor: "#f87171",
      participants: 1148,
      dementia: 1064,
    },
    {
      id: "source-2",
      short: "Source 2",
      label: "Koh and colleagues (2021)",
      author: "Koh et al.",
      color: "#2ca02c",
      displayColor: "#34d399",
      participants: 290,
      dementia: 21,
    },
    {
      id: "source-3",
      short: "Source 3",
      label: "Rigaud and colleagues (2024)",
      author: "Rigaud et al.",
      color: "#9467bd",
      displayColor: "#a78bfa",
      participants: 20,
      dementia: 0,
    },
    {
      id: "source-4",
      short: "Source 4",
      label: "Jones and colleagues (2018)",
      author: "Jones et al.",
      color: "#ff7f0e",
      displayColor: "#fb923c",
      participants: 123,
      dementia: 123,
    },
    {
      id: "source-5",
      short: "Source 5",
      label: "Gustafsson and colleagues (2015)",
      author: "Gustafsson et al.",
      color: "#1f77b4",
      displayColor: "#60a5fa",
      participants: 18,
      dementia: 4,
    },
  ];

  const matrixRows = [
    {
      name: "Mood and feelings",
      count: 7,
      color: "#60a5fa",
    },
    {
      name: "Talking with others",
      count: 6,
      color: "#a78bfa",
    },
    {
      name: "Companionship",
      count: 3,
      color: "#22d3ee",
    },
    {
      name: "Overall well-being",
      count: 1,
      color: "#34d399",
    },
  ];

  const totalMatrixStudies = 9;

  // ==========================================================
  // 2. THEME AND CHART SETTINGS
  // ==========================================================

  const theme = {
    background: "#10141e",
    panel: "#16171f",
    border: "#283244",
    grid: "#283547",
    text: "#e2e8f0",
    muted: "#a5b4c8",
    blue: "#60a5fa",
    purple: "#a78bfa",
    cyan: "#22d3ee",
    green: "#34d399",
  };

  const state = {
    participantMode: "count",
  };

  const formatNumber = d3.format(",");

  const formatPercentage = d3.format(".1f");

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const animationDuration = reduceMotion ? 0 : 750;

  let resizeTimer;

  // ==========================================================
  // 3. INITIALIZE PAGE
  // ==========================================================

  function initialize() {
    injectChartStyles();
    drawJumpNav();
    createParticipantControls();
    createMatrixControls();
    drawParticipantChart();
    drawMatrixBars();
    wireSectionReveal();
    wireResponsiveCharts();
    wireTooltipDismissal();
  }

  // ==========================================================
  // 4. ADD CHART-SPECIFIC CSS
  // ==========================================================

  function injectChartStyles() {
    if (document.getElementById("statistics-chart-styles")) {
      return;
    }

    const style = document.createElement("style");

    style.id = "statistics-chart-styles";

    style.textContent = `
      .stats-chart-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
        margin-bottom: 20px;
      }

      .stats-chart-toggle {
        display: inline-flex;
        flex-wrap: wrap;
        gap: 4px;
        padding: 4px;
        background: #151b27;
        border: 1px solid #2b374a;
        border-radius: 10px;
      }

      .stats-chart-button {
        appearance: none;
        border: 1px solid transparent;
        background: transparent;
        color: #a5b4c8;
        padding: 9px 14px;
        border-radius: 7px;
        font-size: 12px;
        font-weight: 600;
        font-family: inherit;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .stats-chart-button:hover {
        color: #f1f5f9;
        background: #202b3d;
      }

      .stats-chart-button.is-active {
        background: #233a5b;
        color: #bfdbfe;
        border-color: #3c5d86;
      }

      .stats-download-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        padding: 9px 13px;
        border: 1px solid #344762;
        border-radius: 9px;
        background: #192434;
        color: #93c5fd;
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .stats-download-button:hover {
        background: #263b58;
        border-color: #60a5fa;
        color: #f1f5f9;
      }

      .stats-download-button svg {
        width: 15px;
        height: 15px;
      }

      .stats-chart-button:focus-visible,
      .stats-download-button:focus-visible {
        outline: 2px solid #60a5fa;
        outline-offset: 3px;
      }

      .stats-chart-caption {
        margin: 14px 0 0 !important;
        color: #a5b4c8 !important;
        font-size: 12px !important;
        line-height: 1.7 !important;
      }

      .stats-interactive-bar {
        cursor: pointer;
        outline: none;
        transition: filter 0.2s ease;
      }

      .stats-interactive-bar:hover,
      .stats-interactive-bar:focus-visible {
        filter: brightness(1.25);
        stroke: #ffffff;
        stroke-width: 1.5px;
      }

      .stats-bar-value {
        font-size: 12px;
        font-weight: 700;
        pointer-events: none;
      }

      .stats-tooltip-heading {
        color: #bfdbfe;
        font-size: 13px;
        font-weight: 700;
        margin-bottom: 8px;
      }

      .stats-tooltip-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 20px;
        margin: 5px 0;
      }

      .stats-tooltip-row span {
        color: #b8c5d8;
      }

      .stats-tooltip-row strong {
        color: #f1f5f9;
      }

      .stats-tooltip-divider {
        height: 1px;
        background: #3b4a60;
        margin: 8px 0;
      }

      .stats-tooltip-highlight {
        color: #93c5fd;
        font-weight: 700;
        margin-top: 7px;
      }

      #participant-chart,
      #matrix-bars {
        overflow-x: auto;
        scrollbar-width: thin;
      }

      #participant-chart svg,
      #matrix-bars svg {
        display: block;
        width: 100%;
        height: auto;
      }

      @media (max-width: 640px) {
        .stats-chart-toolbar {
          align-items: stretch;
          flex-direction: column;
        }

        .stats-chart-toggle {
          width: 100%;
        }

        .stats-chart-button {
          flex: 1;
          padding: 10px 8px;
          font-size: 11px;
        }

        .stats-download-button {
          align-self: flex-start;
        }

        #participant-chart svg {
          min-width: 540px;
          max-width: none;
        }

        #matrix-bars svg {
          min-width: 300px;
          max-width: none;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .stats-chart-button,
        .stats-download-button,
        .stats-interactive-bar {
          transition: none;
        }
      }
    `;

    document.head.appendChild(style);
  }

  // ==========================================================
  // 5. HELPER FUNCTIONS
  // ==========================================================

  function getDementiaPercentage(source) {
    if (!source.participants) return 0;

    return (source.dementia / source.participants) * 100;
  }

  function getTooltip() {
    return d3.select("#stats-tooltip");
  }

  function hideTooltip() {
    getTooltip().style("opacity", 0);
  }

  function showTooltip(event, html) {
    const tooltip = getTooltip();

    if (tooltip.empty()) return;

    tooltip
      .html(html)
      .style("opacity", 1);

    const node = tooltip.node();

    const tooltipWidth = node.offsetWidth;
    const tooltipHeight = node.offsetHeight;

    let clientX = event.clientX;
    let clientY = event.clientY;

    // Support keyboard-focused chart elements.
    if (!Number.isFinite(clientX) ||
        !Number.isFinite(clientY)) {

      const rect = event.currentTarget.getBoundingClientRect();

      clientX = rect.left + rect.width / 2;
      clientY = rect.top + rect.height / 2;
    }

    let left = clientX + 16;
    let top = clientY - 12;

    // Keep tooltip inside the browser window.
    if (left + tooltipWidth > window.innerWidth - 12) {
      left = clientX - tooltipWidth - 16;
    }

    if (top + tooltipHeight > window.innerHeight - 12) {
      top = window.innerHeight - tooltipHeight - 12;
    }

    left = Math.max(12, left);
    top = Math.max(12, top);

    tooltip
      .style("left", `${left}px`)
      .style("top", `${top}px`);
  }

  function participantTooltip(source, kind = "") {
    const percentage = getDementiaPercentage(source);

    const otherParticipants =
      source.participants - source.dementia;

    return `
      <div class="stats-tooltip-heading">
        ${source.label}
      </div>

      <div class="stats-tooltip-row">
        <span>Total participants</span>
        <strong>${formatNumber(source.participants)}</strong>
      </div>

      <div class="stats-tooltip-row">
        <span>With dementia</span>
        <strong>${formatNumber(source.dementia)}</strong>
      </div>

      <div class="stats-tooltip-row">
        <span>Other participants</span>
        <strong>${formatNumber(otherParticipants)}</strong>
      </div>

      <div class="stats-tooltip-divider"></div>

      <div class="stats-tooltip-highlight">
        ${formatPercentage(percentage)}% with dementia
      </div>

      ${kind ? `
        <div style="margin-top:7px;color:#a5b4c8;">
          ${kind}
        </div>
      ` : ""}
    `;
  }

  function matrixTooltip(row) {
    const percentage =
      (row.count / totalMatrixStudies) * 100;

    return `
      <div class="stats-tooltip-heading">
        ${row.name}
      </div>

      <div class="stats-tooltip-row">
        <span>Studies reporting benefit</span>
        <strong>${row.count}</strong>
      </div>

      <div class="stats-tooltip-row">
        <span>Total studies</span>
        <strong>${totalMatrixStudies}</strong>
      </div>

      <div class="stats-tooltip-divider"></div>

      <div class="stats-tooltip-highlight">
        ${formatPercentage(percentage)}% of studies
      </div>

      <div style="margin-top:8px;color:#a5b4c8;">
        Source: Koh et al. (2021), Table 2
      </div>
    `;
  }

  // ==========================================================
  // 6. SOURCE JUMP NAVIGATION
  // ==========================================================

  function drawJumpNav() {
    const nav = d3.select("#source-jump");

    if (nav.empty()) return;

    nav.selectAll("a")
      .data(sources, d => d.id)
      .join("a")
      .attr("href", d => `#${d.id}`)
      .attr("class", "stats-jump-link")
      .style("--jump-color", d => d.displayColor)
      .attr("aria-label", d => `Jump to ${d.label}`)
      .html(d => `
        <span>${d.short}</span>
        <strong>${d.label}</strong>
      `)
      .on("click", (event, d) => {
        setActiveSource(d.id);
      });
  }

  function setActiveSource(sourceId) {
    const links = document.querySelectorAll(
      ".stats-jump-link"
    );

    links.forEach(link => {
      const isActive =
        link.getAttribute("href") === `#${sourceId}`;

      link.classList.toggle("is-active", isActive);

      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  // ==========================================================
  // 7. DOWNLOAD BUTTON ICON
  // ==========================================================

  function downloadIcon() {
    return `
      <svg viewBox="0 0 24 24"
           fill="none"
           stroke="currentColor"
           stroke-width="1.8"
           stroke-linecap="round"
           stroke-linejoin="round"
           aria-hidden="true">
        <path d="M12 3v12"></path>
        <path d="m7 10 5 5 5-5"></path>
        <path d="M4 17v4h16v-4"></path>
      </svg>
    `;
  }

  // ==========================================================
  // 8. PARTICIPANT CHART CONTROLS
  // ==========================================================

  function createParticipantControls() {
    const host = document.getElementById(
      "participant-chart"
    );

    if (!host) return;

    if (document.getElementById("participant-toolbar")) {
      return;
    }

    const toolbar = document.createElement("div");

    toolbar.id = "participant-toolbar";
    toolbar.className = "stats-chart-toolbar";

    toolbar.innerHTML = `
      <div class="stats-chart-toggle"
           role="group"
           aria-label="Participant chart display mode">

        <button
          type="button"
          class="stats-chart-button is-active"
          data-mode="count"
          aria-pressed="true">
          Participant Counts
        </button>

        <button
          type="button"
          class="stats-chart-button"
          data-mode="percentage"
          aria-pressed="false">
          Dementia Percentage
        </button>

      </div>

      <button
        type="button"
        class="stats-download-button"
        id="download-participant-chart"
        title="Download participant chart as SVG">

        ${downloadIcon()}
        Download SVG

      </button>
    `;

    host.before(toolbar);

    const caption = document.createElement("p");

    caption.id = "participant-chart-caption";
    caption.className = "stats-chart-caption";
    caption.setAttribute("aria-live", "polite");

    host.after(caption);

    const buttons = toolbar.querySelectorAll(
      "[data-mode]"
    );

    buttons.forEach(button => {
      button.addEventListener("click", () => {
        const mode = button.dataset.mode;

        if (state.participantMode === mode) return;

        state.participantMode = mode;

        buttons.forEach(item => {
          const isActive = item.dataset.mode === mode;

          item.classList.toggle("is-active", isActive);

          item.setAttribute(
            "aria-pressed",
            String(isActive)
          );
        });

        hideTooltip();

        drawParticipantChart();
      });
    });

    document
      .getElementById("download-participant-chart")
      .addEventListener("click", () => {
        const filename =
          state.participantMode === "count"
            ? "participant-counts.svg"
            : "dementia-percentage.svg";

        downloadChart("#participant-chart", filename);
      });
  }

  // ==========================================================
  // 9. MATRIX CHART CONTROLS
  // ==========================================================

  function createMatrixControls() {
    const host = document.getElementById("matrix-bars");

    if (!host) return;

    if (document.getElementById("matrix-toolbar")) {
      return;
    }

    const toolbar = document.createElement("div");

    toolbar.id = "matrix-toolbar";
    toolbar.className = "stats-chart-toolbar";

    toolbar.style.justifyContent = "flex-end";

    toolbar.innerHTML = `
      <button
        type="button"
        class="stats-download-button"
        id="download-matrix-chart"
        title="Download reported benefits chart as SVG">

        ${downloadIcon()}
        Download SVG

      </button>
    `;

    host.before(toolbar);

    const caption = document.createElement("p");

    caption.className = "stats-chart-caption";

    caption.textContent =
      "Each bar represents the number of studies reporting " +
      "a benefit out of nine reviewed studies. " +
      "These counts do not measure the size of the benefit.";

    host.after(caption);

    document
      .getElementById("download-matrix-chart")
      .addEventListener("click", () => {
        downloadChart(
          "#matrix-bars",
          "reported-robotic-pet-benefits.svg"
        );
      });
  }

  // ==========================================================
  // 10. CREATE BASE SVG
  // ==========================================================

  function createSVG(host, width, height, label) {
    d3.select(host)
      .selectAll("*")
      .interrupt()
      .remove();

    const svg = d3.select(host)
      .append("svg")
      .attr("xmlns", "http://www.w3.org/2000/svg")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("width", width)
      .attr("height", height)
      .attr("role", "img")
      .attr("aria-label", label)
      .style(
        "font-family",
        "system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
      );

    // Background is also included in downloaded SVG files.
    svg.append("rect")
      .attr("width", width)
      .attr("height", height)
      .attr("rx", 12)
      .attr("fill", theme.background);

    svg.append("title")
      .text(label);

    return svg;
  }

  // ==========================================================
  // 11. PARTICIPANT COMPARISON CHART
  // ==========================================================

  function drawParticipantChart() {
    const host = document.getElementById(
      "participant-chart"
    );

    if (!host) return;

    const isPercentage =
      state.participantMode === "percentage";

    const width = Math.max(540, host.clientWidth);

    const height = 390;

    const margin = {
      top: 48,
      right: 22,
      bottom: 108,
      left: 62,
    };

    const innerWidth =
      width - margin.left - margin.right;

    const innerHeight =
      height - margin.top - margin.bottom;

    const svg = createSVG(
      host,
      width,
      height,
      isPercentage
        ? "Percentage of counted participants with dementia by source"
        : "Total participants and participants with dementia by source"
    );

    // Chart heading.
    svg.append("text")
      .attr("x", margin.left)
      .attr("y", 23)
      .attr("fill", theme.text)
      .style("font-size", "14px")
      .style("font-weight", "700")
      .text(
        isPercentage
          ? "Dementia Percentage by Research Source"
          : "Participant Counts by Research Source"
      );

    const g = svg.append("g")
      .attr(
        "transform",
        `translate(${margin.left},${margin.top})`
      );

    // Main horizontal scale.
    const x0 = d3.scaleBand()
      .domain(sources.map(d => d.short))
      .range([0, innerWidth])
      .padding(0.25);

    // Secondary scale for grouped bars.
    const x1 = d3.scaleBand()
      .domain(["participants", "dementia"])
      .range([0, x0.bandwidth()])
      .padding(0.18);

    // Vertical scale.
    const y = d3.scaleLinear()
      .domain(
        isPercentage
          ? [0, 100]
          : [
              0,
              d3.max(sources, d => d.participants) * 1.16,
            ]
      )
      .range([innerHeight, 0]);

    if (!isPercentage) {
      y.nice();
    }

    // --------------------------------------------------------
    // Horizontal grid and Y-axis
    // --------------------------------------------------------

    const yAxis = g.append("g")
      .attr("class", "stats-axis")
      .call(
        d3.axisLeft(y)
          .ticks(5)
          .tickSize(-innerWidth)
          .tickFormat(
            isPercentage
              ? d => `${d}%`
              : d3.format(",d")
          )
      );

    yAxis.select(".domain").remove();

    yAxis.selectAll(".tick line")
      .attr("stroke", theme.grid)
      .attr("stroke-dasharray", "3,4");

    yAxis.selectAll("text")
      .attr("fill", theme.muted)
      .style("font-size", "11px");

    // Y-axis title.
    svg.append("text")
      .attr(
        "transform",
        `translate(15,${margin.top + innerHeight / 2}) rotate(-90)`
      )
      .attr("text-anchor", "middle")
      .attr("fill", theme.muted)
      .style("font-size", "11px")
      .text(
        isPercentage
          ? "Percentage with dementia"
          : "Number of participants"
      );

    // --------------------------------------------------------
    // X-axis
    // --------------------------------------------------------

    const xAxis = g.append("g")
      .attr("class", "stats-axis")
      .attr(
        "transform",
        `translate(0,${innerHeight})`
      )
      .call(
        d3.axisBottom(x0)
          .tickSize(0)
      );

    xAxis.select(".domain")
      .attr("stroke", theme.grid);

    xAxis.selectAll("text")
      .attr("fill", theme.text)
      .attr("dy", "1.5em")
      .style("font-size", "11px")
      .style("font-weight", "600");

    // Author names below source labels.
    g.selectAll(".source-author")
      .data(sources)
      .join("text")
      .attr("class", "source-author")
      .attr(
        "x",
        d => x0(d.short) + x0.bandwidth() / 2
      )
      .attr("y", innerHeight + 37)
      .attr("text-anchor", "middle")
      .attr("fill", theme.muted)
      .style("font-size", width < 650 ? "9px" : "11px")
      .text(d => d.author);

    // --------------------------------------------------------
    // Render selected chart mode
    // --------------------------------------------------------

    if (isPercentage) {
      renderPercentageBars(
        g,
        sources,
        x0,
        y,
        innerHeight
      );
    } else {
      renderParticipantBars(
        g,
        sources,
        x0,
        x1,
        y,
        innerHeight,
        width
      );
    }

    // --------------------------------------------------------
    // Legend
    // --------------------------------------------------------

    drawParticipantLegend(
      svg,
      width,
      height,
      margin,
      isPercentage
    );

    // --------------------------------------------------------
    // Dynamic chart explanation
    // --------------------------------------------------------

    const caption = document.getElementById(
      "participant-chart-caption"
    );

    if (caption) {
      caption.textContent = isPercentage
        ? "Percentage = participants with dementia divided " +
          "by the total participant count for each source. " +
          "This describes study populations, not treatment effectiveness."
        : "The lighter bar shows all counted participants. " +
          "The darker bar shows the subset with dementia. " +
          "Hover over or select a bar for detailed information.";
    }
  }

  // ==========================================================
  // 12. GROUPED PARTICIPANT BARS
  // ==========================================================

  function renderParticipantBars(
    g,
    data,
    x0,
    x1,
    y,
    innerHeight,
    width
  ) {
    const groups = g.selectAll(".source-group")
      .data(data, d => d.id)
      .join("g")
      .attr("class", "source-group")
      .attr(
        "transform",
        d => `translate(${x0(d.short)},0)`
      );

    const bars = groups.selectAll(".participant-bar")
      .data(source => [
        {
          key: "participants",
          value: source.participants,
          source,
          kind: "Total participants",
          color: d3.interpolateRgb(
            source.displayColor,
            "#ffffff"
          )(0.42),
        },
        {
          key: "dementia",
          value: source.dementia,
          source,
          kind: "Participants with dementia",
          color: source.color,
        },
      ])
      .join("rect")
      .attr(
        "class",
        "participant-bar stats-interactive-bar"
      )
      .attr("x", d => x1(d.key))
      .attr("y", innerHeight)
      .attr("width", x1.bandwidth())
      .attr("height", 0)
      .attr("rx", 4)
      .attr("fill", d => d.color)
      .attr("tabindex", 0)
      .attr(
        "aria-label",
        d =>
          `${d.source.label}: ${d.kind}, ` +
          `${formatNumber(d.value)}`
      )
      .on("pointerenter pointermove focus", (event, d) => {
        showTooltip(
          event,
          participantTooltip(d.source, d.kind)
        );
      })
      .on("pointerleave blur", hideTooltip)
      .on("click", (event, d) => {
        showTooltip(
          event,
          participantTooltip(d.source, d.kind)
        );
      });

    bars.transition()
      .duration(animationDuration)
      .delay((d, i) => reduceMotion ? 0 : i * 70)
      .ease(d3.easeCubicOut)
      .attr("y", d => y(d.value))
      .attr(
        "height",
        d => innerHeight - y(d.value)
      );

    // Exact value labels.
    const labels = groups.selectAll(".participant-value")
      .data(source => [
        {
          key: "participants",
          value: source.participants,
          source,
        },
        {
          key: "dementia",
          value: source.dementia,
          source,
        },
      ])
      .join("text")
      .attr(
        "class",
        "participant-value stats-bar-value"
      )
      .attr(
        "x",
        d => x1(d.key) + x1.bandwidth() / 2
      )
      .attr("y", d => y(d.value) - 8)
      .attr("text-anchor", "middle")
      .attr("fill", theme.text)
      .style("font-size", width < 700 ? "10px" : "12px")
      .style("font-weight", "700")
      .style("opacity", 0)
      .text(d => formatNumber(d.value));

    labels.transition()
      .duration(reduceMotion ? 0 : 350)
      .delay(animationDuration * 0.65)
      .style("opacity", 1);

    // Visible, interactive zero marker.
    groups.selectAll(".zero-marker")
      .data(source =>
        source.dementia === 0 ? [source] : []
      )
      .join("line")
      .attr("class", "zero-marker stats-interactive-bar")
      .attr("x1", x1("dementia") + 3)
      .attr(
        "x2",
        x1("dementia") + x1.bandwidth() - 3
      )
      .attr("y1", innerHeight)
      .attr("y2", innerHeight)
      .attr("stroke", d => d.displayColor)
      .attr("stroke-width", 3)
      .attr("stroke-linecap", "round")
      .attr("tabindex", 0)
      .attr(
        "aria-label",
        d => `${d.label}: zero participants with dementia`
      )
      .on("pointerenter pointermove focus click", (event, d) => {
        showTooltip(
          event,
          participantTooltip(d, "Participants with dementia")
        );
      })
      .on("pointerleave blur", hideTooltip);
  }

  // ==========================================================
  // 13. DEMENTIA PERCENTAGE BARS
  // ==========================================================

  function renderPercentageBars(
    g,
    data,
    x,
    y,
    innerHeight
  ) {
    const barWidth = Math.min(
      x.bandwidth() * 0.72,
      90
    );

    // Background tracks showing the 100% reference.
    g.selectAll(".percentage-track")
      .data(data)
      .join("rect")
      .attr("class", "percentage-track")
      .attr(
        "x",
        d =>
          x(d.short) +
          (x.bandwidth() - barWidth) / 2
      )
      .attr("y", 0)
      .attr("width", barWidth)
      .attr("height", innerHeight)
      .attr("rx", 6)
      .attr("fill", "#1b2433")
      .attr("stroke", "#2b374a");

    // Actual percentage bars.
    const bars = g.selectAll(".percentage-bar")
      .data(data)
      .join("rect")
      .attr(
        "class",
        "percentage-bar stats-interactive-bar"
      )
      .attr(
        "x",
        d =>
          x(d.short) +
          (x.bandwidth() - barWidth) / 2
      )
      .attr("y", innerHeight)
      .attr("width", barWidth)
      .attr("height", 0)
      .attr("rx", 6)
      .attr("fill", d => d.displayColor)
      .attr("tabindex", 0)
      .attr(
        "aria-label",
        d =>
          `${d.label}: ` +
          `${formatPercentage(getDementiaPercentage(d))}` +
          "% with dementia"
      )
      .on("pointerenter pointermove focus click", (event, d) => {
        showTooltip(
          event,
          participantTooltip(d)
        );
      })
      .on("pointerleave blur", hideTooltip);

    bars.transition()
      .duration(animationDuration)
      .delay((d, i) => reduceMotion ? 0 : i * 80)
      .ease(d3.easeCubicOut)
      .attr(
        "y",
        d => y(getDementiaPercentage(d))
      )
      .attr(
        "height",
        d =>
          innerHeight -
          y(getDementiaPercentage(d))
      );

    // Percentage labels.
    g.selectAll(".percentage-value")
      .data(data)
      .join("text")
      .attr(
        "class",
        "percentage-value stats-bar-value"
      )
      .attr(
        "x",
        d => x(d.short) + x.bandwidth() / 2
      )
      .attr(
        "y",
        d => y(getDementiaPercentage(d)) - 9
      )
      .attr("text-anchor", "middle")
      .attr("fill", theme.text)
      .style("font-size", "13px")
      .style("font-weight", "700")
      .style("opacity", 0)
      .text(
        d => `${formatPercentage(getDementiaPercentage(d))}%`
      )
      .transition()
      .duration(reduceMotion ? 0 : 350)
      .delay(animationDuration * 0.65)
      .style("opacity", 1);

    // Count labels inside or above the bars.
    g.selectAll(".percentage-count")
      .data(data)
      .join("text")
      .attr("class", "percentage-count")
      .attr(
        "x",
        d => x(d.short) + x.bandwidth() / 2
      )
      .attr("y", d => {
        const percentage = getDementiaPercentage(d);

        return percentage >= 20
          ? y(percentage) + 22
          : y(percentage) - 25;
      })
      .attr("text-anchor", "middle")
      .attr("fill", theme.text)
      .style("font-size", "10px")
      .style("font-weight", "600")
      .style("opacity", 0)
      .text(
        d =>
          `${formatNumber(d.dementia)}/` +
          `${formatNumber(d.participants)}`
      )
      .transition()
      .duration(reduceMotion ? 0 : 350)
      .delay(animationDuration)
      .style("opacity", 1);

    // Visible zero-percentage marker.
    g.selectAll(".percentage-zero")
      .data(data.filter(d => d.dementia === 0))
      .join("line")
      .attr(
        "class",
        "percentage-zero stats-interactive-bar"
      )
      .attr(
        "x1",
        d =>
          x(d.short) +
          (x.bandwidth() - barWidth) / 2 + 3
      )
      .attr(
        "x2",
        d =>
          x(d.short) +
          (x.bandwidth() + barWidth) / 2 - 3
      )
      .attr("y1", innerHeight)
      .attr("y2", innerHeight)
      .attr("stroke", d => d.displayColor)
      .attr("stroke-width", 3)
      .attr("stroke-linecap", "round")
      .attr("tabindex", 0)
      .attr(
        "aria-label",
        d => `${d.label}: zero percent with dementia`
      )
      .on("pointerenter pointermove focus click", (event, d) => {
        showTooltip(
          event,
          participantTooltip(d)
        );
      })
      .on("pointerleave blur", hideTooltip);
  }

  // ==========================================================
  // 14. PARTICIPANT CHART LEGEND
  // ==========================================================

  function drawParticipantLegend(
    svg,
    width,
    height,
    margin,
    isPercentage
  ) {
    const items = isPercentage
      ? [
          {
            label: "Participants with dementia (%)",
            color: "#60a5fa",
          },
          {
            label: "100% reference",
            color: "#1b2433",
          },
        ]
      : [
          {
            label: "Total participants (lighter)",
            color: "#c5d9f5",
          },
          {
            label: "With dementia (darker)",
            color: "#1f77b4",
          },
        ];

    const legend = svg.append("g")
      .attr(
        "transform",
        `translate(${margin.left},${height - 42})`
      );

    const availableWidth =
      width - margin.left - margin.right;

    const stackLegend = availableWidth < 560;

    items.forEach((item, i) => {
      const x = stackLegend
        ? 0
        : i * availableWidth / 2;

      const y = stackLegend
        ? i * 21
        : 0;

      const row = legend.append("g")
        .attr(
          "transform",
          `translate(${x},${y})`
        );

      row.append("rect")
        .attr("width", 12)
        .attr("height", 12)
        .attr("rx", 3)
        .attr("fill", item.color)
        .attr("stroke", "#52647d");

      row.append("text")
        .attr("x", 20)
        .attr("y", 10)
        .attr("fill", theme.muted)
        .style("font-size", "11px")
        .text(item.label);
    });
  }

  // ==========================================================
  // 15. REPORTED BENEFITS CHART
  // ==========================================================

  function drawMatrixBars() {
    const host = document.getElementById("matrix-bars");

    if (!host) return;

    const width = Math.max(300, host.clientWidth);

    const height = 320;

    const margin = {
      top: 34,
      right: 18,
      bottom: 28,
      left: 16,
    };

    const innerWidth =
      width - margin.left - margin.right;

    const innerHeight =
      height - margin.top - margin.bottom;

    const svg = createSVG(
      host,
      width,
      height,
      "Number of studies reporting each benefit out of nine studies"
    );

    const g = svg.append("g")
      .attr(
        "transform",
        `translate(${margin.left},${margin.top})`
      );

    svg.append("text")
      .attr("x", margin.left)
      .attr("y", 18)
      .attr("fill", theme.muted)
      .style("font-size", "11px")
      .text("Reported benefits across 9 studies");

    const rowHeight = innerHeight / matrixRows.length;

    const barHeight = 17;

    const x = d3.scaleLinear()
      .domain([0, totalMatrixStudies])
      .range([0, innerWidth]);

    const rows = g.selectAll(".matrix-row")
      .data(matrixRows)
      .join("g")
      .attr("class", "matrix-row")
      .attr(
        "transform",
        (d, i) => `translate(0,${i * rowHeight})`
      );

    // Outcome names.
    rows.append("text")
      .attr("x", 0)
      .attr("y", 0)
      .attr("fill", theme.text)
      .style("font-size", "12px")
      .style("font-weight", "600")
      .text(d => d.name);

    // Count labels.
    rows.append("text")
      .attr("x", innerWidth)
      .attr("y", 0)
      .attr("text-anchor", "end")
      .attr("fill", theme.text)
      .style("font-size", "12px")
      .style("font-weight", "700")
      .text(d => `${d.count}/${totalMatrixStudies}`);

    // Background tracks.
    rows.append("rect")
      .attr("x", 0)
      .attr("y", 12)
      .attr("width", innerWidth)
      .attr("height", barHeight)
      .attr("rx", 5)
      .attr("fill", "#1e293b");

    // Actual benefit bars.
    rows.append("rect")
      .attr(
        "class",
        "matrix-benefit-bar stats-interactive-bar"
      )
      .attr("x", 0)
      .attr("y", 12)
      .attr("width", 0)
      .attr("height", barHeight)
      .attr("rx", 5)
      .attr("fill", d => d.color)
      .attr("tabindex", 0)
      .attr(
        "aria-label",
        d =>
          `${d.name}: ${d.count} of ` +
          `${totalMatrixStudies} studies`
      )
      .on("pointerenter pointermove focus click", (event, d) => {
        showTooltip(
          event,
          matrixTooltip(d)
        );
      })
      .on("pointerleave blur", hideTooltip)
      .transition()
      .duration(animationDuration)
      .delay((d, i) => reduceMotion ? 0 : i * 100)
      .ease(d3.easeCubicOut)
      .attr("width", d => x(d.count));

    // Percentage labels below each bar.
    rows.append("text")
      .attr("x", 0)
      .attr("y", 43)
      .attr("fill", theme.muted)
      .style("font-size", "10px")
      .text(
        d =>
          `${formatPercentage(
            d.count / totalMatrixStudies * 100
          )}% of reviewed studies`
      );

    // Bottom axis.
    const axis = g.append("g")
      .attr("class", "stats-axis")
      .attr(
        "transform",
        `translate(0,${innerHeight})`
      )
      .call(
        d3.axisBottom(x)
          .tickValues([0, 3, 6, 9])
          .tickSize(4)
          .tickFormat(d3.format("d"))
      );

    axis.select(".domain")
      .attr("stroke", theme.grid);

    axis.selectAll(".tick line")
      .attr("stroke", theme.grid);

    axis.selectAll("text")
      .attr("fill", theme.muted)
      .style("font-size", "10px");
  }

  // ==========================================================
  // 16. DOWNLOAD CHART AS SVG
  // ==========================================================

  function downloadChart(selector, filename) {
    const original = document.querySelector(
      `${selector} svg`
    );

    if (!original) return;

    const clone = original.cloneNode(true);

    clone.setAttribute(
      "xmlns",
      "http://www.w3.org/2000/svg"
    );

    // Preserve computed styles so the downloaded SVG
    // looks similar to the chart displayed on the website.
    const originalElements = [
      original,
      ...original.querySelectorAll("*"),
    ];

    const clonedElements = [
      clone,
      ...clone.querySelectorAll("*"),
    ];

    const properties = [
      "fill",
      "fill-opacity",
      "stroke",
      "stroke-width",
      "stroke-opacity",
      "stroke-dasharray",
      "stroke-linecap",
      "stroke-linejoin",
      "font-family",
      "font-size",
      "font-weight",
      "text-anchor",
      "opacity",
    ];

    originalElements.forEach((element, index) => {
      const computed = window.getComputedStyle(element);

      const clonedElement = clonedElements[index];

      if (!clonedElement) return;

      properties.forEach(property => {
        const value = computed.getPropertyValue(property);

        if (value) {
          clonedElement.style.setProperty(
            property,
            value
          );
        }
      });
    });

    // Export without interactive hover effects.
    clone.querySelectorAll("*").forEach(element => {
      element.removeAttribute("tabindex");
      element.style.removeProperty("filter");
      element.style.removeProperty("cursor");
    });

    clone.style.removeProperty("min-width");
    clone.style.removeProperty("max-width");

    const viewBox = original.viewBox.baseVal;

    clone.setAttribute("width", viewBox.width);
    clone.setAttribute("height", viewBox.height);

    clone.style.width = `${viewBox.width}px`;
    clone.style.height = `${viewBox.height}px`;

    const serializer = new XMLSerializer();

    const svgContent =
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      serializer.serializeToString(clone);

    const blob = new Blob(
      [svgContent],
      {
        type: "image/svg+xml;charset=utf-8",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();

    link.remove();

    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  // ==========================================================
  // 17. ACTIVE SOURCE HIGHLIGHTING
  // ==========================================================

  function wireSectionReveal() {
    const sections = sources
      .map(source => document.getElementById(source.id))
      .filter(Boolean);

    if (!sections.length) return;

    let ticking = false;

    function updateActiveSection() {
      const header = document.querySelector(
        ".site-header"
      );

      const jumpNav = document.getElementById(
        "source-jump"
      );

      const headerHeight = header
        ? header.getBoundingClientRect().height
        : 0;

      const jumpIsSticky = jumpNav
        ? window.getComputedStyle(jumpNav).position === "sticky"
        : false;

      const jumpHeight = jumpNav && jumpIsSticky
        ? jumpNav.getBoundingClientRect().height
        : 0;

      const activationPoint =
        headerHeight + jumpHeight + 70;

      let activeSection = null;

      sections.forEach(section => {
        const rect = section.getBoundingClientRect();

        if (rect.top <= activationPoint) {
          activeSection = section;
        }
      });

      // Clear the highlight when above the first source.
      if (!activeSection) {
        setActiveSource("");
      } else {
        setActiveSource(activeSection.id);
      }

      ticking = false;
    }

    function onScroll() {
      if (ticking) return;

      ticking = true;

      window.requestAnimationFrame(
        updateActiveSection
      );
    }

    window.addEventListener(
      "scroll",
      onScroll,
      { passive: true }
    );

    window.addEventListener(
      "resize",
      onScroll
    );

    updateActiveSection();
  }

  // ==========================================================
  // 18. RESPONSIVE CHARTS
  // ==========================================================

  function wireResponsiveCharts() {
    const participantHost = document.getElementById(
      "participant-chart"
    );

    const matrixHost = document.getElementById(
      "matrix-bars"
    );

    let previousParticipantWidth =
      participantHost?.clientWidth || 0;

    let previousMatrixWidth =
      matrixHost?.clientWidth || 0;

    function redrawIfNeeded() {
      window.clearTimeout(resizeTimer);

      resizeTimer = window.setTimeout(() => {
        const participantWidth =
          participantHost?.clientWidth || 0;

        const matrixWidth =
          matrixHost?.clientWidth || 0;

        hideTooltip();

        if (
          Math.abs(
            participantWidth - previousParticipantWidth
          ) > 2
        ) {
          previousParticipantWidth = participantWidth;

          drawParticipantChart();
        }

        if (
          Math.abs(
            matrixWidth - previousMatrixWidth
          ) > 2
        ) {
          previousMatrixWidth = matrixWidth;

          drawMatrixBars();
        }
      }, 150);
    }

    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(
        redrawIfNeeded
      );

      if (participantHost) {
        observer.observe(participantHost);
      }

      if (matrixHost) {
        observer.observe(matrixHost);
      }
    } else {
      window.addEventListener(
        "resize",
        redrawIfNeeded
      );
    }
  }

  // ==========================================================
  // 19. TOOLTIP DISMISSAL
  // ==========================================================

  function wireTooltipDismissal() {
    window.addEventListener(
      "scroll",
      hideTooltip,
      { passive: true }
    );

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        hideTooltip();
      }
    });

    document.addEventListener("pointerdown", event => {
      if (
        !event.target.closest(".stats-interactive-bar")
      ) {
        hideTooltip();
      }
    });
  }

  // ==========================================================
  // 20. START
  // ==========================================================

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initialize,
      { once: true }
    );
  } else {
    initialize();
  }

})();
