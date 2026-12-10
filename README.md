# Outcomes of Assistive Robots for Dementia Patients

Interactive visualizations of published research on assistive robots for people living with dementia. The site is an ICS 484/684 final project.

The website helps a reader compare five papers from 2015 to 2024 without reading every study first. Those papers ask different questions: some review many earlier studies, some test a robot with care-home residents, and one interviews care staff. The pages show the language the papers use, how many people each paper counted, which everyday benefits were reported for inexpensive robotic pets, and a plain-language summary of the methods and findings.

## Pages

### Home (`index.html`)

The landing page introduces the project and links to the rest of the site. A short description explains that the visualizations cover published findings on mood, agitation, social interaction, and quality of life. Three tiles open the word cloud, bubble graph, and matrix. The **Explore the Data** button goes to the statistics page. The shared header links to Home, a Visualizations menu, and Statistics.

### Word Cloud (`wordcloud.html`)

The word cloud shows terms that appear often in the five study texts. Larger words occur more often. Color marks which study a word belongs to: blue for 2015, orange for 2018, green for 2021, red for 2022, and purple for 2024. Words that appear in more than one study are drawn as shared terms.

You can search for a word, hover a word to see its count in each study and its total, and click the legend to show or dim a study. The page notes that a frequent word is a frequent word in the texts, not proof of a clinical benefit, and that longer papers can contribute more words. The cloud reads cleaned text from `studies/study2015.txt` through `studies/study2024.txt` and shows up to 150 words.

### Bubble Graph (`bubbles.html`)

The bubble graph compares the five papers by who took part. The horizontal axis is the total number of people counted. The vertical axis is how many of those people had dementia. Bubble size is the percentage with dementia. Hovering a bubble shows the year, both counts, and that percentage.

The plotted counts are:

| Study | Year | People counted | With dementia |
| --- | --- | --- | --- |
| Gustafsson and colleagues | 2015 | 18 | 4 |
| Jones and colleagues | 2018 | 123 | 123 |
| Koh and colleagues | 2021 | 290 | 21 |
| Yu and colleagues | 2022 | 1,148 | 1,064 |
| Rigaud and colleagues | 2024 | 20 | 0 |

Rigaud and colleagues interviewed care staff, so the dementia count is zero. The two review papers also print larger totals in the original articles. Those paper totals are explained on the statistics page. This chart uses the counts shared with that page’s bar chart.

### Matrix (`matrix.html`)

The matrix copies Table 2 from Koh and colleagues (2021), a review of Joy for All robotic cats and dogs. Nine study entries run across the columns. Four outcome rows run down the grid: mood and feelings, talking with others, companionship, and overall well-being. A check mark means that study reported a benefit. A dash means the review did not mark a benefit there. It does not mean the robot caused harm. The full table has 17 check marks.

Filters narrow the grid by study, outcome, sort order, and whether a cell is a check mark or a dash. Hovering highlights a row and column. Choosing a cell, or picking one from the list, shows that study and outcome in words. Reset clears the filters. Download PNG saves the current view. A summary below the grid counts check marks in each outcome across the full table, even when filters are on. The counts describe what the table marks. They are not effect sizes or a rating of study quality.

### Statistics (`statistics.html`)

The statistics page explains the five papers in everyday language and shows how each one feeds the other pages.

- Three cards at the top describe the word cloud, bubble graph, and matrix.
- Jump links scroll to each paper. The bar stays visible under the site header while you scroll.
- A bar chart repeats the bubble-graph counts. The lighter bar is everyone counted. The darker bar is people with dementia.
- Each paper has a short summary, the published citation, key numbers, one paragraph on how the research was done, and a list of what stood out.
- Koh and colleagues’ section includes the results table used by the matrix and a bar chart of how many of the nine studies reported each benefit.

The five papers on that page are:

1. **Yu and colleagues (2022).** A review of 66 studies asking whether robots that interact with people with dementia can be used in care and whether they improve memory, behavior, or quality of life.
2. **Koh and colleagues (2021).** A review of nine studies of inexpensive Joy for All robotic pets and the everyday benefits those studies reported.
3. **Rigaud and colleagues (2024).** Interviews with 20 care professionals in France about what a robot should do in a care home and what would get in the way.
4. **Jones and colleagues (2018).** A re-analysis of a care-home trial of the PARO robotic seal, asking which residents respond after 10 weeks.
5. **Gustafsson and colleagues (2015).** A small Swedish pilot of the JustoCat robotic cat with four residents, plus interviews with relatives and staff.

## Viewing the site

The pages are static HTML, CSS, and JavaScript. Open them through a local web server so the word cloud can load the study text files. From the project folder:

```bash
npx serve .
```

Then open the URL the server prints, starting at `index.html`. Charts load D3, D3 Cloud, AnyChart, and Plotly from public CDNs, so the browser needs a network connection.

## Project layout

- `index.html`, `wordcloud.html`, `bubbles.html`, `matrix.html`, and `statistics.html` are the five pages.
- `css/style.css` is the shared layout and navigation style. Some pages add their own styles.
- `js/` holds the navigation menu and the chart code for the home previews, word cloud, bubble graph, matrix, and statistics page.
- `studies/` holds the cleaned text of the five papers used by the word cloud, plus `processer.py`, the script that stripped common words and punctuation from those texts.

## Presentation

[Google Slides](https://docs.google.com/presentation/d/1RzyCXOGXlcpTS0DHco0CWBLzkl44Xy6rwRMbqASdzaw/edit?usp=sharing)
