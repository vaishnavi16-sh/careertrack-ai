const mongoose = require('mongoose');

const timelineEntrySchema = new mongoose.Schema(
  {
    date: { type: String },
    event: { type: String },
    description: { type: String }
  },
  { _id: false }
);

const jobSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  company: {
    type: String,
    required: true
  },
  jobRole: {
    type: String,
    required: true
  },
  applicationDate: {
    type: String
  },
  status: {
    type: String,
    default: 'Applied'
  },
  jobType: {
    type: String
  },
  location: {
    type: String
  },
  salaryRange: {
    type: String
  },
  description: {
    type: String
  },
  notes: {
    type: String
  },
  timeline: [timelineEntrySchema]
}, { timestamps: true });

module.exports = mongoose.model('Job', jobSchema);
