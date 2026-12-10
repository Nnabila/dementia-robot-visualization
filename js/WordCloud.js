
export class WordCloud {

  constructor(containerSelector, options = {}) {

    this.container = typeof containerSelector === "string"
      ? document.querySelector(containerSelector)
      : containerSelector;

    if (!this.container) {
      throw new Error(`Container "${containerSelector}" not found.`);
    }

    /* =========================================
       Word Cloud configuration
    ========================================= */

    this.config = {

      file1: options.file1 || "file1.txt",
      file2: options.file2 || "file2.txt",
      file3: options.file3 || "file3.txt",
      file4: options.file4 || "file4.txt",
      file5: options.file5 || "file5.txt",

      label1: options.label1 || "File 1 Only",
      label2: options.label2 || "File 2 Only",
      label3: options.label3 || "File 3 Only",
      label4: options.label4 || "File 4 Only",
      label5: options.label5 || "File 5 Only",

      labelBoth: options.labelBoth || ">1 File",

      colors: options.colors || [
        "#60a5fa", // 2015 - Blue
        "#fb923c", // 2018 - Orange
        "#34d399", // 2021 - Green
        "#f87171", // 2022 - Red
        "#a78bfa"  // 2024 - Purple
      ],

      sharedColor: options.sharedColor || "#22d3ee",

      width: options.width || 800,
      height: options.height || 500,
      maxWords: options.maxWords || 150

    };


    /* =========================================
       Research study categories
    ========================================= */

    this.categories = [

      {
        key: "file1",
        label: this.config.label1,
        color: this.config.colors[0]
      },

      {
        key: "file2",
        label: this.config.label2,
        color: this.config.colors[1]
      },

      {
        key: "file3",
        label: this.config.label3,
        color: this.config.colors[2]
      },

      {
        key: "file4",
        label: this.config.label4,
        color: this.config.colors[3]
      },

      {
        key: "file5",
        label: this.config.label5,
        color: this.config.colors[4]
      },

      {
        key: "both",
        label: this.config.labelBoth,
        color: this.config.sharedColor
      }

    ];


    this.colorScale = d3.scaleOrdinal()
      .domain(this.categories.map(c => c.key))
      .range(this.categories.map(c => c.color));

    this.activeSources = new Set(
      this.categories.map(c => c.key)
    );

    this.searchQuery = "";

    this.initDOM();
    this.loadAndRender();

  }


  /* =========================================
     Initialize Word Cloud interface
  ========================================= */

  initDOM() {

    this.shadow = this.container.attachShadow({
      mode: "open"
    });

    this.shadow.innerHTML = `

      <style>

        :host {
          display: block;
          width: 100%;
          color: #e2e8f0;
          font-family: inherit;
          color-scheme: dark;
        }

        * {
          box-sizing: border-box;
        }


        /* =====================================
           Search and legend controls
        ===================================== */

        .controls {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 18px;
          padding: 8px 12px 16px;
        }

        .search-container {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          width: 100%;
        }


        /* =====================================
           Improved dark search box
        ===================================== */

        input.search-input {

          appearance: none !important;
          -webkit-appearance: none !important;

          width: 280px;
          max-width: 100%;
          min-width: 0;
          min-height: 42px;

          padding: 11px 14px;

          background: #1c2230 !important;
          background-color: #1c2230 !important;

          color: #f1f5f9 !important;
          -webkit-text-fill-color: #f1f5f9 !important;

          border: 1px solid #3b4b63 !important;
          border-radius: 8px !important;

          font-family: inherit;
          font-size: 13px;
          font-weight: 400;

          outline: none;
          box-shadow: none;

          opacity: 1 !important;

          transition:
            border-color 0.2s ease,
            box-shadow 0.2s ease;

        }

        input.search-input::placeholder {

          color: #a8b6ca !important;
          -webkit-text-fill-color: #a8b6ca !important;
          opacity: 1 !important;

        }

        input.search-input:focus {

          border-color: #60a5fa !important;

          box-shadow:
            0 0 0 3px rgba(96, 165, 250, 0.15);

        }


        /* =====================================
           FIXED: Clearly visible Clear button
        ===================================== */

        button.clear-btn {

          appearance: none !important;
          -webkit-appearance: none !important;

          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;

          min-height: 42px;
          min-width: 90px;

          padding: 10px 16px;

          background: #25466b !important;
          background-color: #25466b !important;
          background-image: none !important;

          color: #ffffff !important;
          -webkit-text-fill-color: #ffffff !important;

          border: 1px solid #60a5fa !important;
          border-radius: 8px !important;

          font-family: inherit;
          font-size: 13px;
          font-weight: 600;

          line-height: 1.2;

          cursor: pointer;

          opacity: 1 !important;
          text-shadow: none !important;

          box-shadow:
            0 2px 8px rgba(37, 70, 107, 0.25);

          transition:
            background 0.2s ease,
            border-color 0.2s ease,
            box-shadow 0.2s ease;

        }

        button.clear-btn span {

          color: #ffffff !important;
          -webkit-text-fill-color: #ffffff !important;

          opacity: 1 !important;

        }

        button.clear-btn:hover {

          background: #35618f !important;
          background-color: #35618f !important;

          border-color: #93c5fd !important;

          color: #ffffff !important;
          -webkit-text-fill-color: #ffffff !important;

          box-shadow:
            0 3px 12px rgba(96, 165, 250, 0.2);

        }

        button.clear-btn:active {

          background: #1e3a5f !important;
          background-color: #1e3a5f !important;

        }

        button.clear-btn svg {

          width: 15px;
          height: 15px;

          flex-shrink: 0;

          fill: none !important;
          stroke: #ffffff !important;

          stroke-width: 1.8;
          stroke-linecap: round;
          stroke-linejoin: round;

        }


        /* =====================================
           Study legend
        ===================================== */

        .legend {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          width: 100%;
        }

        .legend-item {

          appearance: none;
          -webkit-appearance: none;

          display: inline-flex;
          align-items: center;
          gap: 7px;

          background: #1a202c;
          color: #cbd5e1;

          border: 1px solid #2b3648;
          border-radius: 7px;

          padding: 7px 10px;

          font-family: inherit;
          font-size: 12px;
          font-weight: 500;

          white-space: nowrap;

          cursor: pointer;
          user-select: none;

          transition:
            opacity 0.2s ease,
            background 0.2s ease,
            border-color 0.2s ease;

        }

        .legend-item:hover {

          background: #253044;
          border-color: #52657f;

        }

        .legend-item.inactive {

          opacity: 0.35;

        }

        .legend-swatch {

          width: 11px;
          height: 11px;

          flex-shrink: 0;
          border-radius: 3px;

        }

        .legend-item:focus-visible,
        button.clear-btn:focus-visible {

          outline: 2px solid #60a5fa;
          outline-offset: 3px;

        }


        /* =====================================
           Word Cloud canvas
        ===================================== */

        .canvas {

          width: 100%;
          overflow: hidden;

          display: flex;
          justify-content: center;
          align-items: center;

        }

        .canvas svg {

          display: block;

          max-width: 100%;
          height: auto;

          overflow: visible;
          background: transparent;

        }

        .word {

          cursor: pointer;
          transition: opacity 0.2s ease;

        }


        /* =====================================
           Hover tooltip
        ===================================== */

        .tooltip {

          position: fixed;
          z-index: 9999;

          min-width: 180px;
          max-width: calc(100vw - 24px);

          padding: 14px 16px;

          background: #1b2433;
          color: #e2e8f0;

          border: 1px solid #3b506d;
          border-radius: 10px;

          box-shadow:
            0 10px 28px rgba(0, 0, 0, 0.4);

          font-family: inherit;
          font-size: 12px;
          line-height: 1.7;

          pointer-events: none;
          opacity: 0;

          transition: opacity 0.15s ease;

        }

        .tooltip-title {

          display: block;

          color: #f1f5f9;

          font-size: 16px;
          font-weight: 700;

          margin-bottom: 8px;
          padding-bottom: 7px;

          border-bottom: 1px solid #344258;

        }

        .tooltip-row {

          display: flex;
          align-items: center;
          justify-content: space-between;

          gap: 18px;
          margin: 3px 0;

        }

        .tooltip-study {

          display: flex;
          align-items: center;

          gap: 7px;
          color: #cbd5e1;

        }

        .tooltip-dot {

          display: inline-block;

          width: 8px;
          height: 8px;

          border-radius: 50%;
          flex-shrink: 0;

        }

        .tooltip-count {

          color: #f1f5f9;
          font-weight: 600;
          font-variant-numeric: tabular-nums;

        }

        .tooltip-total {

          display: flex;
          justify-content: space-between;
          align-items: center;

          margin-top: 8px;
          padding-top: 8px;

          border-top: 1px solid #344258;

          color: #22d3ee;
          font-weight: 700;

        }


        /* =====================================
           Loading and error messages
        ===================================== */

        .status-message {

          padding: 30px 16px;
          text-align: center;

          color: #94a3b8;
          font-size: 14px;

        }

        .status-message.error {

          color: #f87171;

        }


        /* =====================================
           Responsive layout
        ===================================== */

        @media (max-width: 600px) {

          .controls {

            padding: 6px 4px 12px;
            gap: 14px;

          }

          input.search-input {

            flex: 1;
            width: auto;

          }

          button.clear-btn {

            min-width: 80px;
            padding: 10px 12px;

          }

          .legend {

            gap: 6px;

          }

          .legend-item {

            font-size: 11px;
            padding: 6px 8px;

          }

        }


        /* =====================================
           Reduced motion accessibility
        ===================================== */

        @media (prefers-reduced-motion: reduce) {

          .word,
          .tooltip,
          .legend-item,
          .clear-btn,
          .search-input {

            transition: none;

          }

        }

      </style>


      <div class="controls">

        <div class="search-container">

          <input
            type="text"
            class="search-input"
            placeholder="Search or highlight words..."
            aria-label="Search research terms"
          />

          <button
            type="button"
            class="clear-btn"
            aria-label="Clear word search"
            title="Clear search"
          >

            <svg viewBox="0 0 24 24" aria-hidden="true">

              <path d="M3 12a9 9 0 1 1 2.6 6.4"/>
              <path d="M3 4v8h8"/>

            </svg>

            <span>Clear</span>

          </button>

        </div>

        <div class="legend"></div>

      </div>


      <div class="canvas">

        <div class="status-message" role="status">

          Loading research terms...

        </div>

      </div>


      <div class="tooltip"></div>

    `;

  }


  /* =========================================
     Load the five original research files
  ========================================= */

  async loadAndRender() {

    try {

      const files = Array.from(
        { length: 5 },
        (_, index) => this.config[`file${index + 1}`]
      );

      const texts = await Promise.all(
        files.map(file => d3.text(file))
      );

      const wordMap = new Map();


      /* =========================================
         Original word frequency calculation
      ========================================= */

      texts.forEach((text, fileIndex) => {

        text.trim()
          .split(/\s+/)
          .filter(Boolean)
          .forEach(word => {

            if (!wordMap.has(word)) {

              wordMap.set(word, {
                text: word,
                counts: Array(5).fill(0)
              });

            }

            wordMap.get(word).counts[fileIndex] += 1;

          });

      });


      /* =========================================
         Combine words from all five studies
      ========================================= */

      const combinedWords = Array.from(wordMap.values())

        .map(({ text, counts }) => {

          const presentIn = counts
            .map((count, index) => count > 0 ? index : -1)
            .filter(index => index !== -1);

          return {

            text,

            counts,

            total: counts.reduce(
              (sum, count) => sum + count,
              0
            ),

            source: presentIn.length > 1
              ? "both"
              : `file${presentIn[0] + 1}`

          };

        })

        .sort((a, b) => b.total - a.total)

        .slice(0, this.config.maxWords);


      if (!combinedWords.length) {

        d3.select(this.shadow)
          .select(".status-message")
          .text("No research terms were found.");

        return;

      }


      /* =========================================
         Original word size calculation
      ========================================= */

      const maxCount =
        d3.max(combinedWords, d => d.total) || 1;

      const fontSizeScale = d3.scaleSqrt()

        .domain([1, maxCount])

        .range([14, 80]);


      /* =========================================
         Generate the Word Cloud layout
      ========================================= */

      d3.layout.cloud()

        .size([
          this.config.width,
          this.config.height
        ])

        .words(combinedWords)

        .padding(4)

        .rotate(() => 0)

        .font("sans-serif")

        .fontSize(d => fontSizeScale(d.total))

        .on("end", placedWords => this.draw(placedWords))

        .start();

    } catch (error) {

      console.error("Unable to load Word Cloud:", error);

      d3.select(this.shadow)
        .select(".canvas")
        .html("")
        .append("div")
        .attr("class", "status-message error")
        .attr("role", "alert")
        .text(
          "Unable to load the research files. Please refresh the page and try again."
        );

    }

  }


  /* =========================================
     Draw the interactive Word Cloud
  ========================================= */

  draw(placedWords) {

    const root = d3.select(this.shadow);

    const tooltip = root.select(".tooltip");

    const studyLabels = [

      this.config.label1,
      this.config.label2,
      this.config.label3,
      this.config.label4,
      this.config.label5

    ];


    root.select(".canvas").html("");


    const wordElements = root.select(".canvas")

      .append("svg")

      .attr("width", this.config.width)

      .attr("height", this.config.height)

      .attr(
        "viewBox",
        `0 0 ${this.config.width} ${this.config.height}`
      )

      .attr("role", "img")

      .attr(
        "aria-label",
        "Word cloud showing frequently occurring research terms across five assistive robot studies."
      )

      .append("g")

      .attr(
        "transform",
        `translate(${this.config.width / 2},${this.config.height / 2})`
      )

      .selectAll("text")

      .data(placedWords)

      .join("text")

      .attr("class", "word")

      .style("font-size", d => `${d.size}px`)

      .style("font-family", "sans-serif")

      .style("fill", d => this.colorScale(d.source))

      .style("paint-order", "stroke fill")

      .attr("text-anchor", "middle")

      .attr(
        "transform",
        d => `translate(${d.x},${d.y}) rotate(${d.rotate})`
      )

      .text(d => d.text);


    /* =========================================
       Word hover interaction
    ========================================= */

    wordElements

      .on("mouseover", (event, d) => {

        d3.select(event.currentTarget)
          .style("font-weight", "bold");

        tooltip
          .style("opacity", 1)
          .html("");


        // Selected word

        tooltip.append("strong")

          .attr("class", "tooltip-title")

          .text(d.text);


        // Frequency in each research study

        studyLabels.forEach((label, index) => {

          const row = tooltip.append("div")
            .attr("class", "tooltip-row");

          const study = row.append("span")
            .attr("class", "tooltip-study");

          study.append("span")
            .attr("class", "tooltip-dot")
            .style(
              "background-color",
              this.config.colors[index]
            );

          study.append("span")
            .text(label);

          row.append("span")
            .attr("class", "tooltip-count")
            .text(d.counts[index]);

        });


        // Total word frequency

        const total = tooltip.append("div")
          .attr("class", "tooltip-total");

        total.append("span")
          .text("Total occurrences");

        total.append("span")
          .text(d.total);


        positionTooltip(event);

      })


      .on("mousemove", event => {

        positionTooltip(event);

      })


      .on("mouseout", (event, d) => {

        const isMatch =

          this.searchQuery &&

          this.activeSources.has(d.source) &&

          d.text.toLowerCase().includes(this.searchQuery);


        d3.select(event.currentTarget)

          .style(
            "font-weight",
            isMatch ? "bold" : "normal"
          );

        tooltip.style("opacity", 0);

      });


    /* =========================================
       Keep tooltip inside the browser window
    ========================================= */

    const positionTooltip = event => {

      const tooltipNode = tooltip.node();

      const tooltipWidth = tooltipNode.offsetWidth;
      const tooltipHeight = tooltipNode.offsetHeight;

      let left = event.clientX + 14;
      let top = event.clientY + 14;


      if (left + tooltipWidth > window.innerWidth - 12) {

        left = event.clientX - tooltipWidth - 14;

      }


      if (top + tooltipHeight > window.innerHeight - 12) {

        top = event.clientY - tooltipHeight - 14;

      }


      tooltip

        .style("left", `${Math.max(8, left)}px`)

        .style("top", `${Math.max(8, top)}px`);

    };


    /* =========================================
       Search highlighting and study filtering
    ========================================= */

    const isSearchMatch = d => {

      return Boolean(

        this.searchQuery &&

        this.activeSources.has(d.source) &&

        d.text.toLowerCase().includes(this.searchQuery)

      );

    };


    const updateHighlights = () => {

      wordElements

        .style("opacity", d => {

          if (!this.activeSources.has(d.source)) {
            return 0.08;
          }

          if (!this.searchQuery) {
            return 1;
          }

          return d.text.toLowerCase()
            .includes(this.searchQuery)
            ? 1
            : 0.12;

        })


        .style("font-weight", d => {

          return isSearchMatch(d)
            ? "bold"
            : "normal";

        })


        .style("stroke", d => {

          return isSearchMatch(d)
            ? "#e2e8f0"
            : "none";

        })


        .style("stroke-width", d => {

          return isSearchMatch(d)
            ? "0.75px"
            : "0px";

        });

    };


    /* =========================================
       Search box interaction
    ========================================= */

    const searchInput = root.select(".search-input");


    searchInput.on("input", event => {

      this.searchQuery = event.target.value

        .trim()

        .toLowerCase();

      updateHighlights();

    });


    /* =========================================
       Clear search button
    ========================================= */

    root.select(".clear-btn")

      .on("click", () => {

        searchInput.property("value", "");

        this.searchQuery = "";

        updateHighlights();

      });


    /* =========================================
       Interactive study legend
    ========================================= */

    const legendItems = root.select(".legend")

      .selectAll(".legend-item")

      .data(this.categories)

      .join("button")

      .attr("type", "button")

      .attr("class", "legend-item")

      .attr("aria-pressed", "true")

      .attr(
        "title",
        d => `Show or dim ${d.label}`
      )

      .on("click", (event, category) => {

        const item = d3.select(event.currentTarget);


        if (this.activeSources.has(category.key)) {

          this.activeSources.delete(category.key);

          item

            .classed("inactive", true)

            .attr("aria-pressed", "false");

        } else {

          this.activeSources.add(category.key);

          item

            .classed("inactive", false)

            .attr("aria-pressed", "true");

        }

        updateHighlights();

      });


    /* Legend color indicators */

    legendItems.append("span")

      .attr("class", "legend-swatch")

      .style("background-color", d => d.color);


    /* Legend study labels */

    legendItems.append("span")

      .text(d => d.label);


    updateHighlights();

  }

}
