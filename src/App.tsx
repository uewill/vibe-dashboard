import { useEffect } from 'react'
import { ConfigProvider, theme } from 'antd'
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels'
import { useProjectStore } from './store/projectStore'
import Header from './components/Header'
import FileTree from './components/FileTree'
import Editor from './components/Editor'
import DatabasePanel from './components/DatabasePanel'
import ServicePanel from './components/ServicePanel'
import HtmlPreview from './components/HtmlPreview'
import Terminal from './components/Terminal'
import './App.css'

function App() {
  const { projectPath, config } = useProjectStore()

  useEffect(() => {
    // 监听配置文件变化
    if (projectPath) {
      const interval = setInterval(() => {
        useProjectStore.getState().loadConfig()
      }, 5000)
      return () => clearInterval(interval)
    }
  }, [projectPath])

  if (!projectPath) {
    return (
      <ConfigProvider theme={{ algorithm: theme.darkAlgorithm }}>
        <div className="welcome-screen">
          <div className="welcome-content">
            <h1>Vibe Dashboard</h1>
            <p>AI 辅助编程看板工具</p>
            <button 
              className="open-folder-btn"
              onClick={async () => {
                const path = await window.electronAPI.selectFolder()
                if (path) {
                  useProjectStore.getState().setProjectPath(path)
                }
              }}
            >
              打开项目文件夹
            </button>
          </div>
        </div>
      </ConfigProvider>
    )
  }

  return (
    <ConfigProvider theme={{ algorithm: theme.darkAlgorithm }}>
      <div className="app">
        <Header />
        <div className="main-content">
          <PanelGroup direction="horizontal">
            {/* 左侧边栏 */}
            <Panel defaultSize={20} minSize={15} maxSize={30}>
              <div className="sidebar">
                <PanelGroup direction="vertical">
                  <Panel defaultSize={50} minSize={20}>
                    <FileTree />
                  </Panel>
                  <PanelResizeHandle className="resize-handle-horizontal" />
                  <Panel defaultSize={50} minSize={20}>
                    <DatabasePanel />
                  </Panel>
                </PanelGroup>
              </div>
            </Panel>
            
            <PanelResizeHandle className="resize-handle-vertical" />
            
            {/* 中间编辑区 */}
            <Panel defaultSize={50} minSize={30}>
              <div className="editor-area">
                <Editor />
              </div>
            </Panel>
            
            <PanelResizeHandle className="resize-handle-vertical" />
            
            {/* 右侧面板 */}
            <Panel defaultSize={30} minSize={20} maxSize={40}>
              <div className="right-panel">
                <PanelGroup direction="vertical">
                  <Panel defaultSize={50} minSize={20}>
                    <HtmlPreview />
                  </Panel>
                  <PanelResizeHandle className="resize-handle-horizontal" />
                  <Panel defaultSize={50} minSize={20}>
                    <ServicePanel />
                  </Panel>
                </PanelGroup>
              </div>
            </Panel>
          </PanelGroup>
        </div>
        
        {/* 底部终端 */}
        <div className="terminal-area">
          <Terminal />
        </div>
      </div>
    </ConfigProvider>
  )
}

export default App
