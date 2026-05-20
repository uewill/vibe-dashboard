import { useState, useEffect } from 'react'
import { Button, List, Tag, Space, message, Input, Modal, Form } from 'antd'
import { 
  PlayCircleOutlined, 
  StopOutlined, 
  ReloadOutlined,
  PlusOutlined,
  DeleteOutlined,
  GlobalOutlined
} from '@ant-design/icons'
import { useProjectStore } from '../store/projectStore'
import type { ServiceConfig, ServiceStatus } from '../types/config'
import './ServicePanel.css'

export default function ServicePanel() {
  const { projectPath, config, serviceStatus, refreshServiceStatus } = useProjectStore()
  const [logs, setLogs] = useState<Record<string, string[]>>({})
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form] = Form.useForm()

  useEffect(() => {
    // 监听服务输出
    window.electronAPI.onServiceOutput((name, data) => {
      setLogs(prev => ({
        ...prev,
        [name]: [...(prev[name] || []), data].slice(-100) // 只保留最近100行
      }))
    })
  }, [])

  const handleStart = async (service: ServiceConfig) => {
    try {
      const status = await window.electronAPI.startService(service)
      if (status.status === 'running') {
        message.success(`服务 ${service.name} 已启动`)
        refreshServiceStatus()
      } else {
        message.error(`服务 ${service.name} 启动失败`)
      }
    } catch (error) {
      message.error('启动服务失败')
    }
  }

  const handleStop = async (name: string) => {
    try {
      await window.electronAPI.stopService(name)
      message.success(`服务 ${name} 已停止`)
      refreshServiceStatus()
    } catch (error) {
      message.error('停止服务失败')
    }
  }

  const handleRestart = async (service: ServiceConfig) => {
    try {
      const status = await window.electronAPI.restartService(service)
      if (status.status === 'running') {
        message.success(`服务 ${service.name} 已重启`)
        refreshServiceStatus()
      }
    } catch (error) {
      message.error('重启服务失败')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'success'
      case 'stopped': return 'default'
      case 'error': return 'error'
      default: return 'default'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'running': return '运行中'
      case 'stopped': return '已停止'
      case 'error': return '错误'
      default: return '未知'
    }
  }

  const services = config?.services || []

  return (
    <div className="service-panel">
      <div className="service-panel-header">
        <span className="service-panel-title">服务管理</span>
      </div>
      
      <div className="service-panel-content">
        {services.length === 0 ? (
          <div className="service-panel-empty">
            <p>未配置服务</p>
            <p className="service-panel-hint">
              在 .vibe-dashboard.json 中添加 services 配置
            </p>
          </div>
        ) : (
          <List
            dataSource={services}
            renderItem={(service) => {
              const status = serviceStatus.find(s => s.name === service.name)
              const isRunning = status?.status === 'running'
              
              return (
                <List.Item className="service-item">
                  <div className="service-info">
                    <div className="service-name">
                      {service.name}
                      <Tag color={getStatusColor(status?.status || 'stopped')}>
                        {getStatusText(status?.status || 'stopped')}
                      </Tag>
                    </div>
                    <div className="service-command">{service.command}</div>
                    {service.port && (
                      <div className="service-port">
                        <GlobalOutlined /> 端口: {service.port}
                        {isRunning && (
                          <a 
                            href={`http://localhost:${service.port}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="service-link"
                          >
                            打开
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                  <Space>
                    {isRunning ? (
                      <>
                        <Button
                          size="small"
                          icon={<ReloadOutlined />}
                          onClick={() => handleRestart(service)}
                        >
                          重启
                        </Button>
                        <Button
                          size="small"
                          danger
                          icon={<StopOutlined />}
                          onClick={() => handleStop(service.name)}
                        >
                          停止
                        </Button>
                      </>
                    ) : (
                      <Button
                        size="small"
                        type="primary"
                        icon={<PlayCircleOutlined />}
                        onClick={() => handleStart(service)}
                      >
                        启动
                      </Button>
                    )}
                  </Space>
                </List.Item>
              )
            }}
          />
        )}
      </div>
    </div>
  )
}
