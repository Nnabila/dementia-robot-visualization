const defaultXValues = ["Bradwell et al", "Brecher", "Hudson et al", "Marsilio et al", "McBride et al","Picking and Pike", "Pike et al 1", "Pike et al 2", "Tkatch et al"];
const defaultYValues = ["Mood & Affect", "Communication &<br>Social Interaction", "Companionship", "Well-being<br>Outcomes"];
const defaultZValues = [
  [1, 1, 1, 1, 1, 1, 0, 1, 0],
  [0, 0, 1, 1, 1, 1, 1, 1, 0],
  [0, 0, 1, 0, 0, 0, 1, 1, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 1]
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
    this.xLabel = options.xLabel || "Studies";
    this.yLabel = options.yLabel || "Features";
    this.height = options.height || 500;
    this.colorscale = options.colorscale || [
      [0, "#9EBFC7"],
      [1, "#393074"]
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
          text: value > 0.5 ? "✔︎" : "𐄂",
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
  title: { text: this.xLabel },
  ticks: "",
  side: "top"
},
yaxis: {
  title: {
    text: this.yLabel,
    standoff: 20
  },  ticks: "",
  autorange: "reversed",
  automargin: true,
  tickfont: { size: 12 }
},
margin: {
  l: 220,
  r: 20,
  t: 90,
  b: 40
}
    };

    return globalThis.Plotly.newPlot(this.container, data, layout, {
      responsive: true
    });
  }
}
