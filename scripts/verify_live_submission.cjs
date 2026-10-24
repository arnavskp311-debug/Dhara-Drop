const fs = require('fs');
const path = require('path');

async function testLiveSubmission() {
  console.log('--- Testing Live Report Submission on https://code-xi-indol.vercel.app ---');

  // Load a valid sample JPEG image
  const sampleImagePath = path.join(__dirname, '../server/uploads/demo_spring_new.jpg');
  let imageBuffer;
  if (fs.existsSync(sampleImagePath)) {
    imageBuffer = fs.readFileSync(sampleImagePath);
  } else {
    // 1x1 valid JPEG
    imageBuffer = Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=', 'base64');
  }

  const formData = new FormData();
  formData.append('springName', 'Bageshwar Gomati Dhara');
  formData.append('village', 'Bageshwar Central');
  formData.append('district', 'Bageshwar');
  formData.append('sourceType', 'Dhara');
  formData.append('latitude', '29.8377');
  formData.append('longitude', '79.7694');
  formData.append('gpsAccuracy', '5.0');
  formData.append('flowStatus', 'Normal');
  formData.append('consentVersion', '1.0');
  formData.append('isDemo', 'false');
  formData.append('visibleErosion', 'false');
  formData.append('constructionNearby', 'false');
  formData.append('discolorationDebris', 'false');
  formData.append('generalNotes', 'Production live test with Google Gemini AI Vision');
  formData.append('photo', new Blob([imageBuffer], { type: 'image/jpeg' }), 'spring_photo.jpg');

  try {
    const res = await fetch('https://code-xi-indol.vercel.app/api/reports', {
      method: 'POST',
      body: formData,
      headers: {
        'x-bypass-protection': '1'
      }
    });

    console.log('Submission HTTP Status:', res.status, res.statusText);
    const data = await res.json();
    console.log('Response body:', JSON.stringify(data, null, 2));
    return data;
  } catch (err) {
    console.error('Submission failed:', err);
  }
}

testLiveSubmission();
