import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useSocket } from '../context/SocketContext';
import { format, addDays } from 'date-fns';
import { Star, ArrowLeft, Clock, Calendar as CalendarIcon } from 'lucide-react';

const ExpertDetail = () => {
  const { id } = useParams();
  const socket = useSocket();
  const [expert, setExpert] = useState(null);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const timeSlots = [
    "09:00 AM", "10:00 AM", "11:00 AM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"
  ];

  // Generate next 7 days for tabs
  const dates = Array.from({ length: 7 }).map((_, i) => {
    const d = addDays(new Date(), i);
    return format(d, 'yyyy-MM-dd');
  });

  const fetchExpert = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`http://localhost:5000/api/experts/${id}?date=${selectedDate}`);
      setExpert(res.data.expert);
      setBookedSlots(res.data.bookedSlots);
      setError(null);
    } catch (err) {
      setError('Failed to fetch expert details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpert();
  }, [id, selectedDate]);

  useEffect(() => {
    if (socket) {
      socket.on('slotBooked', (data) => {
        if (data.expertId === id && data.date === selectedDate) {
          setBookedSlots(prev => [...prev, { date: data.date, timeSlot: data.timeSlot }]);
        }
      });
    }
    return () => {
      if (socket) socket.off('slotBooked');
    };
  }, [socket, id, selectedDate]);

  const isSlotBooked = (slot) => {
    return bookedSlots.some(b => b.timeSlot === slot);
  };

  if (loading && !expert) {
    return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;
  }

  if (error) {
    return <div className="bg-red-50 text-red-600 p-4 rounded-lg text-center">{error}</div>;
  }

  if (!expert) return null;

  return (
    <div className="animate-in fade-in duration-500 max-w-4xl mx-auto">
      <Link to="/" className="inline-flex items-center text-gray-500 hover:text-indigo-600 mb-6 transition">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Experts
      </Link>
      
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
        <div className="h-32 bg-gradient-to-r from-indigo-500 to-purple-600"></div>
        <div className="px-8 pb-8">
          <div className="relative flex justify-between items-end -mt-12 mb-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold border-4 border-white shadow-md">
              {expert.name.charAt(0)}
            </div>
            <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full font-semibold text-sm">{expert.category}</span>
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{expert.name}</h1>
          <div className="flex items-center space-x-6 text-gray-600 mb-6 border-b border-gray-100 pb-6">
            <span className="flex items-center"><Star className="w-5 h-5 text-yellow-400 mr-1 fill-current" /> <span className="font-semibold text-gray-900">{expert.rating.toFixed(1)}</span></span>
            <span className="flex items-center"><CalendarIcon className="w-5 h-5 mr-2" /> {expert.experience} years experience</span>
          </div>
          
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Availability</h2>
            <div className="flex overflow-x-auto space-x-2 pb-2 mb-6 scrollbar-hide">
              {dates.map(date => (
                <button
                  key={date}
                  onClick={() => setSelectedDate(date)}
                  className={`flex flex-col items-center min-w-[80px] p-3 rounded-xl border transition ${selectedDate === date ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' : 'bg-white border-gray-200 text-gray-700 hover:border-indigo-300'}`}
                >
                  <span className="text-xs uppercase font-medium opacity-80">{format(new Date(date), 'EEE')}</span>
                  <span className="text-lg font-bold">{format(new Date(date), 'dd')}</span>
                  <span className="text-xs opacity-80">{format(new Date(date), 'MMM')}</span>
                </button>
              ))}
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {timeSlots.map(slot => {
                const booked = isSlotBooked(slot);
                return (
                  <Link
                    key={slot}
                    to={booked ? '#' : `/book/${expert._id}?date=${selectedDate}&timeSlot=${encodeURIComponent(slot)}`}
                    className={`flex items-center justify-center p-3 rounded-xl border text-sm font-medium transition ${booked ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed opacity-60' : 'bg-white border-gray-200 text-indigo-700 hover:border-indigo-600 hover:bg-indigo-50 shadow-sm'}`}
                    onClick={(e) => booked && e.preventDefault()}
                  >
                    <Clock className="w-4 h-4 mr-2" />
                    {slot}
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExpertDetail;
