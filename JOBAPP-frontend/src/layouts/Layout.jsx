import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Modal from '../components/Modal';
import ApplicationForm from '../components/ApplicationForm';

export default function Layout({
  quickAddOpen,
  setQuickAddOpen,
  onQuickAddSubmit,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const isDetailsPage =
    location.pathname.startsWith('/applications/') &&
    location.pathname !== '/applications';

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          onOpenSidebar={() => setSidebarOpen(true)}
          onQuickAdd={
            isDetailsPage ? undefined : () => setQuickAddOpen(true)
          }
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>

        <footer className="border-t border-gray-200 bg-white py-4 px-6 text-center">
          <p className="text-xs text-gray-400">
            CareerTrack AI · Built with ❤ for modern job seekers
          </p>
        </footer>
      </div>

      <Modal
        isOpen={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        title="Quick Add Application"
        size="lg"
      >
        <ApplicationForm
          onSubmit={onQuickAddSubmit}
          onCancel={() => setQuickAddOpen(false)}
        />
      </Modal>
    </div>
  );
}
