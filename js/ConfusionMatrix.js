const defaultXValues = ["A", "B", "C", "D", "E"];
const defaultYValues = ["W", "X", "Y", "Z"];
const defaultZValues = [
  [0.00, 0.00, 0.75, 0.75, 0.00],
  [0.00, 0.00, 0.75, 0.75, 0.00],
  [0.75, 0.75, 0.75, 0.75, 0.75],
  [0.00, 0.00, 0.00, 0.75, 0.00]
];

export class ConfusionMatrix {
  constructor(containerSelector, options = {}) {
    this.container = typeof containerSelector === "string"
      ? document.querySelector(containerSelector)
      : containerSelector;

    if (!this.container) {
      throw new Error(`Container "${containerSelector}" not found.`);
    }

    if (!globalThis.Plotly) {
      throw new Error("Plotly must be loaded before creating a ConfusionMatrix.");
    }

    this.xValues = options.xValues || defaultXValues;
    this.yValues = options.yValues || defaultYValues;
    this.zValues = options.zValues || defaultZValues;
    this.title = options.title || "Annotated Heatmap";
    this.height = options.height || 500;
    this.colorscale = options.colorscale || [
      [0, "#3D9970"],
      [1, "#001f3f"]
    ];

    this.validateData();
    this.render();
  }

  validateData() {
    if (
      this.zValues.length !== this.yValues.length ||
      this.zValues.some(row => row.length !== this.xValues.length)
    ) {
      throw new Error("Heatmap data must have one row per y value and one column per x value.");
    }
  }

  render() {
    const annotations = [];

    this.zValues.forEach((row, rowIndex) => {
      row.forEach((value, columnIndex) => {
        annotations.push({
          xref: "x",
          yref: "y",
          x: this.xValues[columnIndex],
          y: this.yValues[rowIndex],
          text: String(value),
          font: {
            family: "Arial",
            size: 12,
            color: value > 0 ? "white" : "black"
          },
          showarrow: false
        });
      });
    });

    const data = [{
      x: this.xValues,
      y: this.yValues,
      z: this.zValues,
      type: "heatmap",
      colorscale: this.colorscale,
      zmin: 0,
      zmax: Math.max(...this.zValues.flat()),
      showscale: false,
      hovertemplate: "%{y} / %{x}: %{z}<extra></extra>"
    }];

    const layout = {
      title: { text: this.title },
      height: this.height,
      autosize: true,
      annotations,
      xaxis: {
        ticks: "",
        side: "top"
      },
      yaxis: {
        ticks: "",
        autorange: "reversed"
      },
      margin: {
        l: 60,
        r: 20,
        t: 60,
        b: 40
      }
    };

    return globalThis.Plotly.newPlot(this.container, data, layout, {
      responsive: true
    });
  }
}
