import React from 'react';
import { useLocation } from 'react-router-dom';
import { SparklesIcon, WifiIcon } from '../common/Icons';

const PAGE_NAMES: Record<string, string> = {
  '/dashboard':'Dashboard', '/jobs':'Job Postings', '/candidates':'Candidates',
  '/linkedin':'LinkedIn Review', '/matches':'Matches', '/interviews':'Interviews',
  '/offers':'Offers', '/reports':'Reports',
};

export const Topbar = () => {
  const { pathname } = useLocation();
  const pageName = PAGE_NAMES[pathname] || 'Dashboard';

  return (
    <div className="topbar">
      <div className="topbar-left">
        <div className="page-breadcrumb">
          <span style={{ color:'var(--muted)', fontWeight:400 }}>Talent Portal</span>
          <span className="bc-sep">/</span>
          <span>{pageName}</span>
        </div>
      </div>
      <div className="topbar-right">
        <div className="topbar-chip">
          <span className="dot"/>
          <SparklesIcon size={12}/> AI Active
        </div>
        <div className="topbar-chip topbar-chip-teams">
          <WifiIcon size={12}/> Teams Ready
        </div>
      </div>
    </div>
  );
};
