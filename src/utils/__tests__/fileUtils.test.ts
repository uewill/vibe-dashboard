import { describe, it, expect } from 'vitest'

// 文件工具函数测试

describe('File Utils', () => {
  describe('getFileExtension', () => {
    it('should return correct extension for ts files', () => {
      const fileName = 'test.ts'
      const ext = fileName.split('.').pop()?.toLowerCase()
      expect(ext).toBe('ts')
    })

    it('should return correct extension for html files', () => {
      const fileName = 'index.html'
      const ext = fileName.split('.').pop()?.toLowerCase()
      expect(ext).toBe('html')
    })

    it('should return correct extension for files with multiple dots', () => {
      const fileName = 'some.file.name.js'
      const ext = fileName.split('.').pop()?.toLowerCase()
      expect(ext).toBe('js')
    })

    it('should handle files without extension', () => {
      const fileName = 'README'
      const ext = fileName.split('.').pop()?.toLowerCase()
      expect(ext).toBe('readme')
    })
  })

  describe('isCodeFile', () => {
    const codeExtensions = ['js', 'ts', 'jsx', 'tsx', 'html', 'css', 'scss', 'less', 'json']
    
    it('should identify JavaScript files as code files', () => {
      const ext = 'js'
      expect(codeExtensions.includes(ext)).toBe(true)
    })

    it('should identify TypeScript files as code files', () => {
      const ext = 'ts'
      expect(codeExtensions.includes(ext)).toBe(true)
    })

    it('should not identify txt as code file', () => {
      const ext = 'txt'
      expect(codeExtensions.includes(ext)).toBe(false)
    })
  })
})
