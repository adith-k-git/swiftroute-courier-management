import { useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import Home from './pages/Home.jsx';
import BookShipment from './pages/BookShipment.jsx';
import TrackSearch from './pages/TrackSearch.jsx';
import TrackShipment from './pages/TrackShipment.jsx';
import Login from './pages/Login.jsx';
import AdminOverview from './pages/admin/AdminOverview.jsx';
import AdminShipments from './pages/admin/AdminShipments.jsx';
import AdminAgents from './pages/admin/AdminAgents.jsx';
import AgentDashboard from './pages/agent/AgentDashboard.jsx';
import NotFound from './pages/NotFound.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/book" element={<BookShipment />} />
      <Route path="/track" element={<TrackSearch />} />
      <Route path="/track/:trackingId" element={<TrackShipment />} />
      <Route path="/login" element={<Login />} />

      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminOverview />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/shipments"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminShipments />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/agents"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminAgents />
          </ProtectedRoute>
        }
      />
      <Route
        path="/agent"
        element={
          <ProtectedRoute roles={['agent']}>
            <AgentDashboard />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
