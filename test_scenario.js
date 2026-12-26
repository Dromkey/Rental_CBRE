import http from 'http';

const API_BASE_URL = 'http://localhost:8080/api/v1';

function request(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          if (res.statusCode >= 400) {
            reject({ response: { status: res.statusCode, data: parsed } });
          } else {
            resolve({ data: parsed });
          }
        } catch (e) {
          resolve({ data: body });
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function runTest() {
  console.log('🚀 Bắt đầu kịch bản kiểm thử (Tester Role)...');

  try {
    // 1. Kiểm tra lấy danh sách phòng công khai
    console.log('\n--- Test 1: Lấy danh sách phòng công khai ---');
    const propsRes = await request({
      hostname: 'localhost',
      port: 8080,
      path: '/api/v1/properties',
      method: 'GET'
    });
    console.log(`✅ Thành công: Tìm thấy ${propsRes.data.data.length} phòng.`);

    // 2. Kiểm tra đăng nhập Landlord
    console.log('\n--- Test 2: Đăng nhập Landlord ---');
    const loginRes = await request({
      hostname: 'localhost',
      port: 8080,
      path: '/api/v1/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      email: 'landlord@taharent.vn',
      password: 'landlord123'
    });
    const token = loginRes.data.token;
    console.log('✅ Đăng nhập thành công. Token nhận được.');

    // 3. Kiểm tra lấy danh sách phòng của tôi (Landlord)
    console.log('\n--- Test 3: Lấy danh sách phòng của Landlord ---');
    const myPropsRes = await request({
      hostname: 'localhost',
      port: 8080,
      path: '/api/v1/landlord/properties',
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log(`✅ Thành công: Landlord có ${myPropsRes.data.data.length} phòng.`);

    // 4. Kiểm tra gửi yêu cầu tư vấn (Inquiry)
    console.log('\n--- Test 4: Gửi yêu cầu tư vấn ---');
    const inquiryData = {
      property_id: propsRes.data.data[0].id || propsRes.data.data[0]._id,
      name: 'Tester AI',
      phone: '0123456789',
      message: 'Tôi muốn xem phòng này vào ngày mai.',
      move_in_date: '2026-12-30'
    };
    const inqRes = await request({
      hostname: 'localhost',
      port: 8080,
      path: '/api/v1/inquiries',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, inquiryData);
    console.log('✅ Gửi yêu cầu tư vấn thành công.');

    console.log('\n✨ Kết thúc kịch bản kiểm thử: TẤT CẢ VƯỢT QUA!');
  } catch (error) {
    console.error('\n❌ Kiểm thử thất bại:');
    if (error.response) {
      console.error(`Status: ${error.response.status}`);
      console.error('Data:', error.response.data);
    } else {
      console.error(error.message);
    }
  }
}

runTest();
