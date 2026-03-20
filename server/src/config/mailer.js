const nodemailer = require('nodemailer');

console.log("เช็กอีเมล:", process.env.MAIL_USER);
console.log("เช็กรหัสผ่าน:", process.env.MAIL_PASS);

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.MAIL_USER,   
        pass: process.env.MAIL_PASS,   
    },
});

const sendMail = async ({ to, subject, html }) => {
    await transporter.sendMail({
        from: `"ระบบห้องสมุด 📚" <${process.env.MAIL_USER}>`,
        to,
        subject,
        html,
    });
};

module.exports = { sendMail };