// เปลี่ยนที่อยู่โมเดลให้อ่านจากหน้าแรกของ GitHub
const URL = "./";
let model, maxPredictions;

// ฟังก์ชันโหลดโมเดล 
async function init() {
    const modelURL = URL + "model.json";
    const metadataURL = URL + "metadata.json";
    model = await tmImage.load(modelURL, metadataURL);
    maxPredictions = model.getTotalClasses();
    console.log("โหลดโมเดลสำเร็จ!");
}

// ฟังก์ชันแสดงภาพตัวอย่างเมื่ออัปโหลด
function previewImage(event) {
    const reader = new FileReader();
    reader.onload = function() {
        const output = document.getElementById('imagePreview');
        output.src = reader.result;
        output.style.display = "block";
    };
    reader.readAsDataURL(event.target.files[0]);
}

// ฟังก์ชันหลักสำหรับวิเคราะห์ภาพและอาการ
async function analyzeData() {
    const imgElement = document.getElementById('imagePreview');
    
    if (imgElement.style.display === "none" || !imgElement.src) {
        alert("กรุณาอัปโหลดรูปภาพก่อนทำการวิเคราะห์");
        return;
    }

    document.getElementById('resultContainer').style.display = "block";
    document.getElementById('finalConclusion').innerText = "กำลังประมวลผล...";

    // 1. ให้ AI วิเคราะห์ภาพ
    const prediction = await model.predict(imgElement);
    
    // หาคลาสที่ AI มั่นใจที่สุด
    let highestProb = 0;
    let predictedClass = "";
    
    for (let i = 0; i < maxPredictions; i++) {
        if (prediction[i].probability > highestProb) {
            highestProb = prediction[i].probability;
            predictedClass = prediction[i].className; 
        }
    }
    
    const confidencePercent = (highestProb * 100).toFixed(2);
    document.getElementById('aiResult').innerText = `จากภาพ: ตรงกับกลุ่ม "${predictedClass}" (ความมั่นใจ ${confidencePercent}%)`;

    // 2. ตรวจสอบคะแนนอาการ
    let symptomScore = 0;
    if (document.getElementById('symp1').checked) symptomScore++;
    if (document.getElementById('symp2').checked) symptomScore++;
    if (document.getElementById('symp3').checked) symptomScore++;

    // 3. นำภาพและอาการมาสรุปร่วมกัน
    let finalText = "";
    
    // *** ตรงคำว่า "โรคสะเก็ดเงิน" อย่าลืมแก้ให้ตรงกับชื่อ Class ที่คุณตั้งใน Teachable Machine นะครับ ***
    if (predictedClass === "โรคสะเก็ดเงิน" || predictedClass === "psoriasis") { 
        if (symptomScore >= 2) {
            finalText = "ภาพถ่ายและอาการเข้าข่าย 'โรคสะเก็ดเงิน' ค่อนข้างชัดเจน แนะนำให้พบแพทย์ผิวหนังเพื่อรับการรักษาที่ถูกต้องครับ";
        } else {
            finalText = "ภาพถ่ายมีลักษณะคล้ายโรคสะเก็ดเงิน แต่อาการร่วมยังไม่ชัดเจนนัก ควรสังเกตอาการเพิ่มเติมหรือปรึกษาแพทย์";
        }
    } else if (predictedClass === "ผิวปกติ" || predictedClass === "normal") {
        if (symptomScore > 0) {
            finalText = "ภาพถ่ายดูเหมือนผิวปกติ แต่คุณมีอาการระคายเคืองร่วมด้วย หากอาการไม่ดีขึ้นควรพบแพทย์ครับ";
        } else {
            finalText = "ไม่พบความผิดปกติจากภาพถ่าย และไม่มีอาการบ่งชี้ของโรคสะเก็ดเงินครับ";
        }
    } else { 
        finalText = "ลักษณะรอยโรคจากภาพถ่าย อาจเป็นโรคผิวหนังชนิดอื่นที่ไม่ใช่โรคสะเก็ดเงิน แนะนำให้พบแพทย์เพื่อวินิจฉัยครับ";
    }

    document.getElementById('finalConclusion').innerText = finalText;
}

// เรียกใช้ฟังก์ชัน
init();