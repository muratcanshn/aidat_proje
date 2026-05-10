import { useApp } from '@/context/AppContext';
import Sidebar from './Sidebar';
import Header from './Header';
import ToastContainer from './ToastContainer';
import { Navigate } from 'react-router';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useApp();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-[#F7F9F6]">
      <Sidebar />
      <Header />
      <main className="lg:ml-[260px] mt-16 min-h-[calc(100vh-64px)]">
        <div className="p-6 lg:p-8">
          {children}
        </div>
      </main>
      <ToastContainer />
    </div>
  );
}
