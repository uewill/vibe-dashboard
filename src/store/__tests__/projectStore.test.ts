import { describe, it, expect, beforeEach } from 'vitest'
import { useProjectStore } from '../projectStore'
import { act } from 'react'

describe('Project Store', () => {
  beforeEach(() => {
    // 重置 store 状态
    const store = useProjectStore.getState()
    store.setProjectPath(null)
    store.setConfig(null)
    store.setFileTree([])
    store.openFiles = []
    store.activeFile = null
  })

  describe('Project Path', () => {
    it('should set project path', () => {
      const store = useProjectStore.getState()
      const testPath = '/test/project'
      
      store.setProjectPath(testPath)
      
      expect(useProjectStore.getState().projectPath).toBe(testPath)
    })

    it('should clear project path when set to null', () => {
      const store = useProjectStore.getState()
      store.setProjectPath('/test/project')
      store.setProjectPath(null)
      
      expect(useProjectStore.getState().projectPath).toBeNull()
    })
  })

  describe('File Management', () => {
    it('should open a file', () => {
      const store = useProjectStore.getState()
      const filePath = '/test/file.ts'
      
      store.openFile(filePath)
      
      expect(useProjectStore.getState().openFiles).toContain(filePath)
      expect(useProjectStore.getState().activeFile).toBe(filePath)
    })

    it('should not duplicate open files', () => {
      const store = useProjectStore.getState()
      const filePath = '/test/file.ts'
      
      store.openFile(filePath)
      store.openFile(filePath)
      
      expect(useProjectStore.getState().openFiles).toHaveLength(1)
    })

    it('should close a file', () => {
      const store = useProjectStore.getState()
      const filePath = '/test/file.ts'
      
      store.openFile(filePath)
      store.closeFile(filePath)
      
      expect(useProjectStore.getState().openFiles).not.toContain(filePath)
    })

    it('should set active file', () => {
      const store = useProjectStore.getState()
      const filePath1 = '/test/file1.ts'
      const filePath2 = '/test/file2.ts'
      
      store.openFile(filePath1)
      store.openFile(filePath2)
      store.setActiveFile(filePath1)
      
      expect(useProjectStore.getState().activeFile).toBe(filePath1)
    })
  })

  describe('Config Management', () => {
    it('should set config', () => {
      const store = useProjectStore.getState()
      const testConfig = {
        project: {
          name: 'Test Project',
          description: 'Test Description'
        }
      }
      
      store.setConfig(testConfig as any)
      
      expect(useProjectStore.getState().config).toEqual(testConfig)
    })

    it('should update database config', () => {
      const store = useProjectStore.getState()
      const dbConfig = {
        type: 'mysql' as const,
        host: 'localhost',
        port: 3306,
        username: 'root',
        password: 'password',
        database: 'testdb'
      }
      
      store.setConfig({
        project: { name: 'Test' },
        database: dbConfig
      })
      
      expect(useProjectStore.getState().config?.database).toEqual(dbConfig)
    })
  })

  describe('UI State', () => {
    it('should toggle sidebar', () => {
      const store = useProjectStore.getState()
      const initialState = store.sidebarCollapsed
      
      store.toggleSidebar()
      
      expect(useProjectStore.getState().sidebarCollapsed).toBe(!initialState)
    })

    it('should toggle bottom panel', () => {
      const store = useProjectStore.getState()
      const initialState = store.bottomPanelCollapsed
      
      store.toggleBottomPanel()
      
      expect(useProjectStore.getState().bottomPanelCollapsed).toBe(!initialState)
    })

    it('should toggle terminal', () => {
      const store = useProjectStore.getState()
      const initialState = store.terminalVisible
      
      store.toggleTerminal()
      
      expect(useProjectStore.getState().terminalVisible).toBe(!initialState)
    })
  })
})
