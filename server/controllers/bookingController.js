const Booking = require('../models/Booking');
const Expert = require('../models/Expert');

// Validation helpers
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const isValidPhone = (phone) => /^[\d\s\-\+\(\)]{7,15}$/.test(phone);
const isValidDate = (dateStr) => {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return false;
  // Must not be in the past (compare date only, not time)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date >= today;
};

const validTimeSlots = [
  "09:00 AM", "10:00 AM", "11:00 AM",
  "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"
];

exports.createBooking = async (req, res) => {
  try {
    const { expertId, name, email, phone, date, timeSlot, notes } = req.body;

    // Validate required fields
    if (!expertId || !name || !email || !phone || !date || !timeSlot) {
      return res.status(400).json({ message: 'All fields are required: expertId, name, email, phone, date, timeSlot.' });
    }

    // Validate name length
    if (name.trim().length < 2) {
      return res.status(400).json({ message: 'Name must be at least 2 characters long.' });
    }

    // Validate email format
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }

    // Validate phone format
    if (!isValidPhone(phone)) {
      return res.status(400).json({ message: 'Please provide a valid phone number (7-15 digits).' });
    }

    // Validate date
    if (!isValidDate(date)) {
      return res.status(400).json({ message: 'Please select a valid future date.' });
    }

    // Validate time slot
    if (!validTimeSlots.includes(timeSlot)) {
      return res.status(400).json({ message: 'Invalid time slot selected.' });
    }

    // Check if expert exists
    const expert = await Expert.findById(expertId);
    if (!expert) {
      return res.status(404).json({ message: 'Expert not found.' });
    }

    // Check if the slot is already booked (prevent double booking — race condition safe with unique index below)
    const existingBooking = await Booking.findOne({ expertId, date, timeSlot, status: { $ne: 'Cancelled' } });
    if (existingBooking) {
      return res.status(409).json({ message: 'This slot is already booked. Please choose another.' });
    }

    const newBooking = new Booking({
      expertId, name: name.trim(), email: email.trim().toLowerCase(), phone: phone.trim(), date, timeSlot, notes: notes?.trim()
    });

    await newBooking.save();

    // Emit real-time event for slot update
    if (req.io) {
      req.io.emit('slotBooked', { expertId, date, timeSlot });
    }

    res.status(201).json({ message: 'Booking successful!', booking: newBooking });
  } catch (err) {
    // Handle MongoDB duplicate key error (compound unique index — ultimate race condition safety net)
    if (err.code === 11000) {
        return res.status(409).json({ message: 'This slot was just booked by someone else. Please choose another.' });
    }
    res.status(500).json({ message: 'Error creating booking', error: err.message });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Status is required.' });
    }

    if (!['Pending', 'Confirmed', 'Completed', 'Cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be one of: Pending, Confirmed, Completed, Cancelled.' });
    }

    const booking = await Booking.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    // Notify clients through socket
    if (req.io) {
      req.io.emit('bookingStatusUpdated', { bookingId: booking._id, status });
    }

    res.status(200).json({ message: 'Booking status updated', booking });
  } catch (err) {
    res.status(500).json({ message: 'Error updating booking status', error: err.message });
  }
};

exports.getBookings = async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(400).json({ message: 'Email query parameter is required.' });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }

    const bookings = await Booking.find({ email: { $regex: new RegExp('^' + email.trim() + '$', 'i') } })
      .populate('expertId', 'name category')
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching bookings', error: err.message });
  }
};

exports.deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    await Booking.findByIdAndDelete(req.params.id);

    // Notify clients through socket to free up the slot
    if (req.io) {
      req.io.emit('bookingDeleted', { expertId: booking.expertId, date: booking.date, timeSlot: booking.timeSlot, bookingId: booking._id });
    }

    res.status(200).json({ message: 'Booking deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting booking', error: err.message });
  }
};
