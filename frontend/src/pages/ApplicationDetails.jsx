import { useEffect, useState } from 'react'
import {
  FiArrowLeft,
  FiBriefcase,
  FiCalendar,
  FiClock,
  FiEdit2,
  FiExternalLink,
  FiMapPin,
  FiTrash2,
} from 'react-icons/fi'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deleteJob, getJobById, getRequestError } from '../services/jobs.js'

function formatDate(value, includeTime = false) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat('en', includeTime
    ? { dateStyle: 'medium', timeStyle: 'short' }
    : { dateStyle: 'medium' }).format(date)
}

function statusClass(status = '') {
  return `status-badge--${status.toLowerCase().replaceAll(' ', '-')}`
}

function getInitials(companyName = '') {
  return companyName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
}

function getSafeJobUrl(value) {
  if (!value) return ''
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) ? url.href : ''
  } catch {
    return ''
  }
}

function ApplicationDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [application, setApplication] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [actionError, setActionError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadApplication() {
      setLoading(true)
      setLoadError('')
      setNotFound(false)
      setApplication(null)
      try {
        const response = await getJobById(id, controller.signal)
        if (!response.success || !response.data) {
          throw new Error(response.message || 'Application not found.')
        }
        setApplication(response.data)
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setLoadError(getRequestError(requestError))
          setNotFound(
            requestError?.response?.status === 404
              || requestError?.response?.data?.message === 'Invalid job ID',
          )
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadApplication()
    return () => controller.abort()
  }, [id, retryCount])

  async function handleDelete() {
    if (!application || deleting) return

    setDeleting(true)
    setActionError('')
    try {
      const response = await deleteJob(application._id)
      if (!response.success) {
        throw new Error(response.message || 'The application could not be deleted.')
      }
      navigate('/applications', {
        state: {
          applicationNotice: response.message || 'Application deleted successfully.',
        },
      })
    } catch (requestError) {
      setDeleteDialogOpen(false)
      setActionError(getRequestError(requestError))
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="details-page">
        <div className="details-loading-heading">
          <span className="skeleton skeleton--number" />
          <span className="skeleton skeleton--row" />
        </div>
        <div aria-label="Loading application details" className="details-loading-grid">
          {[0, 1].map((item) => (
            <section className="panel details-loading-panel" key={item}>
              <span className="skeleton skeleton--bar" />
              {[0, 1, 2, 3].map((row) => <span className="skeleton skeleton--row" key={row} />)}
            </section>
          ))}
        </div>
      </div>
    )
  }

  if (!application) {
    return (
      <div className="details-page">
        <Link className="back-link details-back-link" to="/applications">
          <FiArrowLeft aria-hidden="true" />
          Back to Applications
        </Link>
        <section className="panel details-error-state" role="alert">
          <span className="details-error-icon"><FiBriefcase aria-hidden="true" /></span>
          <h2>{notFound ? 'Application not found' : 'Couldn’t load application'}</h2>
          <p>
            {notFound
              ? 'This application may have been removed, or the link may be invalid.'
              : loadError || 'Please try again in a moment.'}
          </p>
          <div className="details-error-actions">
            {!notFound && (
              <button
                className="button button--outline"
                onClick={() => setRetryCount((count) => count + 1)}
                type="button"
              >
                Try again
              </button>
            )}
            <Link className="button button--primary" to="/applications">Back to Applications</Link>
          </div>
        </section>
      </div>
    )
  }

  const jobUrl = getSafeJobUrl(application.jobLink)

  return (
    <div className="details-page">
      <div className="details-topline">
        <Link className="back-link details-back-link" to="/applications">
          <FiArrowLeft aria-hidden="true" />
          Back to Applications
        </Link>
        <div className="details-actions">
          <Link className="button button--outline" to={`/applications/${application._id}/edit`}>
            <FiEdit2 aria-hidden="true" />
            Edit Application
          </Link>
          <button
            className="button button--danger details-delete-button"
            onClick={() => {
              setActionError('')
              setDeleteDialogOpen(true)
            }}
            type="button"
          >
            <FiTrash2 aria-hidden="true" />
            Delete
          </button>
        </div>
      </div>

      {actionError && (
        <div className="alert alert--error" role="alert">
          <span>{actionError}</span>
        </div>
      )}

      <header className="panel details-hero">
        <span className="details-company-avatar">{getInitials(application.companyName)}</span>
        <div className="details-hero-copy">
          <p className="section-kicker">APPLICATION DETAILS</p>
          <h1>{application.jobTitle}</h1>
          <div className="details-company-line">
            <span>{application.companyName}</span>
            {application.location && (
              <>
                <span aria-hidden="true" className="details-separator">·</span>
                <span><FiMapPin aria-hidden="true" />{application.location}</span>
              </>
            )}
          </div>
        </div>
        <span className={`status-badge details-status ${statusClass(application.status)}`}>
          {application.status || '—'}
        </span>
      </header>

      <div className="details-content-grid">
        <section aria-labelledby="basic-information-heading" className="panel details-panel">
          <div className="details-panel-heading">
            <span className="details-heading-icon"><FiBriefcase aria-hidden="true" /></span>
            <div>
              <h2 id="basic-information-heading">Basic information</h2>
              <p>Role and opportunity at a glance.</p>
            </div>
          </div>

          <dl className="details-fields">
            <div className="details-field">
              <dt>Company name</dt>
              <dd>{application.companyName || '—'}</dd>
            </div>
            <div className="details-field">
              <dt>Job title</dt>
              <dd>{application.jobTitle || '—'}</dd>
            </div>
            <div className="details-field">
              <dt>Job type</dt>
              <dd>{application.jobType || '—'}</dd>
            </div>
            <div className="details-field">
              <dt>Location</dt>
              <dd>{application.location || '—'}</dd>
            </div>
            <div className="details-field">
              <dt>Salary</dt>
              <dd>{application.salary || '—'}</dd>
            </div>
            <div className="details-field">
              <dt>Application status</dt>
              <dd>
                <span className={`status-badge ${statusClass(application.status)}`}>
                  {application.status || '—'}
                </span>
              </dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="application-information-heading" className="panel details-panel">
          <div className="details-panel-heading">
            <span className="details-heading-icon details-heading-icon--amber">
              <FiCalendar aria-hidden="true" />
            </span>
            <div>
              <h2 id="application-information-heading">Application information</h2>
              <p>Posting, description, and personal notes.</p>
            </div>
          </div>

          <dl className="details-fields details-fields--single">
            <div className="details-field">
              <dt>Application date</dt>
              <dd>{formatDate(application.applicationDate)}</dd>
            </div>
            <div className="details-field details-field--block">
              <dt>Job description</dt>
              <dd className="details-long-text">{application.jobDescription || 'No description provided.'}</dd>
            </div>
            <div className="details-field">
              <dt>Job link</dt>
              <dd>
                {jobUrl
                  ? <a className="details-job-link" href={jobUrl} rel="noopener noreferrer" target="_blank">
                      <span>{application.jobLink}</span>
                      <FiExternalLink aria-hidden="true" />
                    </a>
                  : application.jobLink || '—'}
              </dd>
            </div>
            <div className="details-field details-field--block">
              <dt>Notes</dt>
              <dd className="details-long-text">{application.notes || 'No notes added.'}</dd>
            </div>
          </dl>

          <div className="details-metadata">
            <div>
              <FiClock aria-hidden="true" />
              <span>Created</span>
              <strong>{formatDate(application.createdAt, true)}</strong>
            </div>
            <div>
              <FiClock aria-hidden="true" />
              <span>Last updated</span>
              <strong>{formatDate(application.updatedAt, true)}</strong>
            </div>
          </div>
        </section>
      </div>

      {deleteDialogOpen && (
        <div className="dialog-backdrop">
          <section
            aria-describedby="details-delete-description"
            aria-labelledby="details-delete-title"
            aria-modal="true"
            className="delete-dialog"
            role="alertdialog"
          >
            <div className="delete-dialog-icon"><FiTrash2 aria-hidden="true" /></div>
            <h2 id="details-delete-title">Delete this application?</h2>
            <p id="details-delete-description">
              This will permanently remove the {application.jobTitle} application at{' '}
              {application.companyName}.
            </p>
            <div className="delete-dialog-actions">
              <button
                className="button button--outline"
                disabled={deleting}
                onClick={() => setDeleteDialogOpen(false)}
                type="button"
              >
                Cancel
              </button>
              <button
                className="button button--danger"
                disabled={deleting}
                onClick={handleDelete}
                type="button"
              >
                {deleting ? 'Deleting…' : 'Delete application'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default ApplicationDetails
