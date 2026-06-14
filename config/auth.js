// config/login.js

let usersDB = []; // สร้างตัวแปร Global ไว้เก็บข้อมูลหลังจากดึงเสร็จ

// ฟังก์ชันดึงข้อมูลตามที่คุณเขียน
async function LoginUsers() {
    try {
        const respon = await fetch('data/users.json');
        const data = await respon.json();
        console.log(data);
        usersDB = data; // เก็บข้อมูลที่ได้ลงตัวแปรไว้รอใช้งาน
    } catch (error) {
        console.error("Error loading users.json:", error);
    }
}

// รันฟังก์ชันนี้ทันทีที่ไฟล์ JS ถูกโหลด (ดึง Data มารอไว้เลย)
LoginUsers();

// --------------------------------------------------

// ฟังก์ชันสร้าง JWT (ทำงานเงียบๆ หลังบ้าน)
function generateSilentJWT(user) {
    const header = { alg: "HS256", typ: "JWT" };
    const payload = {
        sub: user.user_id,
        role: user.role,
        exp: Math.floor(Date.now() / 1000) + (60 * 60 * 24)
    };
    const encodedHeader = btoa(JSON.stringify(header));
    const encodedPayload = btoa(JSON.stringify(payload));
    const signature = btoa("secret_key_123");
    
    return `${encodedHeader}.${encodedPayload}.${signature}`;
}

// ฟังก์ชันเมื่อผู้ใช้กดปุ่ม "เข้าสู่ระบบ"
function handleLogin() {
    const email = document.getElementById('emailInput').value.trim();
    const phone = document.getElementById('phoneInput').value.trim();
    const errorDiv = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    
    if (!email || !phone) {
        errorText.innerText = "กรุณากรอกข้อมูลให้ครบถ้วน";
        errorDiv.classList.remove('hidden');
        return;
    }

    // เช็คว่าโหลด usersDB สำเร็จหรือยัง
    if (usersDB.length === 0) {
        errorText.innerText = "กำลังเชื่อมต่อฐานข้อมูล หรือไม่พบไฟล์ data/users.json";
        errorDiv.classList.remove('hidden');
        return;
    }

    // เช็คข้อมูลผู้ใช้กับ Array usersDB ที่โหลดรอไว้แล้ว
    const user = usersDB.find(u => u.email === email && u.phone === phone);

    if (user) {
        // ถ้ารหัสถูก: นำข้อมูลไปสร้าง Token และเก็บลง LocalStorage
        const token = generateSilentJWT(user); 
        localStorage.setItem('auth_token', token);
        localStorage.setItem('user_data', JSON.stringify(user));

        // ซ่อนฟอร์มและโชว์หน้า Success
        // document.getElementById('loginSection').classList.add('hidden');
        // errorDiv.classList.add('hidden');
        
        // หมายเหตุ: ต้องเอา Comment (<!-- ... -->) ในไฟล์ HTML ฝั่ง successSection ออกก่อนถึงจะโชว์ได้นะครับ
        goToDashboard();
    } else {
        // ถ้ารหัสผิด
        errorText.innerText = "อีเมลหรือเบอร์โทรศัพท์ไม่ถูกต้อง (ไม่พบในฐานข้อมูล)";
        errorDiv.classList.remove('hidden');
    }
}

// ระบบเclear ออกจากระบบ

// ฟังก์ชันสำหรับออกจากระบบ
function handleLogout() {
    // 1. ล้างข้อมูล Auth Token และข้อมูลผู้ใช้ทั้งหมดออกจากเบราว์เซอร์
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
    
    // (ทางเลือก) หากมีการใช้ sessionStorage ด้วย สามารถสั่งเคลียร์ทั้งหมดได้
    // sessionStorage.clear();

    // 2. แจ้งเตือนผู้ใช้ (ถ้าต้องการ) และเด้งกลับไปหน้า Login
    // alert("ออกจากระบบเรียบร้อยแล้ว");
    
    // 3. เปลี่ยนเส้นทางกลับไปหน้า Login (เปลี่ยนชื่อไฟล์ให้ตรงกับโปรเจกต์ของคุณ)
    window.location.href = 'login.html'; 
}




// ฟังก์ชันสำหรับปุ่มดำเนินการต่อ
function goToDashboard() {
    window.location.href = 'index.html'; 
}