import { useEffect, useState } from 'react'
import {
  FiArrowUpRight,
  FiBriefcase,
  FiCheckCircle,
  FiClock,
  FiEye,
  FiPlus,
  FiXCircle,
} from 'react-icons/fi'
import { Link } from 'react-router-dom'
import { getJobStats, getJobs, getRequestError } from '../services/jobs.js'

const statusSummary = [
  { label: 'Applied', key: 'applied', color: 'var(--status-applied)' },
  { label: 'Under Review', key: 'underReview', color: 'var(--status-review)' },
  { label: 'Interview Scheduled', key: 'interviewScheduled', color: 'var(--status-interview)' },
  { label: 'Selected', key: 'selected', color: 'var(--status-selected)' },
  { label: 'Rejected', key: 'rejected', color: 'var(--status-rejected)' },
]

const metricCards = [
  { label: 'Total Applications', key: 'totalApplications', icon: FiBriefcase, tone: 'teal' },
  { label: 'Applied', key: 'applied', icon: FiArrowUpRight, tone: 'amber' },
  { label: 'Under Review', key: 'underReview', icon: FiEye, tone: 'slate' },
  { label: 'Interview Scheduled', key: 'interviewScheduled', icon: FiClock, tone: 'blue' },
  { label: 'Selected', key: 'selected', icon: FiCheckCircle, tone: 'green' },
  { label: 'Rejected', key: 'rejected', icon: FiXCircle, tone: 'red' },
]

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(date)
}

function getInitials(companyName = '') {
  return companyName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
}

function Dashboard() {
  const [stats, setStats] = useState(null)
  const [recentJobs, setRecentJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadDashboard() {
      setLoading(true)
      setError('')
      try {
        const [statsResponse, jobsResponse] = await Promise.all([
          getJobStats(controller.signal),
          getJobs({ limit: 5, page: 1, sort: 'desc' }, controller.signal),
        ])
        setStats(statsResponse.data)
        setRecentJobs(jobsResponse.data)
      } catch (requestError) {
        if (!controller.signal.aborted) setError(getRequestError(requestError))
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadDashboard()
    return () => controller.abort()
  }, [retryCount])

  const total = Number(stats?.totalApplications) || 0

  return (
    <div className="dashboard">
      <section className="welcome-row">
        <div>
          <p className="section-kicker">YOUR CAREER JOURNEY, ORGANIZED.</p>
          <h2>Good things take follow-through.</h2>
          <p className="welcome-copy">Here’s a clear view of where every opportunity stands.</p>
        </div>
        <div className="dashboard-quick-actions">
          <Link className="button button--primary" to="/applications/new">
            <FiPlus aria-hidden="true" />
            Add New Application
          </Link>
          <Link className="button button--outline" to="/applications">
            View All Applications <FiArrowUpRight aria-hidden="true" />
          </Link>
        </div>
      </section>

      {error && (
        <div className="alert alert--error" role="alert">
          <span>{error}</span>
          <button className="text-button" onClick={() => setRetryCount((count) => count + 1)} type="button">
            Try again
          </button>
        </div>
      )}

      <section aria-label="Application statistics" className="metrics-grid">
        {metricCards.map(({ label, key, icon: Icon, tone }) => (
          <article className="metric-card panel" key={key}>
            <div className={`metric-icon metric-icon--${tone}`}><Icon aria-hidden="true" /></div>
            <div className="metric-copy">
              <span className="metric-label">{label}</span>
              <strong className="metric-value">
                {loading && !stats
                  ? <span className="skeleton skeleton--number" />
                  : stats ? Number(stats[key]) || 0 : '—'}
              </strong>
            </div>
          </article>
        ))}
      </section>

      <div className="dashboard-columns">
        <section aria-labelledby="recent-heading" className="panel recent-panel">
          <div className="panel-heading">
            <div>
              <h2 id="recent-heading">Recent applications</h2>
              <p>Your latest opportunities and their progress.</p>
            </div>
            <Link aria-label="View all applications" className="icon-link" to="/applications">
              <FiArrowUpRight aria-hidden="true" />
            </Link>
          </div>
          {loading ? (
            <div aria-label="Loading recent applications" className="loading-rows">
              {[0, 1, 2].map((item) => <div className="skeleton skeleton--row" key={item} />)}
            </div>
          ) : error ? (
            <div className="inline-error">Recent applications are unavailable right now.</div>
          ) : recentJobs.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon"><FiBriefcase aria-hidden="true" /></span>
              <h3>No applications yet</h3>
              <p>Add your first opportunity to start tracking your progress.</p>
              <Link className="button button--primary" to="/applications/new">
                Add your first application
              </Link>
            </div>
          ) : (
            <div className="table-scroll">
              <table className="recent-table">
                <thead>
                  <tr>
                    <th scope="col">Company</th>
                    <th scope="col">Job title</th>
                    <th scope="col">Application date</th>
                    <th scope="col">Status</th>
                    <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentJobs.map((job) => (
                    <tr key={job._id}>
                      <td>
                        <div className="company-cell">
                          <span className="company-avatar">{getInitials(job.companyName)}</span>
                          <span className="company-info">
                            <strong>{job.companyName}</strong>
                          </span>
                        </div>
                      </td>
                      <td>{job.jobTitle || '—'}</td>
                      <td className="date-cell">{formatDate(job.applicationDate)}</td>
                      <td><span className={`status-badge ${statusClass(job.status)}`}>{job.status}</span></td>
                      <td>
                        <Link
                          aria-label={`View details for ${job.companyName} — ${job.jobTitle}`}
                          className="table-action"
                          title="View details"
                          to={`/applications/${job._id}`}
                        >
                          <FiEye aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section aria-labelledby="overview-heading" className="panel overview-panel">
          <div className="panel-heading">
            <div>
              <h2 id="overview-heading">Status overview</h2>
              <p>How your applications are progressing.</p>
            </div>
          </div>
          {loading ? (
            <div aria-label="Loading status overview" className="loading-rows">
              {[0, 1, 2, 3, 4].map((item) => <div className="skeleton skeleton--bar" key={item} />)}
            </div>
          ) : !stats ? (
            <div className="inline-error">Status overview is unavailable right now.</div>
          ) : (
            <>
              <div className="overview-total">
                <strong>{total}</strong>
                <span>applications in your pipeline</span>
              </div>
              <div className="status-list">
                {statusSummary.map(({ label, key, color }) => {
                  const count = Number(stats?.[key]) || 0
                  const percentage = total ? (count / total) * 100 : 0
                  return (
                    <div className="status-row" key={key}>
                      <div className="status-row-label">
                        <span className="status-dot" style={{ backgroundColor: color }} />
                        <span>{label}</span>
                        <strong>{count}</strong>
                      </div>
                      <div aria-label={`${label}: ${count}`} className="progress-track" role="img">
                        <span style={{ backgroundColor: color, width: `${percentage}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  )
}

function statusClass(status = '') {
  return `status-badge--${status.toLowerCase().replaceAll(' ', '-')}`
}

export default Dashboard
