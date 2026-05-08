const mongoose = require('mongoose');

const openingHourSchema = new mongoose.Schema(
  {
    day:    { type: String, required: true }, // "Monday"
    open:   { type: String, default: '09:00' },
    close:  { type: String, default: '22:00' },
    closed: { type: Boolean, default: false },
  },
  { _id: false }
);

const settingsSchema = new mongoose.Schema(
  {
    restaurantName: { type: String, default: 'My Restaurant' },
    tagline:        { type: String, default: '' },
    phone:          { type: String, default: '' },
    location:       { type: String, default: '' },
    heroImage:      { type: String, default: '' },
    openingHours: {
      type: [openingHourSchema],
      default: [
        { day: 'Monday',    open: '09:00', close: '22:00', closed: false },
        { day: 'Tuesday',   open: '09:00', close: '22:00', closed: false },
        { day: 'Wednesday', open: '09:00', close: '22:00', closed: false },
        { day: 'Thursday',  open: '09:00', close: '22:00', closed: false },
        { day: 'Friday',    open: '09:00', close: '23:00', closed: false },
        { day: 'Saturday',  open: '10:00', close: '23:00', closed: false },
        { day: 'Sunday',    open: '10:00', close: '21:00', closed: false },
      ],
    },
    socialLinks: {
      instagram: { type: String, default: '' },
      facebook:  { type: String, default: '' },
      tiktok:    { type: String, default: '' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);
