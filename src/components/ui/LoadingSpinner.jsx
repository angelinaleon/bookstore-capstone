/** Accessible spinner. Pass `label` to describe what is loading. */
function LoadingSpinner({ label = 'Loading' }) {
  return (
    <span className="spinner" role="status">
      <span className="spinner__ring" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  )
}

export default LoadingSpinner
