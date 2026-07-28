import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  DashboardIcon, BriefcaseIcon, UserIcon, LinkedInIcon, StarIcon,
  CalendarIcon, FileTextIcon, BarChartIcon, CpuIcon, WifiIcon, LockIcon, TrashIcon, SparklesIcon,
} from '../common/Icons';
import { useApp } from '../../context/AppContext';
import './Sidebar.css';

const NavItem = ({ to, icon, label, badge }: {
  to: string; icon: React.ReactNode; label: string; badge?: number;
}) => (
  <NavLink to={to} className={({ isActive }) => `nav-btn ${isActive ? 'active' : ''}`}>
    <span className="nav-icon-svg">{icon}</span>
    <span className="nav-label">{label}</span>
    {badge !== undefined && badge > 0 && (
      <span className="nav-badge show">{badge}</span>
    )}
  </NavLink>
);

const NavGroup = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="nav-group">
    <div className="nav-group-label">{label}</div>
    {children}
  </div>
);

export const Sidebar = () => {
  const { state, clearAllData } = useApp();
  const [confirmClear, setConfirmClear] = useState(false);
  const scheduledIV = state.interviews.filter(i => i.status === 'scheduled').length;
  const sentOffers = state.offers.filter(o => o.status === 'sent').length;
  const totalItems = state.jobs.length + state.candidates.length +
    state.linkedIn.length + state.interviews.length + state.offers.length;

  const handleClear = () => {
    if (confirmClear) { clearAllData(); setConfirmClear(false); }
    else { setConfirmClear(true); setTimeout(() => setConfirmClear(false), 3000); }
  };

  return (
    <aside className="sidebar">

      {/* ── BRAND SECTION ── */}
      <div className="sidebar-brand">
        <div className="brand-glow-ring" />

        {/* Icon + App name */}
        <div className="brand-icon-wrap">
          <SparklesIcon size={28} />
        </div>

        <div className="brand-app-name">Talent Portal</div>
        <div className="brand-app-sub">AI Recruitment Platform</div>

        <div className="brand-portal-label">
          <span className="brand-portal-dot" />
          <span className="brand-portal-text">Powered by Claude AI</span>
          <span className="brand-portal-dot" />
        </div>

        <div className="brand-divider" />
      </div>

      {/* ── NAVIGATION ── */}
      <NavGroup label="Overview">
        <NavItem to="/dashboard" icon={<DashboardIcon />} label="Dashboard" />
      </NavGroup>

      <NavGroup label="Jobs & Talent">
        <NavItem to="/jobs"       icon={<BriefcaseIcon />} label="Job Postings" />
        <NavItem to="/candidates" icon={<UserIcon />}      label="Candidates" />
        <NavItem to="/linkedin"   icon={<LinkedInIcon />}  label="LinkedIn Review" />
        <NavItem to="/matches"    icon={<StarIcon />}       label="Matches" />
      </NavGroup>

      <NavGroup label="Hiring">
        <NavItem to="/interviews" icon={<CalendarIcon />}  label="Interviews" badge={scheduledIV} />
        <NavItem to="/offers"     icon={<FileTextIcon />}  label="Offers"     badge={sentOffers} />
      </NavGroup>

      <NavGroup label="Analytics">
        <NavItem to="/reports" icon={<BarChartIcon />} label="Reports" />
      </NavGroup>

      {/* ── STATUS & FOOTER ── */}
      <div className="sidebar-status">
        <div className="autosave-badge">
          <span className="autosave-dot" />
          <div>
            <div className="autosave-label">Auto-saved to browser</div>
            <div className="autosave-sub">{totalItems} item{totalItems !== 1 ? 's' : ''} · persists on refresh</div>
          </div>
        </div>

        <div className="status-row">
          <span className="status-dot green" /><span className="status-icon"><CpuIcon /></span>
          <span className="status-dot-label">AI Engine Active</span>
        </div>
        <div className="status-row">
          <span className="status-dot blue" /><span className="status-icon"><WifiIcon /></span>
          <span className="status-dot-label">Teams Connected</span>
        </div>

        <button onClick={handleClear} className={`clear-btn ${confirmClear ? 'confirm' : ''}`}>
          <TrashIcon size={11} />
          {confirmClear ? 'Click again to confirm' : 'Clear all data'}
        </button>

        <div className="sidebar-enc">
          <LockIcon size={10} />
          <span>Encrypted · Claude AI</span>
        </div>
      </div>
    </aside>
  );
};
