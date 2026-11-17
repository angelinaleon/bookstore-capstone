/** Friendly "nothing here" panel. `icon` is a lucide component; `action` is any node (usually a Button). */
function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="empty-state">
      {Icon && <Icon className="empty-state__icon" size={40} aria-hidden="true" />}
      <h2 className="empty-state__title">{title}</h2>
      {description && <p className="empty-state__description">{description}</p>}
      {action}
    </div>
  )
}

export default EmptyState
