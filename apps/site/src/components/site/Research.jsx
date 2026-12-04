import { useState } from 'react'
import { LINKS } from '../../data/links'
import { STUDY, arxivUrl, citation, doiUrl } from '../../data/research'
import { ArrowRight, CheckIcon, CopyIcon, DataIcon, PaperIcon, PenIcon } from '../icons'
import TrendChart from './TrendChart'

const STATS = [
  ['28.7%', 'of all commits in late 2026 record an AI coding tool'],
  ['9.3%', 'in the median repository, up from almost none in 2024'],
  ['10.7%', 'of today’s lines in the median repo were last changed by an AI-attributed commit'],
]

function CiteButton() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(citation())
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard blocked: the citation is still in the button's title.
    }
  }
  return (
    <button type="button" className="research__cite" onClick={copy} title={citation()}>
      {copied ? <CheckIcon /> : <CopyIcon />}
      {copied ? 'Citation copied' : 'Copy citation'}
    </button>
  )
}

/** The open AI-authorship study: the trend, the headline numbers, and the paper, data and write-up. */
export default function Research() {
  const blog = STUDY.blog || STUDY.report
  return (
    <section className="section" id="research">
      <div className="container">
        <div className="research reveal">
          <div className="research__copy">
            <p className="eyebrow">Open research</p>
            <h2>How much open-source code did AI write?</h2>
            <p className="lead">
              We ran CodeArchy’s authorship count over 860,042 commits in 62 popular repositories, from 2023 to November 2026, then
              checked it by hand. A commit counts only when git records the tool, so these are lower bounds.
            </p>
            <dl className="research__stats">
              {STATS.map(([value, label]) => (
                <div key={value}>
                  <dt>{value}</dt>
                  <dd>{label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <TrendChart />
        </div>

        <ul className="research__cards reveal">
          <li className="research__card">
            <span className="research__icon">
              <PaperIcon />
            </span>
            <span className="research__kind">{STUDY.arxiv ? `Paper · arXiv:${STUDY.arxiv}` : 'Paper · on its way to arXiv'}</span>
            <h3>{STUDY.title}</h3>
            <p>{STUDY.subtitle}. Method, validation (400 of 400 sampled commits correct) and what the numbers can’t tell you.</p>
            {STUDY.arxiv ? (
              <a className="start__link" href={arxivUrl(STUDY.arxiv)} target="_blank" rel="noopener noreferrer">
                Read the paper <ArrowRight />
              </a>
            ) : (
              <a className="start__link" href={STUDY.validation} target="_blank" rel="noopener noreferrer">
                Read the validation <ArrowRight />
              </a>
            )}
          </li>
          <li className="research__card">
            <span className="research__icon">
              <DataIcon />
            </span>
            <span className="research__kind">Data and scripts · CC BY 4.0 and MIT</span>
            <h3>Re-run it yourself</h3>
            <p>Every repository, script and hand-checked label, archived on Zenodo with a DOI. No names or emails are stored.</p>
            <div className="research__links">
              <a className="start__link" href={STUDY.repo} target="_blank" rel="noopener noreferrer">
                On GitHub <ArrowRight />
              </a>
              <a className="research__doi" href={doiUrl(STUDY.doi)} target="_blank" rel="noopener noreferrer">
                DOI {STUDY.doi}
              </a>
            </div>
          </li>
          <li className="research__card">
            <span className="research__icon">
              <PenIcon />
            </span>
            <span className="research__kind">{STUDY.blog ? 'Write-up' : 'Report'}</span>
            <h3>{STUDY.blog ? 'I checked the counter by hand' : 'The full report'}</h3>
            <p>Which tools, how concentrated their use is, and why fixing the counter nearly doubled the median.</p>
            <a className="start__link" href={blog} target="_blank" rel="noopener noreferrer">
              {STUDY.blog ? 'Read the post' : 'Read the report'} <ArrowRight />
            </a>
          </li>
        </ul>

        <div className="research__foot reveal">
          <CiteButton />
          <p>
            The counter is the one behind CodeArchy’s AI authorship view.{' '}
            <a href={LINKS.app} target="_blank" rel="noopener">
              Run it on your repository
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  )
}
