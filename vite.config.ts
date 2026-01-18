import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    // Giữ nguyên port 3000 và host theo cấu hình cũ của bạn
    port: 3000,
    host: '0.0.0.0',
  },
  plugins: [react()],
  define: {
    /**
     * Dòng này cực kỳ quan trọng: Nó giúp ngăn lỗi "process is not defined" 
     * trên trình duyệt nếu trong code vẫn còn sót lại chữ process.env.
     * Đối với biến API, chúng ta sẽ dùng chuẩn import.meta.env của Vite.
     */
    'process.env': {}
  },
  resolve: {
    alias: {
      /**
       * Cấu hình Alias giúp bạn dùng ký tự '@' để đại diện cho thư mục gốc.
       * Điều này giúp việc import các file dễ dàng và sạch sẽ hơn.
       */
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    // Tối ưu hóa việc build để chạy mượt hơn trên Vercel
    outDir: 'dist',
    sourcemap: false,
  }
});