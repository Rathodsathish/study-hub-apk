const mongoose = require('mongoose');

const notesSchema = new mongoose.Schema(
{
  title: {
    type: String,
    required: true,
  },

  description: {
    type: String,
    default: "",
  },
  branch: {
    type: String,
    required: true,
    enum: ["CSE","CSD","ECE","EEE","MECH","CIVIL","IT"]
  },
  year: {
    type: Number,
    required: true,
    enum: [1,2,3,4]
  },

  semester: {
    type: Number,
    required: true,
    enum: [1,2,3,4,5,6,7,8]
  },

  subject: {
    type: String,
    required: true
  },

  fileUrl: {
    type: String,
    required: true
  },

  filePublicId: {
    type: String
  },

  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  uploaderRole: {
    type: String,
    enum: ["student","teacher"]
  },

  collegeDomain: {
    type: String,
    required: true
  }

},
{ timestamps:true }
);

module.exports = mongoose.model("Notes", notesSchema);