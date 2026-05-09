import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import ExpertListing from './pages/ExpertListing';
import ExpertDetail from './pages/ExpertDetail';
import BookingScreen from './pages/BookingScreen';
import MyBookings from './pages/MyBookings';
import { SocketProvider } from './context/SocketContext';

function App() {
  return (
    <SocketProvider>
      <Router>
        <div className="min-h-screen flex flex-col font-sans">
          <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-10 border-b border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between h-16 items-center">
                <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">ExpertBook</Link>
                <nav className="flex space-x-6">
                  <Link to="/" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">Experts</Link>
                  <Link to="/my-bookings" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">My Bookings</Link>
                </nav>
              </div>
            </div>
          </header>
          <main className="flex-1 bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <Routes>
                <Route path="/" element={<ExpertListing />} />
                <Route path="/experts/:id" element={<ExpertDetail />} />
                <Route path="/book/:id" element={<BookingScreen />} />
                <Route path="/my-bookings" element={<MyBookings />} />
              </Routes>
            </div>
          </main>
          <footer className="bg-white py-6 border-t border-gray-200 text-center text-gray-500 text-sm">
            <p>&copy; 2026 ExpertBook. Elevating connections.</p>
          </footer>
        </div>
      </Router>
    </SocketProvider>
  );
}

export default App;
