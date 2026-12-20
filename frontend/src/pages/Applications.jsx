import { useEffect, useState } from 'react'
import {
  FiAlertCircle,
  FiChevronLeft,
  FiChevronRight,
  FiEdit2,
  FiEye,
  FiFilter,
  FiSearch,
  FiTrash2,
  FiX,
} from 'react-icons/fi'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { deleteJob, getJobs, getRequestError } from '../services/jobs.js'

const statuses = [
  'Applied',
  'Under Review',
  'Interview Scheduled',
  'Selected',
  'Rejected',
]

const jobTypes = ['Full-time', 'Part-time', 'Internship', 'Remote']

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(date)
}

function statusClass(status = '') {
  return `status-badge--${status.toLowerCase().replaceAll(' ', '-')}`
}

function Applications() {
  const location = useLocation()
  const navigate = useNavigate()
  const [applications, setApplications] = useState([])
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [jobType, setJobType] = useState('')
  const [sort, setSort] = useState('desc')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(() => location.state?.applicationNotice
    ? { type: 'success', message: location.state.applicationNotice }
    : null)
  const [applicationToDelete, setApplicationToDelete] = useState(null)
  const [deletingId, setDeletingId] = useState('')
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    const applicationNotice = location.state?.applicationNotice
    if (!applicationNotice) return

    navigate(location.pathname, { replace: true, state: null })
  }, [location.pathname, location.state, navigate])

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchInput.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    const controller = new AbortController()

    async function loadApplications() {
      setLoading(true)
      setError('')
      try {
        const response = await getJobs({
          page,
          limit,
          sort,
          ...(search ? { search } : {}),
          ...(status ? { status } : {}),
          ...(jobType ? { jobType } : {}),
        }, controller.signal)

        if (!Array.isArray(response.data) || !response.pagination) {
          throw new Error('The server returned an unexpected applications response.')
        }

        setApplications(response.data)
        setPagination(response.pagination)
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(getRequestError(requestError))
          setApplications([])
          setPagination(null)
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadApplications()
    return () => controller.abort()
  }, [page, limit, search, status, jobType, sort, reloadCount])

  async function handleDelete() {
    if (!applicationToDelete) return

    const deletingApplication = applicationToDelete
    setDeletingId(deletingApplication._id)
    setNotice(null)
    try {
      const response = await deleteJob(deletingApplication._id)
      if (!response.success) {
        throw new Error(response.message || 'The application could not be deleted.')
      }

      setApplicationToDelete(null)
      setNotice({
        type: 'success',
        message: response.message || 'Application deleted successfully.',
      })

      if (applications.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1)
      } else {
        setReloadCount((count) => count + 1)
      }
    } catch (deleteError) {
      setApplicationToDelete(null)
      setNotice({ type: 'error', message: getRequestError(deleteError) })
    } finally {
      setDeletingId('')
    }
  }

  function clearFilters() {
    setSearchInput('')
    setSearch('')
    setStatus('')
    setJobType('')
    setSort('desc')
    setLimit(10)
    setPage(1)
  }

  const hasFilters = Boolean(searchInput || status || jobType || sort !== 'desc' || limit !== 10)
  const totalRecords = pagination?.totalRecords ?? 0
  const totalPages = pagination?.totalPages ?? 0
  const startRecord = totalRecords === 0 ? 0 : (page - 1) * limit + 1
  const endRecord = Math.min(page * limit, totalRecords)

  return (
    <div className="applications-page">
      <section className="applications-intro">
        <div>
          <p className="section-kicker">YOUR OPPORTUNITIES</p>
          <h2>Applications</h2>
          <p className="welcome-copy">Keep every role, follow-up, and next step in one place.</p>
        </div>
        <div aria-live="polite" className="applications-total">
          <strong>{loading || error ? '—' : totalRecords}</strong>
          <span>{!loading && !error && totalRecords === 1 ? 'application' : 'applications'}</span>
        </div>
        <Link className="button button--primary" to="/applications/new">
          Add application
        </Link>
      </section>

      {notice && (
        <div
          className={`alert ${notice.type === 'success' ? 'alert--success' : 'alert--error'}`}
          role={notice.type === 'success' ? 'status' : 'alert'}
        >
          <span>{notice.message}</span>
          <button
            aria-label="Dismiss message"
            className="notice-dismiss"
            onClick={() => setNotice(null)}
            type="button"
          >
            <FiX aria-hidden="true" />
          </button>
        </div>
      )}

      <section aria-label="Search and filter applications" className="panel application-filters">
        <div className="filter-heading">
          <div className="filter-heading-title">
            <FiFilter aria-hidden="true" />
            <h2>Find an application</h2>
          </div>
          {hasFilters && (
            <button className="clear-filters" onClick={clearFilters} type="button">
              Clear filters
              <FiX aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="filter-controls">
          <label className="search-field">
            <FiSearch aria-hidden="true" />
            <span className="visually-hidden">Search company or job title</span>
            <input
              onChange={(event) => {
                setSearchInput(event.target.value)
                setPage(1)
              }}
              placeholder="Search company or job title"
              type="search"
              value={searchInput}
            />
            {searchInput && (
              <button
                aria-label="Clear search"
                className="search-clear"
                onClick={() => {
                  setSearchInput('')
                  setPage(1)
                }}
                type="button"
              >
                <FiX aria-hidden="true" />
              </button>
            )}
          </label>

          <label className="filter-select">
            <span className="visually-hidden">Filter by status</span>
            <select
              onChange={(event) => {
                setStatus(event.target.value)
                setPage(1)
              }}
              value={status}
            >
              <option value="">All statuses</option>
              {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>

          <label className="filter-select">
            <span className="visually-hidden">Filter by job type</span>
            <select
              onChange={(event) => {
                setJobType(event.target.value)
                setPage(1)
              }}
              value={jobType}
            >
              <option value="">All job types</option>
              {jobTypes.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>

          <label className="filter-select filter-select--sort">
            <span className="visually-hidden">Sort by application date</span>
            <select
              onChange={(event) => {
                setSort(event.target.value)
                setPage(1)
              }}
              value={sort}
            >
              <option value="desc">Newest first</option>
              <option value="asc">Oldest first</option>
            </select>
          </label>
        </div>
      </section>

      <section aria-labelledby="applications-table-heading" className="panel applications-panel">
        <div className="applications-table-heading">
          <div>
            <h2 id="applications-table-heading">All applications</h2>
            <p>
              {loading
                ? 'Loading your applications…'
                : error
                  ? 'Application totals are unavailable.'
                  : `Showing ${startRecord}–${endRecord} of ${totalRecords}`}
            </p>
          </div>
          {error && (
            <button
              className="button button--outline retry-button"
              onClick={() => setReloadCount((count) => count + 1)}
              type="button"
            >
              Try again
            </button>
          )}
        </div>

        {error ? (
          <div className="applications-state applications-state--error" role="alert">
            <FiAlertCircle aria-hidden="true" />
            <h3>Couldn’t load applications</h3>
            <p>{error}</p>
          </div>
        ) : loading ? (
          <div aria-label="Loading applications" className="applications-loading">
            {[0, 1, 2, 3, 4].map((item) => <div className="skeleton skeleton--row" key={item} />)}
          </div>
        ) : applications.length === 0 ? (
          <div className="applications-state">
            <span className="empty-state-icon"><FiSearch aria-hidden="true" /></span>
            <h3>{hasFilters ? 'No matching applications' : 'No applications yet'}</h3>
            <p>
              {hasFilters
                ? 'Try adjusting your search or filters to find what you’re looking for.'
                : 'Applications you track will appear here.'}
            </p>
            {hasFilters && (
              <button className="button button--outline" onClick={clearFilters} type="button">
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="applications-table-scroll">
            <table className="applications-table">
              <thead>
                <tr>
                  <th scope="col">Company name</th>
                  <th scope="col">Job title</th>
                  <th scope="col">Job type</th>
                  <th scope="col">Location</th>
                  <th scope="col">Application date</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((application) => (
                  <tr key={application._id}>
                    <td className="applications-company">{application.companyName}</td>
                    <td>{application.jobTitle}</td>
                    <td>{application.jobType || '—'}</td>
                    <td>{application.location || '—'}</td>
                    <td className="applications-date">{formatDate(application.applicationDate)}</td>
                    <td>
                      <span className={`status-badge ${statusClass(application.status)}`}>
                        {application.status}
                      </span>
                    </td>
                    <td>
                      <div className="application-actions">
                        <Link
                          aria-label={`View ${application.companyName} application`}
                          className="table-action"
                          title="View application"
                          to={`/applications/${application._id}`}
                        >
                          <FiEye aria-hidden="true" />
                        </Link>
                        <Link
                          aria-label={`Edit ${application.companyName} application`}
                          className="table-action table-action--edit"
                          title="Edit application"
                          to={`/applications/${application._id}/edit`}
                        >
                          <FiEdit2 aria-hidden="true" />
                        </Link>
                        <button
                          aria-label={`Delete ${application.companyName} application`}
                          className="table-action table-action--delete"
                          disabled={Boolean(deletingId)}
                          onClick={() => setApplicationToDelete(application)}
                          title="Delete application"
                          type="button"
                        >
                          <FiTrash2 aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!error && !loading && totalPages > 0 && (
          <div className="applications-pagination">
            <label className="page-size-select">
              <span>Rows per page</span>
              <select
                onChange={(event) => {
                  setLimit(Number(event.target.value))
                  setPage(1)
                }}
                value={limit}
              >
                {[10, 25, 50].map((size) => <option key={size} value={size}>{size}</option>)}
              </select>
            </label>
            <div className="page-navigation">
              <span>Page {page} of {totalPages}</span>
              <button
                aria-label="Previous page"
                className="page-button"
                disabled={page <= 1}
                onClick={() => setPage((currentPage) => currentPage - 1)}
                type="button"
              >
                <FiChevronLeft aria-hidden="true" />
              </button>
              <button
                aria-label="Next page"
                className="page-button"
                disabled={page >= totalPages}
                onClick={() => setPage((currentPage) => currentPage + 1)}
                type="button"
              >
                <FiChevronRight aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>

      {applicationToDelete && (
        <div className="dialog-backdrop">
          <section
            aria-describedby="delete-application-description"
            aria-labelledby="delete-application-title"
            aria-modal="true"
            className="delete-dialog"
            role="alertdialog"
          >
            <div className="delete-dialog-icon"><FiTrash2 aria-hidden="true" /></div>
            <h2 id="delete-application-title">Delete this application?</h2>
            <p id="delete-application-description">
              This will permanently remove the {applicationToDelete.jobTitle} application at{' '}
              {applicationToDelete.companyName}.
            </p>
            <div className="delete-dialog-actions">
              <button
                className="button button--outline"
                disabled={Boolean(deletingId)}
                onClick={() => setApplicationToDelete(null)}
                type="button"
              >
                Cancel
              </button>
              <button
                className="button button--danger"
                disabled={Boolean(deletingId)}
                onClick={handleDelete}
                type="button"
              >
                {deletingId ? 'Deleting…' : 'Delete application'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default Applications
