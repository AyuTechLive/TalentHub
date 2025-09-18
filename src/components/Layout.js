import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { Briefcase, Users, Kanban, ClipboardList } from 'lucide-react';

const Layout = () => {
  return (
    <div className="layout">
      <nav className="navbar">
        <div className="navbar-content">
          <div className="navbar-brand">
            TalentFlow
          </div>
          <ul className="navbar-nav">
            <li>
              <NavLink 
                to="/jobs" 
                className={({ isActive }) => isActive ? 'active' : ''}
              >
                <Briefcase size={16} />
                Jobs
              </NavLink>
            </li>
            <li>
              <NavLink 
                to="/candidates" 
                className={({ isActive }) => isActive ? 'active' : ''}
              >
                <Users size={16} />
                Candidates
              </NavLink>
            </li>
            <li>
              <NavLink 
                to="/kanban" 
                className={({ isActive }) => isActive ? 'active' : ''}
              >
                <Kanban size={16} />
                Kanban
              </NavLink>
            </li>
          </ul>
        </div>
      </nav>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;