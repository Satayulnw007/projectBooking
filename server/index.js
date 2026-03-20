require('dotenv').config();
const app = require('./src/app'); 
const { initMySQL } = require('./src/config/db'); 
const { startReminderJob } = require('./src/jobs/reminderJob'); 

const PORT = process.env.PORT || 8888;

const start = async () => {
    try {
        await initMySQL();
        
        startReminderJob(); 
        
        app.listen(PORT, () => {
            console.log(`🚀 Server is running on http://172.26.0.1:${PORT}`);
        });
    } catch (error) {
        console.error("❌ Failed to start the server:", error);
    }
};

start();