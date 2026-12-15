import nodemailer from "nodemailer";

const sendEmail = async (to, subject, message) => {
  const emailUser = process.env.EMAIL_USER?.trim();
  const emailPass = process.env.EMAIL_PASS?.replace(/\s/g, "");
  if (!emailUser || !emailPass) throw new Error("Email service is not configured. Set EMAIL_USER and EMAIL_PASS.");

  const transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || "gmail",
    auth: { user: emailUser, pass: emailPass },
  });

  return transporter.sendMail({
    from: process.env.EMAIL_FROM || emailUser,
    to,
    subject,
    html: message,
  });
};

export default sendEmail;
