import { useState } from 'react'
import { FiArrowLeft, FiBriefcase, FiLoader, FiSave } from 'react-icons/fi'
import { Link, useNavigate } from 'react-router-dom'
import { createJob, getRequestError } from '../services/jobs.js'
import {
  initialApplicationForm,
  jobTypes,
  statuses,
  validateApplicationForm,
} from '../utils/applicationForm.js'

function AddApplication() {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialApplicationForm)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [saving, setSaving] = useState(false)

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
    const validationErrors = validateApplicationForm(form)
    setErrors(validationErrors)
    setSubmitError('')
    if (Object.keys(validationErrors).length > 0) return

    const payload = {
      companyName: form.companyName.trim(),
      jobTitle: form.jobTitle.trim(),
      status: form.status,
    }

    for (const field of ['jobType', 'location', 'jobDescription', 'applicationDate', 'jobLink', 'notes']) {
      if (form[field].trim()) payload[field] = form[field].trim()
    }
    if (form.salary.trim()) payload.salary = form.salary.trim()

    setSaving(true)
    try {
      const response = await createJob(payload)
      if (!response.success || !response.data) {
        throw new Error(response.message || 'The application could not be saved.')
      }

      navigate('/applications', {
        state: {
          applicationNotice: response.message || 'Application added successfully.',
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

  return (
    <div className="add-application-page">
      <div className="form-page-heading">
        <div>
          <Link className="back-link" to="/applications">
            <FiArrowLeft aria-hidden="true" />
            Back to applications
          </Link>
          <p className="section-kicker">GROW YOUR OPPORTUNITIES</p>
          <h2>Add application</h2>
          <p className="welcome-copy">Capture the details now. Keep the momentum going later.</p>
        </div>
      </div>

      {submitError && (
        <div className="alert alert--error form-submit-error" role="alert">
          {submitError}
        </div>
      )}

      <form className="application-form" noValidate onSubmit={handleSubmit}>
        <section aria-labelledby="role-section-title" className="panel form-section">
          <div className="form-section-heading">
            <span className="form-section-icon"><FiBriefcase aria-hidden="true" /></span>
            <div>
              <h3 id="role-section-title">Role details</h3>
              <p>Start with the company and position you’re pursuing.</p>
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
                placeholder="e.g. Northstar Labs"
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
                placeholder="e.g. Product Designer"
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
                placeholder="e.g. Toronto, ON or Remote"
                value={form.location}
              />
            </div>
          </div>
        </section>

        <section aria-labelledby="tracking-section-title" className="panel form-section">
          <div className="form-section-heading">
            <span className="form-section-number">02</span>
            <div>
              <h3 id="tracking-section-title">Application progress</h3>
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
              <div className="salary-input">
                <span aria-hidden="true">$</span>
                <input
                  aria-describedby={errors.salary ? 'salary-error' : undefined}
                  aria-invalid={Boolean(errors.salary)}
                  className={fieldClass('salary')}
                  id="salary"
                  min="0"
                  name="salary"
                  onChange={updateField}
                  placeholder="e.g. 85000"
                  step="any"
                  type="number"
                  value={form.salary}
                />
              </div>
              {errors.salary && <span className="field-error" id="salary-error">{errors.salary}</span>}
            </div>
          </div>
        </section>

        <section aria-labelledby="details-section-title" className="panel form-section">
          <div className="form-section-heading">
            <span className="form-section-number">03</span>
            <div>
              <h3 id="details-section-title">More details</h3>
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
            {saving ? 'Saving application…' : 'Save application'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default AddApplication
