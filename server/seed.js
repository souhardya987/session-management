const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Expert = require('./models/Expert');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/session-booking')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

const experts = [
  { name: 'Ravi', category: 'Health', experience: 10, rating: 4.8, avatar: 'https://i.pravatar.cc/150?u=alice' },
  { name: 'Rahul', category: 'Finance', experience: 5, rating: 4.5, avatar: 'https://i.pravatar.cc/150?u=john' },
  { name: 'Priyanka', category: 'Technology', experience: 8, rating: 4.9, avatar: 'https://i.pravatar.cc/150?u=jane' },
  { name: 'Manish', category: 'Fitness', experience: 12, rating: 4.7, avatar: 'https://i.pravatar.cc/150?u=mark' },
  { name: 'Souhardya', category: 'Technology', experience: 15, rating: 5.0, avatar: 'https://i.pravatar.cc/150?u=sarah' },
  { name: 'Sudip', category: 'Health', experience: 7, rating: 4.6, avatar: 'https://i.pravatar.cc/150?u=emily' },
];

const seedDB = async () => {
  await Expert.deleteMany({});
  await Expert.insertMany(experts);
  console.log('Database seeded!');
  mongoose.connection.close();
};

seedDB();
