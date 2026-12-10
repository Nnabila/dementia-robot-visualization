//Builds the interactive charts and jump navigation for the statistics page.
const sources = [
  {
    id: "source-1",
    short: "Source 1",
    label: "Yu and colleagues (2022)",
    color: "#d62728",
    participants: 1148,
    dementia: 1064,
  },
  {
    id: "source-2",
    short: "Source 2",
    label: "Koh and colleagues (2021)",
    color: "#2ca02c",
    participants: 290,
    dementia: 21,
  },
  {
    id: "source-3",
    short: "Source 3",
    label: "Rigaud and colleagues (2024)",
    color: "#9467bd",
    participants: 20,
    dementia: 0,
  },
  {
    id: "source-4",
    short: "Source 4",
    label: "Jones and colleagues (2018)",
    color: "#ff7f0e",
    participants: 123,
    dementia: 123,
  },
  {
    id: "source-5",
    short: "Source 5",
    label: "Gustafsson and colleagues (2015)",
    color: "#1f77b4",
    participants: 18,
    dementia: 4,
  },
];

const matrixRows = [
  { name: "Mood and feelings", count: 7 },
  { name: "Talking with others", count: 6 },
  { name: "Companionship", count: 3 },
  { name: "Overall well-being", count: 1 },
];

drawJumpNav();
drawParticipantChart();
drawMatrixBars();
wireSectionReveal();

//Builds the sticky jump links that scroll to each source section.
function drawJumpNav() {
  const nav = d3.select("#source-jump");
  nav.selectAll("a")
    .data(sources)
    .join("a")
      .attr("href", d => `#${d.id}`)
      .attr("class", "stats-jump-link")
      .style("--jump-color", d => d.color)
      .html(d => `<span>${d.short}</span><strong>${d.label}</strong>`);
}

//Draws grouped bars for total participants and dementia counts used in the bubble graph.
function drawParticipantChart() {
  const host = document.querySelector("#participant-chart");
  if (!host) return;

  const width = Math.max(320, host.clientWidth);
  const height = 320;
  const margin = { top: 24, right: 18, bottom: 72, left: 52 };
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const svg = d3.select(host)
    .append("svg")
    .attr("viewBox", [0, 0, width, height])
    .attr("role", "img")
    .attr("aria-label", "Bar chart of how many people each of the five papers counted, with a second bar for people with dementia");

  const g = svg.append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const x0 = d3.scaleBand()
    .domain(sources.map(d => d.short))
    .range([0, innerWidth])
    .padding(0.22);

  const x1 = d3.scaleBand()
    .domain(["participants", "dementia"])
    .range([0, x0.bandwidth()])
    .padding(0.18);

  const y = d3.scaleLinear()
    .domain([0, d3.max(sources, d => d.participants) * 1.08])
    .nice()
    .range([innerHeight, 0]);

  g.append("g")
    .attr("class", "stats-axis")
    .attr("transform", `translate(0,${innerHeight})`)
    .call(d3.axisBottom(x0).tickSize(0))
    .selectAll("text")
      .attr("dy", "1.4em")
      .style("font-size", "12px");

  g.append("g")
    .attr("class", "stats-axis")
    .call(d3.axisLeft(y).ticks(5).tickSize(-innerWidth))
    .call(axis => axis.select(".domain").remove())
    .selectAll("text")
      .style("font-size", "12px");

  const groups = g.selectAll(".source-group")
    .data(sources)
    .join("g")
      .attr("class", "source-group")
      .attr("transform", d => `translate(${x0(d.short)},0)`);

  const tooltip = d3.select("#stats-tooltip");

  groups.selectAll("rect")
    .data(d => [
      { key: "participants", value: d.participants, color: d.color, label: d.label, kind: "Total participants" },
      { key: "dementia", value: d.dementia, color: d3.color(d.color).darker(0.7), label: d.label, kind: "With dementia" },
    ])
    .join("rect")
      .attr("x", d => x1(d.key))
      .attr("y", innerHeight)
      .attr("width", x1.bandwidth())
      .attr("height", 0)
      .attr("rx", 5)
      .attr("fill", d => d.color)
      .on("mousemove", (event, d) => {
        tooltip
          .style("opacity", 1)
          .style("left", `${event.clientX + 14}px`)
          .style("top", `${event.clientY - 12}px`)
          .html(`<strong>${d.label}</strong><br>${d.kind}: ${d.value}`);
      })
      .on("mouseleave", () => tooltip.style("opacity", 0))
      .transition()
      .duration(700)
      .delay((d, i) => i * 60)
      .attr("y", d => y(d.value))
      .attr("height", d => innerHeight - y(d.value));

  const legend = svg.append("g")
    .attr("transform", `translate(${margin.left},${height - 28})`);

  [
    { label: "Lighter bar: everyone in the study", color: "#94a3b8" },
    { label: "Darker bar: people with dementia", color: "#334155" },
  ].forEach((item, i) => {
    const row = legend.append("g").attr("transform", `translate(${i * 280},0)`);
    row.append("rect").attr("width", 12).attr("height", 12).attr("rx", 3).attr("fill", item.color);
    row.append("text").attr("x", 18).attr("y", 10).text(item.label).attr("fill", "#52606d").style("font-size", "12px");
  });
}

//Draws horizontal bars for positive outcome counts from Koh et al. Table 2.
function drawMatrixBars() {
  const host = document.querySelector("#matrix-bars");
  if (!host) return;

  const width = Math.max(280, host.clientWidth);
  const height = 220;
  const margin = { top: 10, right: 36, bottom: 10, left: 168 };
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const svg = d3.select(host)
    .append("svg")
    .attr("viewBox", [0, 0, width, height])
    .attr("role", "img")
    .attr("aria-label", "Horizontal bars showing how many of nine studies reported a benefit for mood, talking with others, companionship, and overall well-being");

  const g = svg.append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const y = d3.scaleBand()
    .domain(matrixRows.map(d => d.name))
    .range([0, innerHeight])
    .padding(0.28);

  const x = d3.scaleLinear()
    .domain([0, 9])
    .range([0, innerWidth]);

  g.append("g")
    .attr("class", "stats-axis")
    .call(d3.axisLeft(y).tickSize(0))
    .call(axis => axis.select(".domain").remove())
    .selectAll("text")
      .style("font-size", "12px");

  g.selectAll("rect")
    .data(matrixRows)
    .join("rect")
      .attr("x", 0)
      .attr("y", d => y(d.name))
      .attr("height", y.bandwidth())
      .attr("width", 0)
      .attr("rx", 6)
      .attr("fill", "#3f9e8f")
      .transition()
      .duration(700)
      .attr("width", d => x(d.count));

  g.selectAll(".bar-label")
    .data(matrixRows)
    .join("text")
      .attr("class", "bar-label")
      .attr("x", d => x(d.count) + 8)
      .attr("y", d => y(d.name) + y.bandwidth() / 2)
      .attr("dy", "0.35em")
      .attr("fill", "#1f2933")
      .style("font-size", "12px")
      .style("font-weight", "700")
      .text(d => `${d.count}/9`);
}

//Highlights the current source section while the visitor scrolls.
function wireSectionReveal() {
  const links = [...document.querySelectorAll(".stats-jump-link")];
  const sections = sources
    .map(d => document.getElementById(d.id))
    .filter(Boolean);

  const observer = new IntersectionObserver(entries => {
    const visible = entries
      .filter(entry => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    links.forEach(link => {
      link.classList.toggle("is-active", link.getAttribute("href") === `#${visible.target.id}`);
    });
  }, { rootMargin: "-20% 0px -55% 0px", threshold: [0.2, 0.5, 0.8] });

  sections.forEach(section => observer.observe(section));
}
