const Notes = require("../models/Notes");
const ActivityLog = require("../models/ActivityLog");


// ─────────────────────────────────────────
// Upload Note (Student OR Teacher)
// ─────────────────────────────────────────
const uploadNote = async (req, res) => {

  try {

    const {
      title,
      description,
      subject,
      branch,
      year,
      semester,
      tags
    } = req.body;

    // Validation
    if (!title || !subject || !branch || !year || !semester) {
      return res.status(400).json({
        success: false,
        message: "Title, Branch, Year, Semester and Subject are required"
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "PDF file is required"
      });
    }

    // IMPORTANT FIX
    const fileUrl = `uploads/${req.file.filename}`;

    const note = await Notes.create({

      title,
      description,

      subject,
      branch,
      year: Number(year),
      semester: Number(semester),

      fileUrl: fileUrl,
      filePublicId: req.file.filename,

      uploadedBy: req.user._id,
      uploaderRole: req.user.role,
      collegeDomain: req.user.collegeDomain,

      tags: tags ? tags.split(",").map(t => t.trim()) : []

    });


    await ActivityLog.create({
      userId: req.user._id,
      actionType: "NOTE_UPLOAD",
      details: {
        noteId: note._id,
        title
      },
      ipAddress: req.ip
    });


    res.status(201).json({
      success: true,
      message: "Note uploaded successfully",
      note
    });

  } catch (error) {

    console.error("Upload note error:", error);

    res.status(500).json({
      success: false,
      message: "Server error uploading note"
    });

  }

};


// ─────────────────────────────────────────
// Get Notes
// ─────────────────────────────────────────
const getNotes = async (req, res) => {

  try {

    const {
      branch,
      year,
      semester,
      subject,
      search,
      page = 1,
      limit = 20
    } = req.query;

    const filter = {
      collegeDomain: req.user.collegeDomain
    };

    if (branch) filter.branch = branch;
    if (year) filter.year = Number(year);
    if (semester) filter.semester = Number(semester);

    if (subject) {
      filter.subject = new RegExp(subject, "i");
    }

    if (search) {
      filter.title = new RegExp(search, "i");
    }

    const notes = await Notes.find(filter)
      .populate("uploadedBy", "name role")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Notes.countDocuments(filter);

    res.json({
      success: true,
      total,
      page: Number(page),
      notes
    });

  } catch (error) {

    console.error("Get notes error:", error);

    res.status(500).json({
      success: false,
      message: "Server error fetching notes"
    });

  }

};


// ─────────────────────────────────────────
// Get Single Note
// ─────────────────────────────────────────
const getNoteById = async (req, res) => {

  try {

    const note = await Notes.findById(req.params.id)
      .populate("uploadedBy", "name role");

    if (!note || note.collegeDomain !== req.user.collegeDomain) {
      return res.status(404).json({
        success: false,
        message: "Note not found"
      });
    }

    res.json({
      success: true,
      note
    });

  } catch (error) {

    console.error("Get note error:", error);

    res.status(500).json({
      success: false,
      message: "Server error"
    });

  }

};


// ─────────────────────────────────────────
// Delete Note
// ─────────────────────────────────────────
const deleteNote = async (req, res) => {

  try {

    const note = await Notes.findById(req.params.id);

    if (!note || note.collegeDomain !== req.user.collegeDomain) {
      return res.status(404).json({
        success: false,
        message: "Note not found"
      });
    }

    const isOwner =
      note.uploadedBy.toString() === req.user._id.toString();

    const isPrivileged =
      ["teacher", "admin"].includes(req.user.role);

    if (!isOwner && !isPrivileged) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this note"
      });
    }

    await note.deleteOne();

    await ActivityLog.create({
      userId: req.user._id,
      actionType: "NOTE_DELETE",
      details: { noteId: note._id },
      ipAddress: req.ip
    });

    res.json({
      success: true,
      message: "Note deleted successfully"
    });

  } catch (error) {

    console.error("Delete note error:", error);

    res.status(500).json({
      success: false,
      message: "Server error deleting note"
    });

  }

};


module.exports = {
  uploadNote,
  getNotes,
  getNoteById,
  deleteNote
};