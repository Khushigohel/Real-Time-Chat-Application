import React from 'react';
import '../../css/Common.css';

/**
 * EmptyState — shown when lists are empty
 * Props: icon (ReactNode), title, subtitle, action (ReactNode)
 */
function EmptyState({ icon, title, subtitle, action }) {
  return (
    <div className="empty-state" role="status">
      {icon && <div className="empty-state-icon" aria-hidden="true">{icon}</div>}
      <h3 className="empty-state-title">{title}</h3>
      {subtitle && <p className="empty-state-sub">{subtitle}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}

export default EmptyState;
