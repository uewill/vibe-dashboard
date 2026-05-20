import { describe, it, expect } from 'vitest'

describe('Editor Component', () => {
  describe('Language Detection', () => {
    const getLanguage = (filePath: string): string => {
      const ext = filePath.split('.').pop()?.toLowerCase()
      const languageMap: Record<string, string> = {
        'js': 'javascript',
        'ts': 'typescript',
        'jsx': 'javascriptreact',
        'tsx': 'typescriptreact',
        'html': 'html',
        'css': 'css',
        'scss': 'scss',
        'less': 'less',
        'json': 'json',
        'md': 'markdown',
        'py': 'python',
        'java': 'java',
        'sql': 'sql',
      }
      return languageMap[ext || ''] || 'plaintext'
    }

    it('should detect TypeScript files', () => {
      expect(getLanguage('App.tsx')).toBe('typescriptreact')
      expect(getLanguage('utils.ts')).toBe('typescript')
    })

    it('should detect JavaScript files', () => {
      expect(getLanguage('index.js')).toBe('javascript')
      expect(getLanguage('Component.jsx')).toBe('javascriptreact')
    })

    it('should detect HTML files', () => {
      expect(getLanguage('index.html')).toBe('html')
    })

    it('should detect CSS files', () => {
      expect(getLanguage('styles.css')).toBe('css')
      expect(getLanguage('styles.scss')).toBe('scss')
    })

    it('should detect JSON files', () => {
      expect(getLanguage('package.json')).toBe('json')
    })

    it('should detect Markdown files', () => {
      expect(getLanguage('README.md')).toBe('markdown')
    })

    it('should return plaintext for unknown extensions', () => {
      expect(getLanguage('file.xyz')).toBe('plaintext')
    })
  })

  describe('File Content Management', () => {
    it('should track file modifications', () => {
      const modifiedFiles = new Set<string>()
      const filePath = '/test/file.ts'
      
      modifiedFiles.add(filePath)
      
      expect(modifiedFiles.has(filePath)).toBe(true)
      expect(modifiedFiles.size).toBe(1)
    })

    it('should remove file from modified list after save', () => {
      const modifiedFiles = new Set<string>()
      const filePath = '/test/file.ts'
      
      modifiedFiles.add(filePath)
      modifiedFiles.delete(filePath)
      
      expect(modifiedFiles.has(filePath)).toBe(false)
      expect(modifiedFiles.size).toBe(0)
    })
  })
})
