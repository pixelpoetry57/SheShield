const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

const sendSOS = async ({ to, name, senderName, lat, lng }) => {
  const mapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;
  return transporter.sendMail({
    from: `"SheShield" <${process.env.EMAIL_USER}>`,
    to,
    subject: `SOS ALERT — ${senderName} needs help!`,
    html: `<div style="font-family:sans-serif;max-width:480px;margin:auto;background:#1a0a1e;color:#f5d7e8;padding:28px;border-radius:16px;border:1px solid #c1497a;">
      <h2 style="color:#e8597a;">SOS Alert from ${senderName}</h2>
      <p>Hi ${name}, <strong>${senderName}</strong> triggered an SOS and needs help immediately.</p>
      <a href="${mapsUrl}" style="display:inline-block;margin:16px 0;padding:12px 24px;background:#e8597a;color:white;border-radius:10px;text-decoration:none;font-weight:700;">View Live Location</a>
      <p style="font-size:11px;color:#7a4a5e;">If this was accidental, they will cancel from their app.</p>
    </div>`
  });
};

const sendLocationShare = async ({ to, name, senderName, lat, lng }) => {
  const mapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;
  return transporter.sendMail({
    from: `"SheShield" <${process.env.EMAIL_USER}>`,
    to,
    subject: `${senderName} shared their live location with you`,
    html: `<div style="font-family:sans-serif;max-width:480px;margin:auto;background:#1a0a1e;color:#f5d7e8;padding:28px;border-radius:16px;border:1px solid #c1497a;">
      <h2 style="color:#c1497a;">Live Location Shared</h2>
      <p>Hi ${name}, <strong>${senderName}</strong> just opened SheShield and shared their location for safety.</p>
      <a href="${mapsUrl}" style="display:inline-block;margin:16px 0;padding:12px 24px;background:#c1497a;color:white;border-radius:10px;text-decoration:none;font-weight:700;">View on Google Maps</a>
      <p style="font-size:11px;color:#7a4a5e;">Location updates every 2 minutes while app is open.</p>
    </div>`
  });
};

module.exports = { sendSOS, sendLocationShare };
