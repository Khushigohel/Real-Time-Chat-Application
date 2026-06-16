import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Navbar  from './Navbar';
import '../../css/Layout.css';

/**
 * Layout — shell wrapper for all protected pages
 * Usage: <Layout pageTitle="Dashboard"><YourPage /></Layout>
 */
function Layout({ children, pageTitle }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className={`layout${sidebarOpen ? ' sidebar-open' : ''}`}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="layout-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <Sidebar onClose={() => setSidebarOpen(false)} />

      {/* Right column */}
      <div className="layout-right">
        <Navbar
          pageTitle={pageTitle}
          onMenuClick={() => setSidebarOpen((v) => !v)}
        />
        <main className="layout-main">{children}</main>
      </div>
    </div>
  );
}

export default Layout;
