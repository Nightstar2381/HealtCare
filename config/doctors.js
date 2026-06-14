// ประกาศตัวแปรเปล่าๆ ไว้ก่อน
let realDoctors = [];
let realAppointments = [];

// โหลดข้อมูลทันทีที่เปิดหน้าเว็บ
document.addEventListener('DOMContentLoaded', async () => {
    try {
        // 1. โหลดข้อมูลแพทย์
        const docRes = await fetch('data/doctors.json'); // ปรับ path ให้ตรงกับโฟลเดอร์ของคุณ
        realDoctors = await docRes.json();

        // 2. โหลดข้อมูลคิวทั้งหมด
        const aptRes = await fetch('data/appointments.json');
        realAppointments = await aptRes.json();
        
        console.log("โหลดฐานข้อมูลสำเร็จพร้อมใช้งาน!");
    } catch (error) {
        console.error("ไม่สามารถโหลดไฟล์ JSON ได้:", error);
    }
    
    // ... ส่วนโหลดข้อมูล User (localStorage) ตามปกติ ...
});