// ĐÂY LÀ FILE DUY NHẤT BẠN CẦN SỬA để đổi chữ trên nút và đổi file ghi âm.
window.NOI_DUNG = {
  // true  = hiện dòng "Bản nháp" trong trình phát (đang dùng âm thanh tạm).
  // false = đã có giọng thật, ẩn dòng đó đi.
  banNhap: true,

  // Mỗi nút có một tên và một danh sách file. Thêm bao nhiêu file cũng được.
  nut: [
    { ten: "Mình đang buồn", audio: ["audio/ghiambuon.mp3","audio/buon-1.mp3", "audio/buon-2.mp3", "audio/buon-3.mp3"] },
    { ten: "Mình nghĩ nhiều quá", audio: ["audio/overthinking-1.mp3", "audio/overthinking-2.mp3", "audio/overthinking-3.mp3"] },
    { ten: "Mình cần được động viên", audio: ["audio/dong-vien-1.mp3", "audio/dong-vien-2.mp3", "audio/dong-vien-3.mp3"] }
  ]
};
