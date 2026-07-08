# 🏙️ Your City — Isometric City Builder

Một tựa game xây dựng thành phố góc nhìn isometric (2.5D) được lấy cảm hứng từ huyền thoại **SimCity 2000**. Game được xây dựng trên nền tảng **Phaser 3** và đóng gói bằng **Vite**.

## 🚀 Tính Năng Chính

*   **Bản đồ Isometric (2.5D):** Hệ thống lưới (grid) nghiêng 2.5D hiển thị trực quan các loại địa hình như đất, nước và cỏ.
*   **Quy hoạch Phân Khu (Zoning):** Cho phép người chơi quy hoạch 3 phân khu cơ bản: Dân cư (Residential - Xanh lá), Thương mại (Commercial - Xanh dương), và Công nghiệp (Industrial - Cam).
*   **Hệ thống Điện & Nước:** Xây dựng nhà máy điện (mặt trời, than), trạm bơm nước và kết nối dây điện, đường ống nước để duy trì sự sống và phát triển cho các phân khu.
*   **Sự Phát Triển Vùng (Zone Growth):** Các khu đất được quy hoạch sẽ tự động xây dựng nhà cửa và nâng cấp lên các cấp độ cao hơn (từ nhà cấp 4 đến chung cư, cao ốc) khi đáp ứng đủ điện, nước và nhu cầu thị trường.
*   **Mô phỏng Kinh Tế & Dân Số:** Quản lý ngân sách, thu thuế, chi phí vận hành công trình công cộng, sự tăng trưởng dân cư và theo dõi biểu đồ nhu cầu phân khu RCI (Residential - Commercial - Industrial).
*   **Giao diện UI/UX Hiện Đại:** Hiển thị thông số chi tiết, cung cấp thanh công cụ xây dựng trực quan cùng bản đồ nhỏ (minimap) giúp bao quát toàn thành phố.

---

## 📁 Cấu Trúc Thư Mục Dự Án

```text
your-city/
├── docs/                      # Tài liệu thiết kế và hướng dẫn phát triển
├── public/                    # Tài nguyên tĩnh (hình ảnh, âm thanh, v.v.)
├── src/
│   ├── assets/                # Trình tạo hoặc quản lý tài nguyên game (ví dụ: AssetGenerator.js)
│   ├── config/                # Cấu hình hệ thống, hằng số (constants.js)
│   ├── scenes/                # Các Scene trong Phaser 3
│   │   ├── BootScene.js       # Khởi tạo game, tải tài nguyên ban đầu
│   │   ├── GameScene.js       # Scene chính xử lý tương tác game, camera, vẽ bản đồ
│   │   └── UIScene.js         # Giao diện người dùng (Menus, Buttons, RCI chart, Stats)
│   ├── styles/                # Chứa file CSS tùy chỉnh (main.css)
│   ├── systems/               # Hệ thống logic cốt lõi điều phối game
│   │   ├── CityGrid.js        # Quản lý ma trận ô đất, địa hình và công trình
│   │   ├── EconomySystem.js   # Quản lý ngân sách, thu thuế, tiền tệ
│   │   ├── PopulationSystem.js# Tính toán số lượng dân cư, việc làm
│   │   ├── PowerSystem.js     # Phân phối điện năng toàn thành phố
│   │   ├── WaterSystem.js     # Phân phối nước sạch toàn thành phố
│   │   └── ZoneGrowth.js      # Xử lý quy luật xây dựng và nâng cấp các phân khu
│   └── main.js                # Điểm khởi đầu cấu hình và khởi chạy Phaser Game
├── index.html                 # File HTML gốc tích hợp game
├── package.json               # Quản lý các dependency và script chạy dự án
└── vite.config.js             # Cấu hình bundler Vite
```

---

## 🛠️ Hướng Dẫn Cài Đặt & Chạy Dự Án

### Yêu Cầu Hệ Thống
*   **Node.js** phiên bản từ `18.x` trở lên.
*   Trình quản lý gói **npm** (được cài đặt sẵn cùng Node.js).

### Các Bước Thực Hiện

1.  **Cài đặt các thư viện phụ thuộc:**
    ```bash
    npm install
    ```

2.  **Khởi chạy Server Phát triển (Development):**
    ```bash
    npm run dev
    ```
    Sau khi chạy lệnh, truy cập địa chỉ hiển thị trên terminal (thông thường là `http://localhost:3000/`) để trải nghiệm game.

3.  **Xây dựng Bản Build Production:**
    ```bash
    npm run build
    ```
    Mã nguồn sau khi tối ưu và đóng gói sẽ nằm trong thư mục `/dist`.

4.  **Xem thử Bản Build (Preview):**
    ```bash
    npm run preview
    ```

---

## 🎮 Hướng Dẫn Điều Khiển

*   **Chuột Trái (Left Click):** Chọn một công cụ xây dựng trên thanh công cụ và click/kéo trên lưới để xây dựng hoặc quy hoạch phân khu.
*   **Chuột Phải + Rê Chuột (Right Click + Drag):** Giữ chuột phải và di chuyển chuột để di chuyển camera (pan) xung quanh thành phố.
*   **Cuộn Chuột (Mouse Wheel):** Cuộn lên để phóng to (Zoom in), cuộn xuống để thu nhỏ (Zoom out) bản đồ.
*   **Phím ESC:** Hủy bỏ công cụ xây dựng đang chọn để quay về chế độ tương tác mặc định.

---

## 🗺️ Kế Hoạch Nâng Cấp Sắp Tới

Hiện tại game đang sử dụng các hình vẽ hình học 2.5D được dựng tự động bằng code. Kế hoạch tiếp theo là tích hợp bộ sprite ảnh pixel art góc nhìn isometric tuyệt đẹp được tạo ra từ AI. 

Bạn có thể xem chi tiết kế hoạch thay thế tài nguyên này tại tài liệu [docs/AI-Generated Isometric Art.md](file:///d:/Development/goriant/your-city/docs/AI-Generated Isometric Art.md).
