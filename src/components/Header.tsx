import { Button, Space, Tooltip, Badge } from 'antd'
import { 
  FolderOpenOutlined, 
  ReloadOutlined, 
  SettingOutlined,
  DatabaseOutlined,
  PlayCircleOutlined,
  StopOutlined
} from '@ant-design/icons'
import { useProjectStore } from '../store/projectStore'
import './Header.css'

export default function Header() {
  const { projectPath, config, refreshFileTree, refreshTables, serviceStatus } = useProjectStore()

  const runningServices = serviceStatus.filter(s => s.status === 'running').length
  const totalServices = config?.services?.length || 0

  return (
    <div className="header">
      <div className="header-left">
        <div className="logo">
          <span className="logo-icon">◈</span>
          <span className="logo-text">Vibe Dashboard</span>
        </div>
        {projectPath && (
          <div className="project-info">
            <span className="project-name">{config?.project?.name || '未命名项目'}</span>
            <span className="project-path">{projectPath}</span>
          </div>
        )}
      </div>
      
      <div className="header-center">
        <Space>
          <Tooltip title="打开文件夹">
            <Button 
              icon={<FolderOpenOutlined />} 
              onClick={async () => {
                const path = await window.electronAPI.selectFolder()
                if (path) {
                  useProjectStore.getState().setProjectPath(path)
                }
              }}
            />
          </Tooltip>
          <Tooltip title="刷新">
            <Button 
              icon={<ReloadOutlined />} 
              onClick={() => {
                refreshFileTree()
                refreshTables()
              }}
            />
          </Tooltip>
        </Space>
      </div>
      
      <div className="header-right">
        <Space>
          {config?.database && (
            <Badge dot color="green">
              <Tooltip title="数据库已连接">
                <Button icon={<DatabaseOutlined />} />
              </Tooltip>
            </Badge>
          )}
          
          {totalServices > 0 && (
            <Tooltip title={`服务: ${runningServices}/${totalServices} 运行中`}>
              <Button 
                icon={runningServices === totalServices ? <PlayCircleOutlined /> : <StopOutlined />}
                type={runningServices === totalServices ? 'primary' : 'default'}
              >
                {runningServices}/{totalServices}
              </Button>
            </Tooltip>
          )}
          
          <Tooltip title="设置">
            <Button icon={<SettingOutlined />} />
          </Tooltip>
        </Space>
      </div>
    </div>
  )
}
