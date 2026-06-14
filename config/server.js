require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const DATA_DIR = path.join(__dirname, 'data');
const APPT_FILE = path.join(DATA_DIR, 'appointments.json');
const DOCTORS_FILE = path.join(DATA_DIR, 'doctors.json');

// ตรวจสอบว่ามีโฟลเดอร์ data หรือยัง
if (!fs.existsSync(DATA_DIR)){
    fs.mkdirSync(DATA_DIR);
}

// ==========================================
// API: Chat กับ Gemini
// ==========================================
app.post('/api/chat', async (req, res) => {
    try {
        const { history } = req.body;
        const todayStr = new Date().toISOString().split('T')[0];

        const systemPrompt = `คุณคือ 'พยาบาล AI' ประจำคลินิก HealthCare+... (สุภาพและเป็นมิตร
หน้าที่ของคุณ:
1. ตอบคำถามเรื่องสุขภาพเบื้องต้นอย่างสุภาพและเป็นธรรมชาติ
2. หากผู้ป่วยแค่ถามลอยๆ ยังไม่ต้องการนัด ให้คุณตอบตามปกติ ไม่ต้องบังคับให้จอง
3. แต่ถ้าผู้ป่วยบอก 'อาการ' ชัดเจน และดูเหมือนต้องการนัดพบแพทย์ (เช่น ถามว่าหมอว่างวันไหน มีคิวไหม) ให้คุณตอบกลับสั้นๆ พร้อมแนบ JSON ด้านล่างนี้ต่อท้ายข้อความ เพื่อให้ระบบหน้าบ้านสร้างการ์ดเลือกคิวให้ผู้ใช้

เงื่อนไข:
- วันที่ปัจจุบันคือ: ${todayStr}
- โครงสร้าง JSON ที่ต้องส่ง (ถ้าจะแนะนำคิว):
\`\`\`json_schedule
{
  "summary": "สรุปอาการ",
  "department": "ชื่อแผนกภาษาอังกฤษ 1 คำ",
  "target_date": "YYYY-MM-DD (ถ้าเขาเจาะจงวัน ถ้าไม่เจาะจงปล่อยว่าง)"
})`;

        const contents = [
            { role: "user", parts: [{ text: systemPrompt }] },
            { role: "model", parts: [{ text: "รับทราบ" }] },
            ...history
        ];

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                // 1. นำ API Key จริงของคุณกลับมาใส่แทนที่ของเดิม
                'X-goog-api-key': process.env.GEMINI_API_KEY || "" 
            },
            body: JSON.stringify({ contents })
        });

        const data = await response.json();
        
        // 2. ดักจับ Error จาก Google ก่อนดึงข้อความ เพื่อไม่ให้เซิร์ฟเวอร์พัง (Error 500)
        if (!response.ok) {
            console.error("Gemini API Error Detail:", data);
            return res.status(500).json({ error: "Gemini API Rejected Request" });
        }

        res.json({ reply: data.candidates[0].content.parts[0].text });
    } catch (error) {
        console.error("Server Crash:", error);
        res.status(500).json({ error: "Server Error" });
    }
});

// ==========================================
// API: อ่านข้อมูล Doctors
// ==========================================
app.get('/api/doctors', (req, res) => {
    const data = fs.readFileSync(DOCTORS_FILE, 'utf8');
    res.json(JSON.parse(data));
});

// ==========================================
// API: อ่านข้อมูล Appointments
// ==========================================
app.get('/api/appointments', (req, res) => {
    const data = fs.readFileSync(APPT_FILE, 'utf8');
    res.json(JSON.parse(data));
});

// ==========================================
// API: บันทึกข้อมูลการจอง (ถูกต้องแล้ว)
// ==========================================
app.post('/api/appointments', (req, res) => {
    try {
        const newApt = req.body;
        const rawData = fs.readFileSync(APPT_FILE, 'utf8');
        let appointments = JSON.parse(rawData);
        
        appointments.push(newApt);
        
        fs.writeFileSync(APPT_FILE, JSON.stringify(appointments, null, 2));
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: "เขียนไฟล์ไม่สำเร็จ" });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`✅ Backend Server ทำงานแล้วที่ http://localhost:${PORT}`);
});