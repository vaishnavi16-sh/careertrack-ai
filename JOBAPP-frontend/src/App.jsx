import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './layouts/Layout';
import Dashboard from './pages/Dashboard';
import Applications from './pages/Applications';
import AITools from './pages/AITools';
import ApplicationDetails from './pages/ApplicationDetails';
import Login from './pages/Login';
import LoadingState from './components/LoadingState';
import { useAuth } from './context/AuthContext';
import { getJobs, createJob, updateJob, deleteJob } from './api/jobs';

// Blocks private routes until a session exists.
function RequireAuth({ children }) {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingState label="Loading your workspace..." />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return children;
}

export default function App() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  useEffect(() => {
    // (Re)load applications whenever the logged-in user changes; clear on logout.
    if (!user) {
      setApplications([]);
      return;
    }

    getJobs()
      .then(setApplications)
      .catch((err) => console.error('Failed to load applications:', err));
  }, [user]);

  const addApplication = async (data, note) => {
    try {
      const created = await createJob({
        ...data,
        timeline: [
          {
            date: data.applicationDate,
            event: 'Application submitted',
            description: note,
          },
        ],
      });
      setApplications((prev) => [created, ...prev]);
    } catch (err) {
      console.error('Failed to save application:', err);
    }
  };

  const editApplication = async (id, updates) => {
    try {
      const updated = await updateJob(id, updates);
      setApplications((prev) => prev.map((a) => (a.id === id ? updated : a)));
    } catch (err) {
      console.error('Failed to update application:', err);
    }
  };

  const removeApplication = async (id) => {
    try {
      await deleteJob(id);
      setApplications((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      console.error('Failed to delete application:', err);
    }
  };

  const handleQuickAdd = (data) => addApplication(data, 'Added via Quick Add');

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          element={
            <RequireAuth>
              <Layout
                quickAddOpen={quickAddOpen}
                setQuickAddOpen={setQuickAddOpen}
                onQuickAddSubmit={handleQuickAdd}
              />
            </RequireAuth>
          }
        >
          <Route
            path="/"
            element={
              <Dashboard
                applications={applications}
                onQuickAdd={() => setQuickAddOpen(true)}
              />
            }
          />
          <Route
            path="/applications"
            element={
              <Applications
                applications={applications}
                onAdd={(data) => addApplication(data, 'Added to CareerTrack')}
                onUpdate={editApplication}
                onDelete={removeApplication}
              />
            }
          />
          <Route
            path="/applications/:id"
            element={
              <ApplicationDetails
                applications={applications}
                onUpdate={editApplication}
                onDelete={removeApplication}
              />
            }
          />
          <Route path="/ai-tools" element={<AITools />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
