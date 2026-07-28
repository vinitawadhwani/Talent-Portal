import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { Dashboard } from '../pages/Dashboard';
import { Jobs } from '../pages/Jobs';
import { Candidates } from '../pages/Candidates';
import { LinkedIn } from '../pages/LinkedIn';
import { Matches } from '../pages/Matches';
import { Interviews } from '../pages/Interviews';
import { Offers } from '../pages/Offers';
import { Reports } from '../pages/Reports';

export const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Layout />}>
      <Route index element={<Navigate to="/dashboard" replace />} />
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="jobs" element={<Jobs />} />
      <Route path="candidates" element={<Candidates />} />
      <Route path="linkedin" element={<LinkedIn />} />
      <Route path="matches" element={<Matches />} />
      <Route path="interviews" element={<Interviews />} />
      <Route path="offers" element={<Offers />} />
      <Route path="reports" element={<Reports />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Route>
  </Routes>
);
