const nodemailer = require('nodemailer');

// ── Create reusable transporter ───────────────────────────────────────────────
const createTransporter = () => {
    return nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_PORT === '465', // true for 465, false for other ports
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });
};

// ── Build HTML email template ─────────────────────────────────────────────────
const buildWeeklyReportHtml = (data) => {
    const {
        collegeDomain,
        generatedAt,
        totalStudents,
        totalTeachers,
        totalNotes,
        totalHomework,
        attendancePercentage,
    } = data;

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; background: #f4f6f9; margin: 0; padding: 20px; }
    .container { max-width: 600px; margin: auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
    .header { background: linear-gradient(135deg, #1a73e8, #0d47a1); color: #fff; padding: 32px; text-align: center; }
    .header h1 { margin: 0; font-size: 28px; }
    .header p  { margin: 8px 0 0; opacity: 0.85; font-size: 14px; }
    .body { padding: 32px; }
    .stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 24px 0; }
    .stat-card { background: #f0f4ff; border-radius: 10px; padding: 20px; text-align: center; border-left: 4px solid #1a73e8; }
    .stat-card .value { font-size: 36px; font-weight: 700; color: #1a73e8; }
    .stat-card .label { font-size: 13px; color: #666; margin-top: 4px; }
    .highlight { background: #e8f5e9; border-left-color: #43a047; }
    .highlight .value { color: #43a047; }
    .footer { background: #f4f6f9; padding: 20px; text-align: center; font-size: 12px; color: #999; }
    h2 { color: #1a73e8; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📊 StudyHub Weekly Report</h1>
      <p>${collegeDomain} &bull; Generated: ${generatedAt}</p>
    </div>
    <div class="body">
      <h2>Platform Summary</h2>
      <p>Here is your automated weekly academic activity summary for <strong>${collegeDomain}</strong>.</p>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="value">${totalStudents}</div>
          <div class="label">👨‍🎓 Total Students</div>
        </div>
        <div class="stat-card">
          <div class="value">${totalTeachers}</div>
          <div class="label">👩‍🏫 Total Teachers</div>
        </div>
        <div class="stat-card">
          <div class="value">${totalNotes}</div>
          <div class="label">📄 Notes Uploaded</div>
        </div>
        <div class="stat-card">
          <div class="value">${totalHomework}</div>
          <div class="label">📝 Homework Assigned</div>
        </div>
        <div class="stat-card highlight" style="grid-column: span 2;">
          <div class="value">${attendancePercentage}%</div>
          <div class="label">✅ Overall Attendance Percentage</div>
        </div>
      </div>

      <p style="color:#888; font-size:13px;">
        This is an auto-generated report from StudyHub. Do not reply to this email.
      </p>
    </div>
    <div class="footer">
      StudyHub – One College. One Platform. Smarter Learning.<br/>
      &copy; ${new Date().getFullYear()} StudyHub
    </div>
  </div>
</body>
</html>
  `.trim();
};

// ── @desc   Send weekly report email ──────────────────────────────────────────
const sendWeeklyReport = async (to, data) => {
    const transporter = createTransporter();

    const mailOptions = {
        from: `"StudyHub Reports" <${process.env.SMTP_USER}>`,
        to,
        subject: `📊 StudyHub Weekly Academic Report – ${data.collegeDomain}`,
        html: buildWeeklyReportHtml(data),
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Weekly report sent: ${info.messageId}`);
    return info;
};

module.exports = { sendWeeklyReport };
