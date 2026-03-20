const cron = require('node-cron');
const { getConn } = require('../config/db');
const { sendMail } = require('../config/mailer');

const startReminderJob = () => {
    cron.schedule('0 8 * * *', async () => {
        console.log('📧 Running daily reminder job...');
        const conn = getConn();

        try {
            const [borrows] = await conn.query(`
                SELECT borrows.id, borrows.due_date,
                       users.email, users.firstname,
                       books.title,
                       DATEDIFF(borrows.due_date, CURDATE()) AS days_left
                FROM borrows
                JOIN users ON borrows.user_id = users.id
                JOIN books ON borrows.book_id = books.id
                WHERE borrows.status = 'active'
                AND DATEDIFF(borrows.due_date, CURDATE()) <= 3
            `);

            for (const b of borrows) {
                if (!b.email) continue;

                const isOverdue = b.days_left < 0;
                const subject = isOverdue
                    ? `⚠️ เกินกำหนดคืนหนังสือ "${b.title}" - ระบบห้องสมุด`
                    : `⏰ ใกล้ครบกำหนดคืนหนังสือ "${b.title}" - ระบบห้องสมุด`;

                const html = isOverdue ? `
                    <div style="font-family:sans-serif;max-width:480px;margin:auto">
                        <h2 style="color:#dc2626">⚠️ เกินกำหนดคืนแล้ว!</h2>
                        <p>สวัสดี <b>${b.firstname}</b>,</p>
                        <p>หนังสือ <b>"${b.title}"</b> เกินกำหนดคืนมาแล้ว <b style="color:#dc2626">${Math.abs(b.days_left)} วัน</b></p>
                        <p>กรุณาคืนหนังสือโดยด่วน ขอบคุณครับ</p>
                    </div>
                ` : `
                    <div style="font-family:sans-serif;max-width:480px;margin:auto">
                        <h2 style="color:#ec5b13">⏰ ใกล้ครบกำหนดคืน</h2>
                        <p>สวัสดี <b>${b.firstname}</b>,</p>
                        <p>หนังสือ <b>"${b.title}"</b> จะครบกำหนดคืนใน <b style="color:#ec5b13">${b.days_left} วัน</b></p>
                        <p>กรุณาคืนหนังสือให้ตรงเวลา ขอบคุณครับ</p>
                    </div>
                `;

                sendMail({ to: b.email, subject, html })
                    .catch(err => console.error(`📧 Reminder email error (${b.email}):`, err));
            }

            console.log(`✅ Sent reminders to ${borrows.length} borrowers`);
        } catch (err) {
            console.error('❌ Reminder job error:', err);
        }
    }, {
        timezone: 'Asia/Bangkok'
    });

    console.log('✅ Reminder job scheduled (daily 08:00 Bangkok)');
};

module.exports = { startReminderJob };