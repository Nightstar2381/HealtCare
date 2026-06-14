require('dotenv').config();

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

    require('dotenv').config({
    path: path.join(__dirname, '.env')
});

const app = express();

app.use(cors());
app.use(express.json());

// ==========================================
// Paths
// ==========================================

console.log('ENV FILE =', path.join(__dirname, '.env'));
console.log('KEY =', process.env.GEMINI_API_KEY);

const DATA_DIR = path.join(__dirname, '..', 'data');

const APPT_FILE = path.join(DATA_DIR, 'appointments.json');
const DOCTORS_FILE = path.join(DATA_DIR, 'doctors.json');

// ==========================================
// Create data folder/files if not exists
// ==========================================

if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

if (!fs.existsSync(DOCTORS_FILE)) {
    fs.writeFileSync(
        DOCTORS_FILE,
        JSON.stringify([], null, 2)
    );
}

if (!fs.existsSync(APPT_FILE)) {
    fs.writeFileSync(
        APPT_FILE,
        JSON.stringify([], null, 2)
    );
}

// ==========================================
// API: Chat Gemini
// ==========================================

app.post('/api/chat', async (req, res) => {
    try {
        const { history = [] } = req.body;

        const systemPrompt = `
คุณคือ "พยาบาล AI" ของ HealthCare+

หน้าที่:
- ตอบคำถามด้านสุขภาพเบื้องต้น
- แนะนำแพทย์จากข้อมูลที่มี
- ช่วยจองคิวพบแพทย์
- ตอบอย่างสุภาพและเป็นภาษาไทย
`;

        const contents = [
            {
                role: "user",
                parts: [{ text: systemPrompt }]
            },
            {
                role: "model",
                parts: [{ text: "รับทราบ" }]
            },
            ...history
        ];

        const response = await fetch(
            'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-goog-api-key': process.env.GEMINI_API_KEY
                },
                body: JSON.stringify({
                    contents
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error(data);

            return res.status(response.status).json({
                error:
                    data?.error?.message ||
                    'Gemini API Error'
            });
        }

        const reply =
            data?.candidates?.[0]?.content?.parts?.[0]?.text ||
            'ไม่สามารถสร้างคำตอบได้';

        return res.json({
            success: true,
            reply
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: error.message || 'Server Error'
        });
    }
});

// ==========================================
// API: Doctors
// ==========================================

app.get('/api/doctors', (req, res) => {

    try {

        const data = fs.readFileSync(
            DOCTORS_FILE,
            'utf8'
        );

        const doctors = JSON.parse(data);

        console.log(
            'Doctors loaded:',
            doctors.length
        );

        res.json(doctors);

    } catch (err) {

        console.error(err);

        res.status(500).json({
            error: err.message
        });
    }

});

// ==========================================
// API: Appointments
// ==========================================

app.get('/api/appointments', (req, res) => {

    try {

        const data = fs.readFileSync(
            APPT_FILE,
            'utf8'
        );

        const appointments =
            JSON.parse(data);

        console.log(
            'Appointments loaded:',
            appointments.length
        );

        res.json(appointments);

    } catch (err) {

        console.error(err);

        res.status(500).json({
            error: err.message
        });
    }

});

// ==========================================
// API: Create Appointment
// ==========================================

app.post('/api/appointments', (req, res) => {
    try {
        const newAppointment = req.body;

        const rawData = fs.readFileSync(
            APPT_FILE,
            'utf8'
        );

        const appointments = JSON.parse(rawData);

        appointments.push({
            id: Date.now(),
            ...newAppointment
        });

        fs.writeFileSync(
            APPT_FILE,
            JSON.stringify(
                appointments,
                null,
                2
            )
        );

        return res.json({
            success: true,
            message: 'จองคิวสำเร็จ'
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: 'บันทึกข้อมูลไม่สำเร็จ'
        });
    }
});

    console.log("KEY =", process.env.GEMINI_API_KEY);
    console.log("DOCTORS_FILE =", DOCTORS_FILE);
console.log("APPT_FILE =", APPT_FILE);

// ==========================================
// Start Server
// ==========================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log('==========================');
    console.log(`🚀 Server Running`);
    console.log(`📍 http://localhost:${PORT}`);
    console.log(`📁 DATA_DIR = ${DATA_DIR}`);
    console.log(`👨‍⚕️ Doctors = ${DOCTORS_FILE}`);
    console.log(`📅 Appointments = ${APPT_FILE}`);
    console.log('==========================');

});