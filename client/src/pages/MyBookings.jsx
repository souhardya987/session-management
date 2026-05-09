import React, { useState } from 'react';
import axios from 'axios';
import { Search, Calendar, Clock, User, CheckCircle, Clock3, Trash2 } from 'lucide-react';
import { useSocket } from '../context/SocketContext';

const MyBookings = () => {
  const [email, setEmail] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);
  const socket = useSocket();

  // Listen to real-time status updates (optional enhancement)
  React.useEffect(() => {
    if (socket) {
      socket.on('bookingStatusUpdated', (data) => {
        setBookings(prev => prev.map(b => b._id === data.bookingId ? { ...b, status: data.status } : b));
      });
    }
    return () => {
      if (socket) socket.off('bookingStatusUpdated');
    };
  }, [socket]);

  const fetchBookings = async (e) => {
    e.preventDefault();
    if (!email) return;
    
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/bookings?email=${encodeURIComponent(email)}`);
      setBookings(res.data);
      setError(null);
      setSearched(true);
    } catch (err) {
      setError('Failed to fetch bookings.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Confirmed': return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" /> Confirmed</span>;
      case 'Pending': return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"><Clock3 className="w-3 h-3 mr-1" /> Pending</span>;
      case 'Completed': return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">Completed</span>;
      case 'Cancelled': return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Cancelled</span>;
      default: return <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">{status}</span>;
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this booking?')) return;
    
    try {
      await axios.delete(`http://localhost:5000/api/bookings/${id}`);
      setBookings(prev => prev.filter(b => b._id !== id));
    } catch (err) {
      alert('Failed to delete booking.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto animate-in fade-in duration-500">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-4">My Bookings</h1>
        <p className="text-gray-500">Enter your email address to view all your scheduled sessions.</p>
      </div>
      
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8 max-w-xl mx-auto">
        <form onSubmit={fetchBookings} className="flex space-x-3">
          <div className="relative flex-1">
            <input 
              type="email" 
              placeholder="Enter your email address" 
              className="pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full shadow-sm transition"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Search className="absolute left-3 top-3.5 text-gray-400 w-5 h-5" />
          </div>
          <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 transition font-medium shadow-md disabled:opacity-50">
            {loading ? 'Searching...' : 'Find Bookings'}
          </button>
        </form>
      </div>

      {error && <div className="bg-red-50 text-red-600 p-4 rounded-xl text-center mb-8 border border-red-100 max-w-xl mx-auto">{error}</div>}
      
      {searched && !loading && !error && (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl shadow-sm border border-gray-100 text-center">
              <p className="text-gray-500 text-lg">No bookings found for {email}.</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {bookings.map(booking => (
                <div key={booking._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold mr-3">
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">{booking.expertId?.name || 'Unknown Expert'}</h3>
                        <p className="text-xs text-indigo-600 font-medium">{booking.expertId?.category}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getStatusBadge(booking.status)}
                      <button 
                        onClick={() => handleDelete(booking._id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="Delete booking"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm text-gray-700">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-3 text-gray-400" />
                      {booking.date}
                    </div>
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-3 text-gray-400" />
                      {booking.timeSlot}
                    </div>
                  </div>
                  
                  {booking.notes && (
                    <div className="mt-4 text-sm text-gray-600 border-t border-gray-100 pt-4">
                      <span className="font-semibold text-gray-700 block mb-1">Notes:</span>
                      {booking.notes}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MyBookings;
