
/* ============================================
   Original research data — Koh et al. (2021)
   ============================================ */

const defaultXValues = [
  "Bradwell et al",
  "Brecher",
  "Hudson et al",
  "Marsilio et al",
  "McBride et al",
  "Picking and Pike",
  "Pike et al 1",
  "Pike et al 2",
  "Tkatch et al"
];

const defaultYValues = [
  "Mood & Affect",
  "Communication &<br>Social Interaction",
  "Companionship",
  "Well-being<br>Outcomes"
];

const defaultZValues = [
  [1, 1, 1, 1, 1, 1, 0, 1, 0],
  [0, 0, 1, 1, 1, 1, 1, 1, 0],
  [0, 0, 1, 0, 0, 0, 1, 1, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 1]
];


/* ============================================
   Helper function: remove HTML line breaks
   ============================================ */

const plain = text =>
  text.replace(/<br\s*\/?\s*>/gi, " ");


/* ============================================
   Interactive LED Dot-Matrix Class
   ============================================ */

export class ConfusionMatrix {

  constructor(containerSelector, options = {}) {

    this.container =
      typeof containerSelector === "string"
        ? document.querySelector(containerSelector)
        : containerSelector;

    if (!this.container) {
      throw new Error(
        `Container "${containerSelector}" not found.`
      );
    }

    if (!globalThis.Plotly) {
      throw new Error(
        "Plotly must be loaded before creating the matrix."
      );
    }


    // Original research data

    this.xValues =
      options.xValues || defaultXValues;

    this.yValues =
      options.yValues || defaultYValues;

    this.zValues =
      options.zValues || defaultZValues;

    this.xLabel =
      options.xLabel || "Studies";

    this.yLabel =
      options.yLabel || "Outcomes";

    this.height =
      options.height || 500;


    // Dark LED color palette

    this.colorscale = options.colorscale || [
      [0, "#151B26"],
      [1, "#102B49"]
    ];

    this.validateData();


    // Interactive filter state

    this.state = {
      study: "all",
      outcome: "all",
      sort: "original",
      highlight: "all"
    };

    this.panel = document.querySelector(
      options.panel || "#matrix-controls"
    );

    this.selected = null;
    this.initialized = false;
    this.queue = Promise.resolve();

    if (this.panel) {
      this.setup();
    }

    this.ready = this.refresh();

  }


  /* ==========================================
     Validate original research data
     ========================================== */

  validateData() {

    if (
      this.zValues.length !== this.yValues.length ||
      this.zValues.some(
        row => row.length !== this.xValues.length
      )
    ) {

      throw new Error(
        "Matrix dimensions do not match the research data."
      );

    }

  }


  /* ==========================================
     Set up interactive controls
     ========================================== */

  setup() {

    const $ = id =>
      document.getElementById(id);


    // Populate study and outcome filters

    for (const [id, values] of [
      ["study", this.xValues],
      ["outcome", this.yValues]
    ]) {

      values.forEach((value, index) => {

        $(id).add(
          new Option(
            plain(value),
            String(index)
          )
        );

      });

    }


    // Listen for filter changes

    for (const key of Object.keys(this.state)) {

      $(key).addEventListener("change", () => {

        this.state[key] = $(key).value;

        this.selected = null;

        this.refresh();

      });

    }


    // Reset all filters

    $("reset-matrix").onclick = () => {

      this.state = {
        study: "all",
        outcome: "all",
        sort: "original",
        highlight: "all"
      };

      Object.keys(this.state).forEach(key => {

        $(key).value = this.state[key];

      });

      this.selected = null;

      this.refresh();

    };


    // Download visualization as PNG

    $("download-matrix").onclick = async () => {

      try {

        await this.queue;

        await Plotly.downloadImage(
          this.container,
          {
            format: "png",
            filename: "robotic-pets-outcomes",
            scale: 2
          }
        );

      } catch (error) {

        console.error(error);

        $("matrix-visible").textContent =
          "Unable to download the matrix.";

      }

    };


    /* ========================================
       Research summary cards
       ======================================== */

    $("study-count").textContent =
      this.xValues.length;

    $("outcome-count").textContent =
      this.yValues.length;

    $("positive-count").textContent =
      this.zValues
        .flat()
        .filter(value => value === 1)
        .length;


    /* ========================================
       Animated outcome summary bars
       ======================================== */

    const summary = $("outcome-summary");

    summary.replaceChildren();

    this.yValues.forEach((value, index) => {

      const positiveCount =
        this.zValues[index]
          .filter(value => value === 1)
          .length;

      const percentage =
        100 * positiveCount / this.xValues.length;


      // Create summary row

      const row =
        document.createElement("div");

      row.className = "mx-bar-row";


      // Create summary label

      const label =
        document.createElement("div");

      label.textContent =
        `${plain(value)} — ${positiveCount} / ${this.xValues.length}`;


      // Create background track

      const track =
        document.createElement("div");

      track.className = "mx-track";


      // Create animated bar

      const bar =
        document.createElement("div");

      bar.className = "mx-bar";

      bar.style.setProperty(
        "--target",
        `${percentage}%`
      );


      // Assemble summary

      track.append(bar);

      row.append(label, track);

      summary.append(row);

    });

  }


  /* ==========================================
     Refresh visualization
     ========================================== */

  refresh() {

    this.queue = this.queue
      .catch(() => {})
      .then(() => this.render());

    return this.queue;

  }


  /* ==========================================
     Render interactive matrix
     ========================================== */

  async render() {

    const state = { ...this.state };


    /* ========================================
       Filter outcome categories
       ======================================== */

    const rows = this.yValues
      .map((_, index) => index)
      .filter(index =>

        state.outcome === "all" ||
        index === Number(state.outcome)

      );


    /* ========================================
       Filter studies
       ======================================== */

    const columns = this.xValues
      .map((_, index) => index)
      .filter(index =>

        state.study === "all" ||
        index === Number(state.study)

      );


    /* ========================================
       Sort by positive outcome count
       ======================================== */

    if (state.sort === "positive") {

      columns.sort((a, b) =>

        this.zValues.reduce(
          (total, row) =>
            total + row[b] - row[a],
          0
        )

      );

    }


    /* ========================================
       Prepare filtered matrix data
       ======================================== */

    const x = columns.map(
      column => this.xValues[column]
    );

    const y = rows.map(
      row => this.yValues[row]
    );

    const raw = rows.map(row =>

      columns.map(column =>
        this.zValues[row][column]
      )

    );


    /* ========================================
       Highlight selected cell categories
       ======================================== */

    const z = raw.map(row =>

      row.map(value =>

        state.highlight === "all" ||
        Number(state.highlight) === value
          ? value
          : null

      )

    );


    /* ========================================
       LED dot-matrix graphics
       ======================================== */

    const annotations = [];

    const images = [];


    // Create SVG micro-dot patterns.
    // Embedded SVG images allow Plotly to include
    // the dot patterns when exporting the graph.

    const dotImage = value => {

      const color =
        value === 1
          ? "#3B82F6"
          : "#374151";

      const dots = Array.from(
        { length: 60 },
        (_, i) =>

          `<circle
            cx="${5 + (i % 10) * 10}"
            cy="${5 + Math.floor(i / 10) * 10}"
            r="2.1"
            fill="${color}"
          />`

      ).join("");

      return (
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(

          `<svg
            xmlns="http://www.w3.org/2000/svg"
            width="100"
            height="60"
            viewBox="0 0 100 60"
          >
            ${dots}
          </svg>`

        )
      );

    };


    // Prepare both LED states

    const dotSources = [
      dotImage(0),
      dotImage(1)
    ];


    /* ========================================
       Cell symbols and LED patterns
       ======================================== */

    raw.forEach((row, rowIndex) => {

      row.forEach((value, columnIndex) => {

        if (z[rowIndex][columnIndex] !== null) {


          // Add LED dot pattern

          images.push({

            source: dotSources[value],

            xref: "x",

            yref: "y",

            x: columnIndex,

            y: rowIndex,

            xanchor: "center",

            yanchor: "middle",

            sizex: 0.88,

            sizey: 0.82,

            sizing: "contain",

            layer: "above",

            opacity:
              value === 1
                ? 0.95
                : 0.8

          });


          // Add central checkmark or dash

          annotations.push({

            bgcolor:
              value === 1
                ? "#164785"
                : "#151B26",

            bordercolor:
              value === 1
                ? "#60A5FA"
                : "#475569",

            borderwidth: 1,

            borderpad: 4,

            x: x[columnIndex],

            y: y[rowIndex],

            text:
              value === 1
                ? "✓"
                : "–",

            showarrow: false,

            captureevents: false,

            font: {

              family: "Arial, sans-serif",

              size: 19,

              color:
                value === 1
                  ? "#FFFFFF"
                  : "#A8B3C5"

            }

          });

        }

      });

    });


    /* ========================================
       Detailed information for tooltips
       ======================================== */

    const customdata = rows.map(row =>

      columns.map(column => [

        row,

        column,

        this.zValues[row][column] === 1
          ? "Positive impact recorded"
          : "No positive impact marked"

      ])

    );


    /* ========================================
       Plotly heatmap configuration
       ======================================== */

    const trace = {

      type: "heatmap",

      x: x,

      y: y,

      z: z,

      customdata: customdata,

      colorscale: this.colorscale,

      zmin: 0,

      zmax: 1,

      showscale: false,

      xgap: 4,

      ygap: 4,

      hoverongaps: false,

      hovertemplate:

        "<b>%{x}</b><br>" +
        "%{y}<br>" +
        "%{customdata[2]}" +
        "<extra></extra>"

    };


    /* ========================================
       Dark dashboard matrix layout
       ======================================== */

    const layout = {

      height: Math.max(
        330,
        rows.length * 82 + 180
      ),

      autosize: true,

      annotations: annotations,

      images: images,

      paper_bgcolor: "#0E121B",

      plot_bgcolor: "#0B0D12",

      font: {

        family: "Arial, sans-serif",

        color: "#CBD5E1"

      },


      // Study labels

      xaxis: {

        title: {
          text: this.xLabel
        },

        side: "top",

        tickangle: -35,

        type: "category",

        categoryorder: "array",

        categoryarray: x,

        range: [
          -0.5,
          x.length - 0.5
        ],

        fixedrange: true,

        automargin: true,

        ticks: "",

        showgrid: false

      },


      // Outcome labels

      yaxis: {

        title: {
          text: this.yLabel
        },

        autorange: false,

        type: "category",

        categoryorder: "array",

        categoryarray: y,

        range: [
          y.length - 0.5,
          -0.5
        ],

        fixedrange: true,

        automargin: true,

        ticks: "",

        showgrid: false

      },


      // Visualization margins

      margin: {

        l: 175,

        r: 15,

        t: 115,

        b: 25

      },


      // Interactive highlight shapes

      shapes: [],


      // Dark tooltip design

      hoverlabel: {

        bgcolor: "#131E30",

        bordercolor: "#3B82F6",

        font: {

          color: "#FFFFFF",

          size: 13

        }

      }

    };


    /* ========================================
       Plotly display options
       ======================================== */

    const config = {

      responsive: true,

      displaylogo: false,

      displayModeBar: false

    };


    /* ========================================
       Initialize matrix and event listeners
       ======================================== */

    if (!this.initialized) {

      await Plotly.newPlot(
        this.container,
        [trace],
        layout,
        config
      );

      this.initialized = true;


      // Click interaction

      this.container.on(
        "plotly_click",
        event => {

          const point = event.points[0];

          if (
            point?.customdata &&
            point.z !== null
          ) {

            this.select(
              point.customdata[0],
              point.customdata[1]
            );

          }

        }
      );


      // Hover interaction

      this.container.on(
        "plotly_hover",
        event => {

          const point = event.points[0];

          if (point?.customdata) {

            this.cross(
              point.x,
              point.y
            );

          }

        }
      );


      // Remove hover highlighting
      // when the cursor leaves the matrix

      this.container.on(
        "plotly_unhover",
        () => this.cross()
      );


    } else {


      // Update existing matrix

      await Plotly.react(
        this.container,
        [trace],
        layout,
        config
      );

    }


    /* ========================================
       Smooth visualization animation
       ======================================== */

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!reducedMotion) {

      this.container.animate?.(

        [
          { opacity: 0.25 },
          { opacity: 1 }
        ],

        {
          duration: 350,
          easing: "ease-out"
        }

      );

    }


    /* ========================================
       Update visible study and outcome counts
       ======================================== */

    if (this.panel) {

      const visible =
        document.getElementById("matrix-visible");

      visible.textContent =

        `Showing ${columns.length} study entries ` +
        `and ${rows.length} outcome categories`;


      // Reset selected cell description

      document.getElementById(
        "cell-details"
      ).textContent =

        "Select a cell to explore its recorded outcome.";


      /* ======================================
         Keyboard-accessible cell selection
         ====================================== */

      const picker =
        document.getElementById("cell-picker");

      picker.replaceChildren(

        new Option(
          "Choose a visible cell",
          ""
        )

      );


      rows.forEach((row, rowIndex) => {

        columns.forEach(
          (column, columnIndex) => {

            if (
              z[rowIndex][columnIndex] !== null
            ) {

              picker.add(

                new Option(

                  `${this.xValues[column]} — ` +
                  `${plain(this.yValues[row])}`,

                  `${row},${column}`

                )

              );

            }

          }
        );

      });


      // Listen for dropdown selection

      picker.onchange = () => {

        if (picker.value) {

          this.select(

            ...picker.value
              .split(",")
              .map(Number)

          );

        } else {

          this.selected = null;

          this.cross();

          document.getElementById(
            "cell-details"
          ).textContent =

            "Select a cell to explore its recorded outcome.";

        }

      };

    }

  }


  /* ==========================================
     Highlight corresponding row and column
     ========================================== */

  cross(x, y) {

    const shapes = [];

    const xCategories =
      this.container.layout.xaxis.categoryarray;

    const yCategories =
      this.container.layout.yaxis.categoryarray;


    if (
      x !== undefined &&
      y !== undefined
    ) {

      const columnIndex =
        xCategories.indexOf(x);

      const rowIndex =
        yCategories.indexOf(y);


      if (
        columnIndex >= 0 &&
        rowIndex >= 0
      ) {


        // Highlight selected column

        shapes.push({

          type: "rect",

          xref: "x",

          yref: "paper",

          x0: columnIndex - 0.5,

          x1: columnIndex + 0.5,

          y0: 0,

          y1: 1,

          line: {

            color: "#60A5FA",

            width: 2

          },

          fillcolor:
            "rgba(59, 130, 246, 0.10)"

        });


        // Highlight selected row

        shapes.push({

          type: "rect",

          xref: "paper",

          yref: "y",

          x0: 0,

          x1: 1,

          y0: rowIndex - 0.5,

          y1: rowIndex + 0.5,

          line: {

            color: "#60A5FA",

            width: 2

          },

          fillcolor:
            "rgba(59, 130, 246, 0.10)"

        });

      }

    }


    /* ========================================
       Persistent selected-cell highlight
       ======================================== */

    if (this.selected) {

      const [r, c] = this.selected;

      const xi =
        xCategories.indexOf(this.xValues[c]);

      const yi =
        yCategories.indexOf(this.yValues[r]);


      if (
        xi >= 0 &&
        yi >= 0
      ) {


        // Cyan selected-cell border

        shapes.push({

          type: "rect",

          xref: "x",

          yref: "y",

          x0: xi - 0.47,

          x1: xi + 0.47,

          y0: yi - 0.47,

          y1: yi + 0.47,

          line: {

            color: "#67E8F9",

            width: 3

          },

          fillcolor:
            "rgba(6, 182, 212, 0.12)"

        });

      }

    }


    // Apply interactive highlighting

    Plotly.relayout(
      this.container,
      { shapes }
    ).catch(console.error);

  }


  /* ==========================================
     Display selected cell information
     ========================================== */

  select(rowIndex, columnIndex) {

    this.selected = [
      rowIndex,
      columnIndex
    ];


    // Apply persistent selected-cell highlight

    this.cross();


    if (!this.panel) {
      return;
    }


    // Get selected outcome value

    const value =
      this.zValues[rowIndex][columnIndex];


    // Count positive outcomes for this study

    const positiveCount =
      this.zValues.reduce(

        (total, row) =>

          total +
          (row[columnIndex] === 1 ? 1 : 0),

        0

      );


    // Get cell details container

    const details =
      document.getElementById("cell-details");


    // Explain selected research outcome

    const interpretation =

      value === 1

        ? "Positive impact recorded."

        : "No positive impact marked in the matrix.";


    details.textContent =

      `${this.xValues[columnIndex]} — ` +

      `${plain(this.yValues[rowIndex])}. ` +

      `${interpretation} ` +

      `This study entry has ${positiveCount} of ` +

      `${this.yValues.length} categories marked positive.`;


    // Synchronize keyboard-accessible dropdown

    document.getElementById(
      "cell-picker"
    ).value =

      `${rowIndex},${columnIndex}`;


    /* ========================================
       Animate selected cell details
       ======================================== */

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!reducedMotion) {

      details.animate?.(

        [

          {
            opacity: 0.3,
            transform: "translateY(5px)"
          },

          {
            opacity: 1,
            transform: "translateY(0)"
          }

        ],

        {
          duration: 250,
          easing: "ease-out"
        }

      );

    }

  }

}
