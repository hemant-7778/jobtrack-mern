export const jobTypes = ['Full-time', 'Part-time', 'Internship', 'Remote']

export const statuses = [
  'Applied',
  'Under Review',
  'Interview Scheduled',
  'Selected',
  'Rejected',
]

export const initialApplicationForm = {
  companyName: '',
  jobTitle: '',
  jobType: '',
  location: '',
  salary: '',
  jobDescription: '',
  applicationDate: '',
  status: 'Applied',
  jobLink: '',
  notes: '',
}

export function validateApplicationForm(form, options = {}) {
  const errors = {}
  if (!form.companyName.trim()) errors.companyName = 'Company name is required.'
  if (!form.jobTitle.trim()) errors.jobTitle = 'Job title is required.'

  if (form.jobType && !jobTypes.includes(form.jobType)) {
    errors.jobType = 'Select a valid job type.'
  }

  if (form.salary.trim()) {
    const salary = Number(form.salary)
    const unchangedLegacySalary = options.originalSalary != null
      && form.salary.trim() === String(options.originalSalary).trim()
    if ((!Number.isFinite(salary) || salary < 0) && !unchangedLegacySalary) {
      errors.salary = 'Salary must be a non-negative number.'
    }
  }

  if (form.status && !statuses.includes(form.status)) {
    errors.status = 'Select a valid application status.'
  }

  if (form.jobLink.trim()) {
    try {
      const url = new URL(form.jobLink.trim())
      if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) {
        errors.jobLink = 'Enter a valid URL, including http:// or https://.'
      }
    } catch {
      errors.jobLink = 'Enter a valid URL, including http:// or https://.'
    }
  }

  return errors
}
