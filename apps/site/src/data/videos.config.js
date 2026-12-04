/**
 * The videos on the home page come from this YouTube playlist. `npm run videos` (in apps/site)
 * fetches the playlist into videos.json; this file decides what shows, and takes effect at once.
 *
 * exclude:   ids of videos to leave off the site (the part after watch?v= or /shorts/).
 * overrides: change a video's text on the site only, e.g.
 *            'mUTOvRpS4XU': { title: 'Find the unreviewed AI code in any codebase', version: '2.2' }
 *
 * Videos with chapters in their description list them under the player; Shorts get their own row.
 */
export default {
  playlist: 'PLcLB20k5wwa05ERA7jTojRJqbRxnEUzJX',
  channel: 'https://www.youtube.com/@iyinusa',
  // Uncomment a line to take that video off the site.
  exclude: [
    // 'mUTOvRpS4XU', // Find the Unreviewed AI Code in Any Codebase (2.2 walkthrough)
    // 'sdJ7kT28gjI', // Short: How much of each part Claude Code, Copilot, Cursor & co. wrote
    // 'RyNM3KW7S1U', // Short: Who owns what, and where one person is the risk
    // 'qOPtLiCPJc0', // Short: Pick an HTTP route, see the flow
    // 'ytPRgLuvbhg', // Short: Paste a GitHub URL. Get the architecture.
    // 'Z3AP8o8IwI4', // CodeArchy - Codebase to Explainable Interactive Architecture (May 2026)
  ],
  overrides: {
    mUTOvRpS4XU: { title: 'Find the unreviewed AI code in any codebase' },
  },
}
