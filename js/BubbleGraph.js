anychart.onDocumentReady(function() {

var studies = [
	{
	study: "Rigaud et al",
    year: 2024,
	n_participants:20,
	dementia:0,
	},
	{
	study: "Gustafsson et al",
    year: 2015,
	n_participants:18,
	dementia:4,
	},	
	{
	study: "Jones et al",
    year: 2018,
	n_participants:123,
	dementia:123,
	},	
	{
	study: "Yu et al",
    year: 2022,
	n_participants:1148,
	dementia:1064,
	},
	{
	study: "Koh et al",
    year: 2021,
	n_participants:290,
	dementia:21,
	},    
];

var studyColors = {
  2015: "rgba(31, 119, 180, 0.7)",
  2018: "rgba(255, 127, 14, 0.7)",
  2021: "rgba(44, 160, 44, 0.7)",
  2022: "rgba(214, 39, 40, 0.7)",
  2024: "rgba(148, 103, 189, 0.7)"
};

var data = studies.map(item => {
  var percentDementia = (item.dementia / item.n_participants) * 100;
  return {
    ...item,
    study_color: studyColors[item.year],
    percent_dementia: percentDementia,
    percent_dementia_label: Number(percentDementia.toFixed(2))
  };
});

var table = anychart.data.set(data);
var mapping = table.mapAs({
  x: "n_participants",
  value: "dementia",
  size: "percent_dementia",
  name: "study",
  year: "year",
  fill: "study_color",
  stroke: "study_color",
  percent_dementia_label: "percent_dementia_label"
});



var chart = anychart.bubble(mapping);
chart.tooltip().format(
  "Year: {%year}\n" +
  "Total participants: {%x}\n" +
  "Participants with dementia: {%value}\n" +
  "Percentage with dementia: {%percent_dementia_label}%"
);
chart.tooltip().titleFormat("{%name}");
chart.xScale(anychart.scales.linear());
chart.xScale().minimum(0);
chart.xScale().maximum(1200);
chart.yScale(anychart.scales.linear());
chart.yScale().minimum(0);
chart.yScale().maximum(1100);
chart.yGrid(true).xGrid(true).xMinorGrid(true).yMinorGrid(true);
chart.xAxis().title("Total participants");
chart.yAxis().title("Participants with dementia");

chart.minBubbleSize("3%");
chart.maxBubbleSize("12%");
chart.title("Assistive Robot Studies: PWD vs Total Bubble Graph");
chart.container("container");
chart.draw();
});