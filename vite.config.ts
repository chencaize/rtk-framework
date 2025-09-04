import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from "path"

export default defineConfig({
  base: "",
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['es', 'umd'],
      name: 'RTKFramework',
      fileName: (format) => `rtk-framework.${format}.js`
    },
    sourcemap: false,
    rollupOptions: {
      external: ['react', 'react-dom', 'react-redux', 'react-router-dom', '@reduxjs/toolkit', 'antd'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'react-redux': "ReactRedux",
          'react-router-dom': "ReactRouterDom",
          '@reduxjs/toolkit': 'RTK',
          'antd': 'antd'
        }
      }
    }
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, "src"),
      '@/*': path.resolve(__dirname, 'src/*')
    }
  },
  plugins: [react()]
})
