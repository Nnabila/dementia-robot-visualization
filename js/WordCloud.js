export class WordCloud {
  constructor(containerSelector, options = {}) {
    this.container = typeof containerSelector === "string"
      ? document.querySelector(containerSelector)
      : containerSelector;

    if (!this.container) {
      throw new Error(`Container "${containerSelector}" not found.`);
    }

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
      colors: options.colors || ["#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd"],
      width: options.width || 800,
      height: options.height || 500,
      maxWords: options.maxWords || 150
    };

    this.categories = [
      { key: "file1", label: this.config.label1, color: this.config.colors[0] },
      { key: "file2", label: this.config.label2, color: this.config.colors[1] },
      { key: "file3", label: this.config.label3, color: this.config.colors[2] },
      { key: "file4", label: this.config.label4, color: this.config.colors[3] },
      { key: "file5", label: this.config.label5, color: this.config.colors[4] },
{ key: "both", label: this.config.labelBoth, color: "#17becf" }    ];

    this.colorScale = d3.scaleOrdinal()
      .domain(this.categories.map(c => c.key))
      .range(this.categories.map(c => c.color));

    this.activeSources = new Set(this.categories.map(c => c.key));
    this.searchQuery = "";

    this.initDOM();
    this.loadAndRender();
  }

  initDOM() {
    
    this.shadow = this.container.attachShadow({ mode: "open" });
    this.shadow.innerHTML = `
      <div class="controls">
        <div class="search-container">
          <input type="text" class="search-input" placeholder="Search or highlight words..." />
          <button type="button" class="clear-btn">Clear</button>
        </div>
        <div class="legend"></div>
      </div>
      <div class="canvas"></div>
      <div class="tooltip"></div>
    `;
    const styleLink = document.createElement("link");
    styleLink.rel = "stylesheet";
    styleLink.href = "css/style.css";
    this.shadow.append(styleLink);    
  }

  async loadAndRender() {
const files = Array.from(
  { length: 5 },
  (_, index) => this.config[`file${index + 1}`]
);
const texts = await Promise.all(files.map(file => d3.text(file)));
const wordMap = new Map();

texts.forEach((text, fileIndex) => {
  text.trim().split(/\s+/).filter(Boolean).forEach(word => {
    if (!wordMap.has(word)) {
      wordMap.set(word, { text: word, counts: Array(5).fill(0) });
    }
    wordMap.get(word).counts[fileIndex] += 1;
  });
});

const combinedWords = Array.from(wordMap.values())
  .map(({ text, counts }) => {
    const presentIn = counts
      .map((count, index) => count > 0 ? index : -1)
      .filter(index => index !== -1);

    return {
      text,
      counts,
      total: counts.reduce((sum, count) => sum + count, 0),
source: presentIn.length > 1
  ? "both"
  : `file${presentIn[0] + 1}`    };
  })
  .sort((a, b) => b.total - a.total)
  .slice(0, this.config.maxWords);

    const maxCount = d3.max(combinedWords, d => d.total) || 1;
    const fontSizeScale = d3.scaleSqrt()
      .domain([1, maxCount])
      .range([14, 80]);

    d3.layout.cloud()
      .size([this.config.width, this.config.height])
      .words(combinedWords)
      .padding(4)
      .rotate(() => (Math.random() > 0.5 ? 0 : 90))
      .font("sans-serif")
      .fontSize(d => fontSizeScale(d.total))
      .on("end", placedWords => this.draw(placedWords))
      .start();
  }

  draw(placedWords) {
    const root = d3.select(this.shadow);
    const tooltip = root.select(".tooltip");
const files = [
  this.config.file1,
  this.config.file2,
  this.config.file3,
  this.config.file4,
  this.config.file5
];
    const wordElements = root.select(".canvas")
      .append("svg")
      .attr("width", this.config.width)
      .attr("height", this.config.height)
      .append("g")
      .attr("transform", `translate(${this.config.width / 2},${this.config.height / 2})`)
      .selectAll("text")
      .data(placedWords)
      .join("text")
      .attr("class", "word")
      .style("font-size", d => `${d.size}px`)
      .style("font-family", "sans-serif")
      .style("fill", d => this.colorScale(d.source))
      .attr("text-anchor", "middle")
      .attr("transform", d => `translate(${d.x},${d.y}) rotate(${d.rotate})`)
      .text(d => d.text)
      .on("mouseover", (event, d) => {
        d3.select(event.currentTarget).style("font-weight", "bold");
tooltip.style("opacity", 1).html(""); //tooltip.html("");
tooltip.append("strong").text(d.text);
tooltip.append("br");

files.forEach((file, index) => {
  tooltip.append("span").text(`${file}: ${d.counts[index]}`);
  tooltip.append("br");
});

tooltip.append("span").text(`Total: ${d.total}`);
      })
      .on("mousemove", event => {
        tooltip
          .style("left", `${event.clientX + 12}px`)
          .style("top", `${event.clientY - 28}px`);
      })
      .on("mouseout", (event, d) => {
        const isMatch = this.searchQuery && d.text.toLowerCase().includes(this.searchQuery);
        d3.select(event.currentTarget).style("font-weight", isMatch ? "bold" : "normal");
        tooltip.style("opacity", 0);
      });

    const updateHighlights = () => {
      wordElements
        .style("opacity", d => {
          if (!this.activeSources.has(d.source)) return 0.08;
          if (!this.searchQuery) return 1;
          return d.text.toLowerCase().includes(this.searchQuery) ? 1 : 0.12;
        })
        .style("font-weight", d => {
          const isMatch = this.searchQuery && this.activeSources.has(d.source) && d.text.toLowerCase().includes(this.searchQuery);
          return isMatch ? "bold" : "normal";
        })
        .style("stroke", d => {
          const isMatch = this.searchQuery && this.activeSources.has(d.source) && d.text.toLowerCase().includes(this.searchQuery);
          return isMatch ? "#111" : "none";
        })
        .style("stroke-width", d => {
          const isMatch = this.searchQuery && this.activeSources.has(d.source) && d.text.toLowerCase().includes(this.searchQuery);
          return isMatch ? "0.75px" : "0px";
        });
    };

    const searchInput = root.select(".search-input");
    searchInput.on("input", event => {
      this.searchQuery = event.target.value.trim().toLowerCase();
      updateHighlights();
    });

    root.select(".clear-btn").on("click", () => {
      searchInput.property("value", "");
      this.searchQuery = "";
      updateHighlights();
    });

    const legendItems = root.select(".legend")
      .selectAll(".legend-item")
      .data(this.categories)
      .join("div")
      .attr("class", "legend-item")
      .on("click", (event, category) => {
        if (this.activeSources.has(category.key)) {
          this.activeSources.delete(category.key);
          d3.select(event.currentTarget).classed("inactive", true);
        } else {
          this.activeSources.add(category.key);
          d3.select(event.currentTarget).classed("inactive", false);
        }
        updateHighlights();
      });

    legendItems.append("div")
      .attr("class", "legend-swatch")
      .style("background-color", d => d.color);

    legendItems.append("span")
      .text(d => d.label);
  }
}
