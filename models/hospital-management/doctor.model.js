// Hospital management — Doctor model
// worksIn is an ARRAY of ObjectId references: one doctor can work
// in many hospitals. Only the hospital IDs are stored here;
// populate('worksIn') replaces them with the hospital documents.
const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    salary: {
      type: String,
      required: true,
    },
    qualification: {
      type: String,
      required: true,
    },
    experienceInYears: {
      type: Number,
      default: 0,
      required: true,
    },
    worksIn: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Hospital',
      },
    ],
  },
  { timestamps: true }
);

const Doctor = mongoose.model('Doctor', doctorSchema);

module.exports = Doctor;
