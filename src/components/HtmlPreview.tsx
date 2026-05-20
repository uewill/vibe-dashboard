import { useState, useEffect } from 'react'
import { Select, Empty, Button, Space, InputNumber } from 'antd'
import { ReloadOutlined, DesktopOutlined, MobileOutlined, TabletOutlined } from '@ant-design/icons'
import { useProjectStore } from '../store/projectStore'
import './HtmlPreview.css'

interface PreviewSize {
  name: string
  width: number
  height: number
  icon: React.ReactNode
}

const PRESET_SIZES: PreviewSize[] = [
  { name: '桌面', width: 1440, height: 900, icon: <DesktopOutlined /> },
  { name: '笔记本', width: 1280, height: 800, icon: <DesktopOutlined /> },
  { name: '平板', width: 768, height: 1024, icon: <TabletOutlined /> },
  { name: '手机', width: 375, height: 667, icon: <MobileOutlined /> },
]

export default function HtmlPreview() {
  const { projectPath, config, fileTree } = useProjectStore()
  const [selectedFile, setSelectedFile] = useState<string>('')
  const [previewSize, setPreviewSize] = useState<PreviewSize>(PRESET_SIZES[0])
  const [customSize, setCustomSize] = useState({ width: 1440, height: 900 })
  const [useCustomSize, setUseCustomSize] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  // 获取所有 HTML 文件
  const getHtmlFiles = (nodes: any[], basePath = ''): { value: string; label: string }[] => {
    const files: { value: string; label: string }[] = []
    
    for (const node of nodes) {
      if (node.isDirectory && node.children) {
        files.push(...getHtmlFiles(node.children, `${basePath}${node.name}/`))
      } else if (node.name.endsWith('.html') || node.name.endsWith('.htm')) {
        files.push({
          value: `${projectPath}/${basePath}${node.name}`,
          label: `${basePath}${node.name}`,
        })
      }
    }
    
    return files
  }

  const htmlFiles = getHtmlFiles(fileTree)

  // 默认选择配置的 entry 文件
  useEffect(() => {
    if (config?.prototype?.entry && projectPath) {
      const entryPath = `${projectPath}/${config.prototype.path || ''}/${config.prototype.entry}`
      setSelectedFile(entryPath.replace(/\/+/g, '/'))
    } else if (htmlFiles.length > 0 && !selectedFile) {
      setSelectedFile(htmlFiles[0].value)
    }
  }, [config, htmlFiles, projectPath])

  const currentWidth = useCustomSize ? customSize.width : previewSize.width
  const currentHeight = useCustomSize ? customSize.height : previewSize.height

  return (
    <div className="html-preview">
      <div className="html-preview-header">
        <span className="html-preview-title">原型预览</span>
      </div>
      
      <div className="html-preview-toolbar">
        <Select
          value={selectedFile}
          onChange={setSelectedFile}
          placeholder="选择 HTML 文件"
          style={{ flex: 1 }}
          options={htmlFiles}
          size="small"
        />
        <Button 
          size="small" 
          icon={<ReloadOutlined />}
          onClick={() => setRefreshKey(k => k + 1)}
        />
      </div>

      <div className="html-preview-size-selector">
        <Space size={4}>
          {PRESET_SIZES.map(size => (
            <Button
              key={size.name}
              size="small"
              type={!useCustomSize && previewSize.name === size.name ? 'primary' : 'default'}
              icon={size.icon}
              onClick={() => {
                setPreviewSize(size)
                setUseCustomSize(false)
              }}
            >
              {size.name}
            </Button>
          ))}
        </Space>
        <div className="custom-size-inputs">
          <InputNumber
            size="small"
            value={currentWidth}
            onChange={(v) => {
              setUseCustomSize(true)
              setCustomSize(prev => ({ ...prev, width: v || 1440 }))
            }}
            style={{ width: 70 }}
            addonAfter="W"
          />
          <InputNumber
            size="small"
            value={currentHeight}
            onChange={(v) => {
              setUseCustomSize(true)
              setCustomSize(prev => ({ ...prev, height: v || 900 }))
            }}
            style={{ width: 70 }}
            addonAfter="H"
          />
        </div>
      </div>
      
      <div className="html-preview-content">
        {selectedFile ? (
          <div 
            className="preview-frame-container"
            style={{
              width: currentWidth,
              height: currentHeight,
              transform: `scale(${Math.min(
                (window.innerWidth * 0.25) / currentWidth,
                (window.innerHeight * 0.3) / currentHeight
              )})`,
              transformOrigin: 'top left',
            }}
          >
            <iframe
              key={refreshKey}
              src={`file://${selectedFile}`}
              className="preview-frame"
              title="HTML Preview"
              sandbox="allow-scripts allow-same-origin"
            />
          </div>
        ) : (
          <Empty description="选择 HTML 文件预览" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        )}
      </div>
    </div>
  )
}
