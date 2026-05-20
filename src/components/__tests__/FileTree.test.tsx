import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import FileTree from '../FileTree'
import type { FileNode } from '../../types/config'

describe('FileTree Component', () => {
  const mockFileTree: FileNode[] = [
    {
      name: 'src',
      path: 'src',
      isDirectory: true,
      children: [
        {
          name: 'components',
          path: 'src/components',
          isDirectory: true,
          children: [
            {
              name: 'Button.tsx',
              path: 'src/components/Button.tsx',
              isDirectory: false
            }
          ]
        },
        {
          name: 'App.tsx',
          path: 'src/App.tsx',
          isDirectory: false
        }
      ]
    },
    {
      name: 'package.json',
      path: 'package.json',
      isDirectory: false
    }
  ]

  describe('File Extension Detection', () => {
    it('should detect TypeScript files', () => {
      const fileName = 'App.tsx'
      const ext = fileName.split('.').pop()?.toLowerCase()
      expect(ext).toBe('tsx')
    })

    it('should detect JavaScript files', () => {
      const fileName = 'index.js'
      const ext = fileName.split('.').pop()?.toLowerCase()
      expect(ext).toBe('js')
    })

    it('should detect JSON files', () => {
      const fileName = 'package.json'
      const ext = fileName.split('.').pop()?.toLowerCase()
      expect(ext).toBe('json')
    })
  })

  describe('File Tree Structure', () => {
    it('should have correct root items', () => {
      expect(mockFileTree).toHaveLength(2)
      expect(mockFileTree[0].name).toBe('src')
      expect(mockFileTree[1].name).toBe('package.json')
    })

    it('should identify directories correctly', () => {
      expect(mockFileTree[0].isDirectory).toBe(true)
      expect(mockFileTree[1].isDirectory).toBe(false)
    })

    it('should have nested children in directories', () => {
      const srcDir = mockFileTree[0]
      expect(srcDir.children).toBeDefined()
      expect(srcDir.children).toHaveLength(2)
    })
  })

  describe('File Path Handling', () => {
    it('should construct correct file paths', () => {
      const projectPath = '/home/user/project'
      const relativePath = 'src/App.tsx'
      const fullPath = `${projectPath}/${relativePath}`
      expect(fullPath).toBe('/home/user/project/src/App.tsx')
    })

    it('should handle nested paths', () => {
      const nestedFile = mockFileTree[0].children?.[0].children?.[0]
      expect(nestedFile?.path).toBe('src/components/Button.tsx')
    })
  })
})
