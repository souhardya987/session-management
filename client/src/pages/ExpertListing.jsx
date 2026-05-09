import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Search, Star, Filter } from 'lucide-react';

const ExpertListing = () => {
  const [experts, setExperts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  
  const categories = ['All', 'Health', 'Finance', 'Technology', 'Fitness'];

  const fetchExperts = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`http://localhost:5000/api/experts`, {
        params: { page, limit: 6, search, category: category === 'All' ? '' : category }
      });
      setExperts(res.data.experts);
      setTotalPages(res.data.totalPages);
      setError(null);
    } catch (err) {
      setError('Failed to fetch experts. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperts();
  }, [page, category]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchExperts();
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between mb-8 space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Find an Expert</h1>
          <p className="text-gray-500 mt-1">Book a session with top industry professionals.</p>
        </div>
        
        <form onSubmit={handleSearch} className="flex space-x-2">
          <div className="relative w-full md:w-64">
            <input 
              type="text" 
              placeholder="Search by name..." 
              className="pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full shadow-sm transition"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
          </div>
          <button type="submit" className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 hover:shadow-lg transition-all font-medium">Search</button>
        </form>
      </div>

      <div className="flex space-x-3 mb-8 overflow-x-auto pb-2 scrollbar-hide">
        <Filter className="text-gray-400 w-5 h-5 mt-2 mr-1 flex-shrink-0" />
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => { setCategory(cat); setPage(1); }}
            className={`px-5 py-2 rounded-full whitespace-nowrap font-medium transition-all ${category === cat || (cat === 'All' && !category) ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-600 p-6 rounded-xl text-center shadow-sm border border-red-100">{error}</div>
      ) : experts.length === 0 ? (
        <div className="text-center bg-white p-12 rounded-xl border border-gray-100 shadow-sm">
          <p className="text-gray-500 text-lg">No experts found matching your criteria.</p>
          <button onClick={() => { setSearch(''); setCategory('All'); setPage(1); }} className="mt-4 text-indigo-600 font-medium hover:underline">Clear filters</button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {experts.map(expert => (
              <div key={expert._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                <div className="flex items-center space-x-4 mb-5">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold shadow-md">
                    {expert.name.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">{expert.name}</h2>
                    <span className="inline-block bg-indigo-50 text-indigo-700 text-xs px-2 py-1 rounded-md font-medium mt-1">{expert.category}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center mb-6 text-gray-600 text-sm bg-gray-50 p-3 rounded-xl">
                  <div className="flex flex-col">
                    <span className="text-gray-400 text-xs mb-1">Rating</span>
                    <span className="flex items-center font-semibold text-gray-900"><Star className="w-4 h-4 text-yellow-400 mr-1 fill-current" /> {expert.rating.toFixed(1)}</span>
                  </div>
                  <div className="w-px h-8 bg-gray-200"></div>
                  <div className="flex flex-col items-end">
                    <span className="text-gray-400 text-xs mb-1">Experience</span>
                    <span className="font-semibold text-gray-900">{expert.experience} years</span>
                  </div>
                </div>
                <Link to={`/experts/${expert._id}`} className="block w-full text-center bg-indigo-50 text-indigo-700 font-medium py-2.5 rounded-xl hover:bg-indigo-600 hover:text-white transition-all duration-300">
                  View Profile
                </Link>
              </div>
            ))}
          </div>
          
          {totalPages > 1 && (
            <div className="flex justify-center mt-12 space-x-3">
              <button 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-5 py-2.5 border border-gray-200 bg-white rounded-xl disabled:opacity-50 hover:bg-gray-50 transition-colors font-medium shadow-sm"
              >
                Previous
              </button>
              <div className="flex items-center px-4 font-medium text-gray-600 bg-white rounded-xl border border-gray-200 shadow-sm">
                Page {page} of {totalPages}
              </div>
              <button 
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-5 py-2.5 border border-gray-200 bg-white rounded-xl disabled:opacity-50 hover:bg-gray-50 transition-colors font-medium shadow-sm"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ExpertListing;
