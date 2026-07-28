import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export const Layout = () => (
  <div className="shell">
    <div className="orb orb1" /><div className="orb orb2" />
    <div className="orb orb3" /><div className="orb orb4" />
    <Sidebar />
    <div className="main-area">
      <Topbar />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  </div>
);
