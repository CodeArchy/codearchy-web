/**
 * The open research on the home page. When a link isn't ready, leave it empty:
 * the paper card says "on its way" until `arxiv` is set (an id like 2612.01234),
 * and the write-up card links the full report until `blog` is set.
 */
export const STUDY = {
  title: 'Declared AI Authorship in Open Source',
  subtitle: 'Commits, surviving lines and the conventions that decide the count',
  author: 'Yinusa, I. K.',
  year: 2026,
  arxiv: '',
  blog: '',
  repo: 'https://github.com/CodeArchy/ai-authorship-study',
  report: 'https://github.com/CodeArchy/ai-authorship-study/blob/main/REPORT.md',
  validation: 'https://github.com/CodeArchy/ai-authorship-study/blob/main/validation/VALIDATION.md',
  doi: '10.5281/zenodo.24748480',
  dataTitle: 'AI-attributed commits in 62 popular open-source repositories, 2023–2026: data and scripts',
}

export const arxivUrl = (id) => `https://arxiv.org/abs/${id}`
export const doiUrl = (doi) => `https://doi.org/${doi}`

/** The paper once it's on arXiv, the dataset until then. */
export function citation(s = STUDY) {
  if (s.arxiv) return `${s.author} (${s.year}). ${s.title}: ${s.subtitle}. arXiv:${s.arxiv}. ${arxivUrl(s.arxiv)}`
  return `${s.author} (${s.year}). ${s.dataTitle} [Data set]. Zenodo. ${doiUrl(s.doi)}`
}

/**
 * Share of commits whose git metadata records an AI coding tool, per quarter
 * (results/trend-by-quarter.csv in the study). `all` pools every repository;
 * `median` is the median repository. 2026-Q4 runs to 26 November.
 */
export const TREND = [
  ['2023-Q1', 0, 0],
  ['2023-Q2', 0, 0],
  ['2023-Q3', 0, 0],
  ['2023-Q4', 0, 0],
  ['2024-Q1', 0, 0],
  ['2024-Q2', 0.01, 0],
  ['2024-Q3', 0.02, 0],
  ['2024-Q4', 0.01, 0],
  ['2025-Q1', 0.11, 0],
  ['2025-Q2', 0.81, 0],
  ['2025-Q3', 2.31, 0.04],
  ['2025-Q4', 3.59, 0.68],
  ['2026-Q1', 10.69, 3.35],
  ['2026-Q2', 14.36, 5.36],
  ['2026-Q3', 21.41, 7.26],
  ['2026-Q4', 28.69, 9.31],
].map(([quarter, all, median]) => ({ quarter, all, median }))
