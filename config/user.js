async function Pulldata() {
    try {
        const data = await fetch('data/users.json');
        const respon = await data.json();
        console.log(respon);
        
        const nameUsers = document.querySelector('#username');

        

    } catch (error) {
        console.log(error);
    }
}

// รอให้หน้าเว็บโหลดโครงสร้าง HTML ให้เสร็จก่อน
document.addEventListener('DOMContentLoaded', () => {
    
    // 1. ดึงข้อมูลผู้ใช้จาก localStorage ที่เราบันทึกไว้ตอน Login
    const userDataString = localStorage.getItem('user_data');
    
    // 2. ตรวจสอบว่ามีข้อมูลหรือไม่ (Login เข้ามาหรือยัง)
    if (userDataString) {
        // แปลงข้อความ JSON ให้กลับกลายเป็น JavaScript Object
        const user = JSON.parse(userDataString);
        
        // 3. ค้นหาจุดที่จะเปลี่ยนชื่อ (อ้างอิงจาก id="username" ในไฟล์ HTML)
        const usernameDisplay = document.getElementById('username');
        
        // 4. ถ้าหาจุดนั้นเจอ ให้แทนที่ข้อความด้วยชื่อของผู้ใช้ที่ Login เข้ามา
        if (usernameDisplay) {
            usernameDisplay.innerText = user.name;
        }

        // --- ส่วนเสริม: ถ้าในอนาคตคุณตั้ง id ให้ส่วนอื่นๆ ก็สามารถเพิ่มโค้ดอัปเดตได้เลย ---
        // เช่น ถ้าตั้ง id="userRole" ไว้ที่ HTML ก็ใช้โค้ดด้านล่างนี้ได้
        // document.getElementById('userRole').innerText = user.role;
        // document.getElementById('userPhone').innerText = user.phone;

    } else {
        // ถ้าไม่มีข้อมูลใน localStorage แปลว่าแอบเข้าหน้านี้โดยยังไม่ Login
        console.warn("ไม่พบข้อมูลผู้ใช้ กำลังนำคุณกลับไปหน้าเข้าสู่ระบบ...");
        // เอาคอมเมนต์บรรทัดล่างออกเพื่อบังคับให้เด้งกลับหน้า Login ทันที
        // window.location.href = 'login_system.html'; 
    }
});
