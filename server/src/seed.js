// Sample data put into a brand new database (so the app is not empty on first run).
// Delete data/db.json and restart the server to get this data back.

export const MEMBERS = [
  { name: 'Rahul Sharma', phone: '9876543210', plan: 'Yearly', status: 'Active', joined: '07 Dec 2026' },
  { name: 'Priya Singh', phone: '9812345678', plan: 'Monthly', status: 'Active', joined: '02 Dec 2026' },
  { name: 'Amit Verma', phone: '9988776655', plan: 'Quarterly', status: 'Active', joined: '24 Nov 2026' },
  { name: 'Sneha Gupta', phone: '9123456780', plan: 'Monthly', status: 'Pending', joined: '20 Nov 2026' },
  { name: 'Vikram Yadav', phone: '9090909090', plan: 'Yearly', status: 'Active', joined: '11 Oct 2026' },
  { name: 'Anjali Mishra', phone: '9345678901', plan: 'Quarterly', status: 'Expired', joined: '03 Aug 2026' },
  { name: 'Rohit Kumar', phone: '9456123780', plan: 'Monthly', status: 'Expired', joined: '15 Jul 2026' },
  { name: 'Pooja Patel', phone: '9567890123', plan: 'Quarterly', status: 'Active', joined: '28 Jun 2026' },
]

export const TRAINERS = [
  { name: 'Arjun Mehta', speciality: 'Strength & Conditioning', experience: 8, members: 42 },
  { name: 'Kavita Rao', speciality: 'Yoga & Flexibility', experience: 6, members: 35 },
  { name: 'Sandeep Chauhan', speciality: 'Weight Loss', experience: 5, members: 38 },
  { name: 'Neha Joshi', speciality: 'Zumba & Cardio', experience: 4, members: 30 },
  { name: 'Imran Khan', speciality: 'CrossFit', experience: 7, members: 28 },
  { name: 'Ritu Saxena', speciality: 'Pilates', experience: 3, members: 22 },
]

export const CLASSES = [
  { name: 'Morning Yoga', trainer: 'Kavita Rao', time: '06:00 AM', booked: 18, seats: 25, attendance: 92 },
  { name: 'Strength Training', trainer: 'Arjun Mehta', time: '07:30 AM', booked: 14, seats: 15, attendance: 88 },
  { name: 'Zumba', trainer: 'Neha Joshi', time: '05:30 PM', booked: 27, seats: 30, attendance: 85 },
  { name: 'CrossFit', trainer: 'Imran Khan', time: '06:30 PM', booked: 12, seats: 20, attendance: 74 },
  { name: 'Weight Loss Boot Camp', trainer: 'Sandeep Chauhan', time: '07:30 PM', booked: 16, seats: 20, attendance: 80 },
  { name: 'Pilates', trainer: 'Ritu Saxena', time: '08:30 AM', booked: 9, seats: 12, attendance: 78 },
]

export const PAYMENTS = [
  { member: 'Rahul Sharma', amount: 12000, date: '07 Dec 2026', method: 'UPI', status: 'Paid' },
  { member: 'Priya Singh', amount: 2000, date: '02 Dec 2026', method: 'Card', status: 'Paid' },
  { member: 'Amit Verma', amount: 5500, date: '24 Nov 2026', method: 'UPI', status: 'Paid' },
  { member: 'Sneha Gupta', amount: 2000, date: '20 Nov 2026', method: 'Cash', status: 'Pending' },
  { member: 'Vikram Yadav', amount: 12000, date: '11 Oct 2026', method: 'Card', status: 'Paid' },
  { member: 'Anjali Mishra', amount: 5500, date: '03 Aug 2026', method: 'UPI', status: 'Failed' },
  { member: 'Pooja Patel', amount: 5500, date: '28 Jun 2026', method: 'Cash', status: 'Paid' },
]

// Revenue per month in rupees (used by the Reports page)
export const MONTHLY_REVENUE = [
  { month: 'Jul', amount: 62000 },
  { month: 'Aug', amount: 71000 },
  { month: 'Sep', amount: 68000 },
  { month: 'Oct', amount: 90000 },
  { month: 'Nov', amount: 105000 },
  { month: 'Dec', amount: 124500 },
]
