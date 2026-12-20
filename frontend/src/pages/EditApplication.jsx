import { useEffect, useState } from 'react'
import { FiArrowLeft, FiBriefcase, FiLoader, FiSave } from 'react-icons/fi'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getJobById, getRequestError, updateJob } from '../services/jobs.js'
import {
  initialApplicationForm,
  jobTypes,
  statuses,
  validateApplicationForm,
} from '../utils/applicationForm.js'

function formatDateForInput(value) {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10)
}

function toApplicationForm(application) {
  return Object.fromEntries(
    Object.keys(initialApplicationForm).map((field) => [
      field,
      field === 'applicationDate'
        ? formatDateForInput(application[field])
        : field === 'status'
          ? application[field] || 'Applied'
          : application[field] == null
            ? ''
            : String(application[field]),
    ]),
  )
}

function EditApplication() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(initialApplicationForm)
  const [originalApplication, setOriginalApplication] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(true)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [saving, setSaving] = useState(false)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadApplication() {
      setLoading(true)
      setLoadError('')
      setOriginalApplication(null)
      setErrors({})
      try {
        const response = await getJobById(id, controller.signal)
        if (!response.success || !response.data) {
          throw new Error(response.message || 'Application not found.')
        }

        setOriginalApplication(response.data)
        setForm(toApplicationForm(response.data))
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setLoadError(getRequestError(requestError))
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadApplication()

    return () => controller.abort()
  }, [id, retryCount])

  function updateField(event) {
    const { name, value } = event.target
    setForm((currentForm) => ({ ...currentForm, [name]: value }))
    setErrors((currentErrors) => {
      if (!currentErrors[name]) return currentErrors
      const nextErrors = { ...currentErrors }
      delete nextErrors[name]
      return nextErrors
    })
    setSubmitError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const validationErrors = validateApplicationForm(form, {
      originalSalary: originalApplication?.salary,
    })
    setErrors(validationErrors)
    setSubmitError('')
    if (Object.keys(validationErrors).length > 0) return

    const payload = {
      companyName: form.companyName.trim(),
      jobTitle: form.jobTitle.trim(),
      jobType: form.jobType || null,
      location: form.location.trim(),
      salary: form.salary.trim(),
      jobDescription: form.jobDescription.trim(),
      applicationDate: form.applicationDate || null,
      status: form.status,
      jobLink: form.jobLink.trim(),
      notes: form.notes.trim(),
    }

    setSaving(true)
    try {
      const response = await updateJob(id, payload)
      if (!response.success || !response.data) {
        throw new Error(response.message || 'The application could not be updated.')
      }

      navigate('/applications', {
        state: {
          applicationNotice: response.message || 'Application updated successfully.',
        },
      })
    } catch (requestError) {
      const serverErrors = requestError?.response?.data?.errors
      if (serverErrors && typeof serverErrors === 'object') {
        const fieldErrors = Object.fromEntries(
          Object.entries(serverErrors).filter(([field]) => field in initialApplicationForm),
        )
        setErrors((currentErrors) => ({ ...currentErrors, ...fieldErrors }))
      }
      setSubmitError(getRequestError(requestError))
    } finally {
      setSaving(false)
    }
  }

  function fieldClass(name) {
    return `form-control${errors[name] ? ' form-control--invalid' : ''}`
  }

  if (loading) {
    return (
      <div className="add-application-page">
        <div className="form-page-heading">
          <div>
            <p className="section-kicker">YOUR OPPORTUNITIES</p>
            <h2>Edit Application</h2>
            <p className="welcome-copy">Loading application details…</p>
          </div>
        </div>
        <div aria-label="Loading application details" className="edit-form-loading">
          {[0, 1, 2].map((item) => (
            <div className="panel edit-form-skeleton" key={item}>
              <span className="skeleton skeleton--bar" />
              <span className="skeleton skeleton--row" />
              <span className="skeleton skeleton--row" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (loadError || !originalApplication) {
    return (
      <div className="add-application-page">
        <div className="form-page-heading">
          <div>
            <Link className="back-link" to="/applications">
              <FiArrowLeft aria-hidden="true" />
              Back to applications
            </Link>
            <p className="section-kicker">YOUR OPPORTUNITIES</p>
            <h2>Edit Application</h2>
          </div>
        </div>
        <section className="panel edit-load-error" role="alert">
          <h3>Couldn’t load this application</h3>
          <p>{loadError || 'The requested application could not be found.'}</p>
          <div className="edit-load-actions">
            <button
              className="button button--outline"
              onClick={() => setRetryCount((count) => count + 1)}
              type="button"
            >
              Try again
            </button>
            <Link className="button button--primary" to="/applications">Back to applications</Link>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="add-application-page">
      <div className="form-page-heading">
        <div>
          <Link className="back-link" to="/applications">
            <FiArrowLeft aria-hidden="true" />
            Back to applications
          </Link>
          <p className="section-kicker">UPDATE YOUR OPPORTUNITY</p>
          <h2>Edit Application</h2>
          <p className="welcome-copy">
            Update the details for {originalApplication.companyName}.
          </p>
        </div>
      </div>

      {submitError && (
        <div className="alert alert--error form-submit-error" role="alert">
          {submitError}
        </div>
      )}

      <form className="application-form" noValidate onSubmit={handleSubmit}>
        <section aria-labelledby="edit-role-section-title" className="panel form-section">
          <div className="form-section-heading">
            <span className="form-section-icon"><FiBriefcase aria-hidden="true" /></span>
            <div>
              <h3 id="edit-role-section-title">Role details</h3>
              <p>Update the company and position information.</p>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="companyName">Company name <span aria-hidden="true">*</span></label>
              <input
                aria-describedby={errors.companyName ? 'companyName-error' : undefined}
                aria-invalid={Boolean(errors.companyName)}
                autoComplete="organization"
                className={fieldClass('companyName')}
                id="companyName"
                maxLength={120}
                name="companyName"
                onChange={updateField}
                value={form.companyName}
              />
              {errors.companyName && <span className="field-error" id="companyName-error">{errors.companyName}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="jobTitle">Job title <span aria-hidden="true">*</span></label>
              <input
                aria-describedby={errors.jobTitle ? 'jobTitle-error' : undefined}
                aria-invalid={Boolean(errors.jobTitle)}
                className={fieldClass('jobTitle')}
                id="jobTitle"
                maxLength={120}
                name="jobTitle"
                onChange={updateField}
                value={form.jobTitle}
              />
              {errors.jobTitle && <span className="field-error" id="jobTitle-error">{errors.jobTitle}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="jobType">Job type</label>
              <select
                aria-describedby={errors.jobType ? 'jobType-error' : undefined}
                aria-invalid={Boolean(errors.jobType)}
                className={fieldClass('jobType')}
                id="jobType"
                name="jobType"
                onChange={updateField}
                value={form.jobType}
              >
                <option value="">Select a job type</option>
                {jobTypes.map((jobType) => <option key={jobType} value={jobType}>{jobType}</option>)}
              </select>
              {errors.jobType && <span className="field-error" id="jobType-error">{errors.jobType}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="location">Location</label>
              <input
                className={fieldClass('location')}
                id="location"
                maxLength={120}
                name="location"
                onChange={updateField}
                value={form.location}
              />
            </div>
          </div>
        </section>

        <section aria-labelledby="edit-tracking-section-title" className="panel form-section">
          <div className="form-section-heading">
            <span className="form-section-number">02</span>
            <div>
              <h3 id="edit-tracking-section-title">Application progress</h3>
              <p>Keep the current status and key dates up to date.</p>
            </div>
          </div>

          <div className="form-grid form-grid--three">
            <div className="form-field">
              <label htmlFor="applicationDate">Application date</label>
              <input
                className={fieldClass('applicationDate')}
                id="applicationDate"
                name="applicationDate"
                onChange={updateField}
                type="date"
                value={form.applicationDate}
              />
            </div>

            <div className="form-field">
              <label htmlFor="status">Status</label>
              <select
                aria-describedby={errors.status ? 'status-error' : undefined}
                aria-invalid={Boolean(errors.status)}
                className={fieldClass('status')}
                id="status"
                name="status"
                onChange={updateField}
                value={form.status}
              >
                {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
              {errors.status && <span className="field-error" id="status-error">{errors.status}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="salary">Salary</label>
              <input
                aria-describedby={errors.salary ? 'salary-error' : undefined}
                aria-invalid={Boolean(errors.salary)}
                className={fieldClass('salary')}
                id="salary"
                inputMode="decimal"
                maxLength={80}
                name="salary"
                onChange={updateField}
                placeholder="e.g. 85000"
                value={form.salary}
              />
              {errors.salary
                ? <span className="field-error" id="salary-error">{errors.salary}</span>
                : <span className="field-hint">Enter a non-negative number. Existing salary text is preserved until changed.</span>}
            </div>
          </div>
        </section>

        <section aria-labelledby="edit-details-section-title" className="panel form-section">
          <div className="form-section-heading">
            <span className="form-section-number">03</span>
            <div>
              <h3 id="edit-details-section-title">More details</h3>
              <p>Save the job posting and any notes you want to remember.</p>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-field form-field--full">
              <label htmlFor="jobLink">Job link</label>
              <input
                aria-describedby={errors.jobLink ? 'jobLink-error' : 'jobLink-hint'}
                aria-invalid={Boolean(errors.jobLink)}
                className={fieldClass('jobLink')}
                id="jobLink"
                maxLength={2048}
                name="jobLink"
                onChange={updateField}
                placeholder="https://company.com/careers/role"
                type="url"
                value={form.jobLink}
              />
              {errors.jobLink
                ? <span className="field-error" id="jobLink-error">{errors.jobLink}</span>
                : <span className="field-hint" id="jobLink-hint">Include https:// or http://</span>}
            </div>

            <div className="form-field form-field--full">
              <label htmlFor="jobDescription">Job description</label>
              <textarea
                className={fieldClass('jobDescription')}
                id="jobDescription"
                maxLength={5000}
                name="jobDescription"
                onChange={updateField}
                placeholder="What stands out about this role?"
                rows="4"
                value={form.jobDescription}
              />
            </div>

            <div className="form-field form-field--full">
              <label htmlFor="notes">Notes</label>
              <textarea
                className={fieldClass('notes')}
                id="notes"
                maxLength={3000}
                name="notes"
                onChange={updateField}
                placeholder="Recruiter contact, follow-up reminders, interview notes…"
                rows="3"
                value={form.notes}
              />
            </div>
          </div>
        </section>

        <div className="form-actions">
          <Link className="button button--outline" to="/applications">Cancel</Link>
          <button className="button button--primary form-submit-button" disabled={saving} type="submit">
            {saving ? <FiLoader aria-hidden="true" className="submit-spinner" /> : <FiSave aria-hidden="true" />}
            {saving ? 'Saving changes…' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default EditApplication
