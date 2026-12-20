import { FiClock } from 'react-icons/fi'

function ComingSoon({ title }) {
  return (
    <section className="coming-soon panel">
      <span className="coming-soon-icon"><FiClock aria-hidden="true" /></span>
      <h2>{title} is coming next</h2>
      <p>This section will be built in the next development stage.</p>
    </section>
  )
}

export default ComingSoon
