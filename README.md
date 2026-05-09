# Expert Session Booking System

A full-stack, real-time web application that allows users to find industry experts, view their availability, and seamlessly book sessions. Built with React, Node.js, Express, MongoDB, and Socket.io.

## 🌟 Features

- **Expert Discovery:** Browse through a list of experts with pagination, search by name, and filter by category.
- **Real-Time Booking:** View expert availability. Time slots update instantly across all clients using Socket.io to prevent double-booking.
- **Robust Validation:** Comprehensive frontend and backend validation for names, emails, phone numbers, and dates to ensure data integrity.
- **Booking Management:** Users can search for their bookings using their email address, view the status (Pending, Confirmed, Completed, Cancelled), and delete bookings if no longer needed.
- **Race-Condition Safe:** Strict backend protections including MongoDB compound unique indexes to guarantee a time slot cannot be double-booked, even under heavy concurrent traffic.
- **Modern UI:** Built with Tailwind CSS v4 and Lucide React icons for a clean, responsive, and accessible user experience.

## 🛠️ Tech Stack

### Frontend
- **React 19** (Vite)
- **Tailwind CSS v4** (Styling)
- **React Router v7** (Navigation)
- **Axios** (Data Fetching)
- **Socket.io-client** (Real-time events)
- **Date-fns** (Date formatting)

### Backend
- **Node.js & Express**
- **MongoDB & Mongoose** (Database & ODM)
- **Socket.io** (WebSockets)
- **Cors & Dotenv**

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB (Local instance or MongoDB Atlas)

### Installation

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd session-booking-system
   ```

2. **Setup the Backend:**
   ```bash
   cd server
   npm install
   ```
   
   Create a `.env` file in the `server` directory and add the following:
   ```env
   MONGODB_URI=your_mongodb_connection_string
   PORT=5000
   ```

   Seed the database with initial experts:
   ```bash
   node seed.js
   ```

   Start the server:
   ```bash
   node server.js
   ```

3. **Setup the Frontend:**
   Open a new terminal and navigate to the client folder:
   ```bash
   cd client
   npm install
   ```

   Start the Vite development server:
   ```bash
   npm run dev
   ```

4. **Open the App:**
   Navigate to `http://localhost:5173` in your browser.

## 📡 API Endpoints

### Experts
- `GET /api/experts` - Get all experts (supports `page`, `limit`, `search`, `category` query params)
- `GET /api/experts/:id` - Get a specific expert and their booked slots

### Bookings
- `GET /api/bookings?email=...` - Fetch bookings for a specific user
- `POST /api/bookings` - Create a new booking
- `PATCH /api/bookings/:id/status` - Update the status of a booking
- `DELETE /api/bookings/:id` - Delete a booking and free up the slot

## 🔒 Concurrency & Double Booking Prevention

This system uses a three-tier approach to prevent double booking:
1. **Frontend:** Slots turn gray and unclickable in real-time if someone else books them.
2. **Backend Logic:** The controller checks if `Booking.findOne()` exists before saving.
3. **Database Level:** A MongoDB unique compound index on `{ expertId, date, timeSlot }` guarantees a 100% collision-proof architecture.

## 📜 License

This project is open-source and available under the [MIT License](LICENSE).
