const Expert = require('../models/Expert');
const Booking = require('../models/Booking');

exports.getExperts = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', category = '' } = req.query;
    
    const query = {};
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }
    if (category) {
      query.category = category;
    }

    const experts = await Expert.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Expert.countDocuments(query);

    res.status(200).json({
      experts,
      totalPages: Math.ceil(count / limit),
      currentPage: Number(page)
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching experts', error: err.message });
  }
};

exports.getExpertById = async (req, res) => {
  try {
    const expert = await Expert.findById(req.params.id);
    if (!expert) return res.status(404).json({ message: 'Expert not found' });
    
    // Also fetch bookings for this expert to know which slots are booked
    // Only fetch upcoming bookings or specific dates
    const { date } = req.query; // If date provided, fetch for that date
    let bookingsQuery = { expertId: expert._id, status: { $ne: 'Cancelled' } };
    if (date) {
        bookingsQuery.date = date;
    }
    
    const bookings = await Booking.find(bookingsQuery);
    
    res.status(200).json({ expert, bookedSlots: bookings.map(b => ({ date: b.date, timeSlot: b.timeSlot })) });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching expert details', error: err.message });
  }
};
