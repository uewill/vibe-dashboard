import { useState, useEffect, useCallback } from 'react'
import { Tabs, Spin, message } from 'antd'
import Editor from '@monaco-editor/react'
import { useProjectStore } from '../store/projectStore'
import './Editor.css'

export default function CodeEditor() {
  const { 
    projectPath, 
    openFiles, 
    activeFile, 
    closeFile, 
    setActiveFile 
  } = useProjectStore()
  
  const [fileContents, setFileContents] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState<Record<string, boolean>>({})
  const [modifiedFiles, setModifiedFiles] = useState<Set<string>>(new Set())

  // 加载文件内容
  useEffect(() => {
    openFiles.forEach(async (filePath) => {
      if (!fileContents[filePath]) {
        setLoading(prev => ({ ...prev, [filePath]: true }))
        try {
          const content = await window.electronAPI.readFile(filePath)
          setFileContents(prev => ({ ...prev, [filePath]: content }))
        } catch (error) {
          message.error(`无法读取文件: ${filePath}`)
        } finally {
          setLoading(prev => ({ ...prev, [filePath]: false }))
        }
      }
    })
  }, [openFiles])

  // 获取文件语言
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
      'xml': 'xml',
      'yaml': 'yaml',
      'yml': 'yaml',
      'sh': 'shell',
      'bash': 'shell',
    }
    return languageMap[ext || ''] || 'plaintext'
  }

  // 处理编辑器内容变化
  const handleEditorChange = useCallback((value: string | undefined, filePath: string) => {
    if (value !== undefined) {
      setFileContents(prev => ({ ...prev, [filePath]: value }))
      setModifiedFiles(prev => new Set(prev).add(filePath))
    }
  }, [])

  // 保存文件
  const handleSave = useCallback(async (filePath: string) => {
    try {
      await window.electronAPI.writeFile(filePath, fileContents[filePath])
      setModifiedFiles(prev => {
        const next = new Set(prev)
        next.delete(filePath)
        return next
      })
      message.success('文件已保存')
    } catch (error) {
      message.error('保存失败')
    }
  }, [fileContents])

  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        if (activeFile) {
          handleSave(activeFile)
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeFile, handleSave])

  const items = openFiles.map(filePath => {
    const fileName = filePath.split('/').pop() || filePath
    const isModified = modifiedFiles.has(filePath)
    
    return {
      key: filePath,
      label: (
        <span className="tab-label">
          {fileName}
          {isModified && <span className="modified-indicator">●</span>}
        </span>
      ),
      children: (
        <div className="editor-container">
          {loading[filePath] ? (
            <div className="editor-loading">
              <Spin />
            </div>
          ) : (
            <Editor
              height="100%"
              language={getLanguage(filePath)}
              value={fileContents[filePath] || ''}
              onChange={(value) => handleEditorChange(value, filePath)}
              theme="vs-dark"
              options={{
                minimap: { enabled: true },
                fontSize: 14,
                lineNumbers: 'on',
                roundedSelection: false,
                scrollBeyondLastLine: false,
                readOnly: false,
                automaticLayout: true,
                tabSize: 2,
                wordWrap: 'on',
              }}
            />
          )}
        </div>
      ),
    }
  })

  if (openFiles.length === 0) {
    return (
      <div className="editor-empty">
        <div className="editor-empty-content">
          <h3>欢迎使用 Vibe Dashboard</h3>
          <p>从左侧文件树选择一个文件开始编辑</p>
          <div className="shortcuts">
            <div className="shortcut">
              <kbd>Ctrl+S</kbd>
              <span>保存文件</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="editor-wrapper">
      <Tabs
        activeKey={activeFile || undefined}
        onChange={setActiveFile}
        onEdit={(targetKey, action) => {
          if (action === 'remove' && targetKey) {
            closeFile(targetKey as string)
          }
        }}
        type="editable-card"
        hideAdd
        items={items}
        className="editor-tabs"
      />
    </div>
  )
}
