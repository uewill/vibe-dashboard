import { ipcRenderer, contextBridge } from 'electron'
import type { ProjectConfig, DatabaseConfig, ServiceConfig, ServiceStatus, FileNode, TableInfo, ColumnInfo } from '../../src/types/config'

// 暴露 API 到渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  // 文件操作
  selectFolder: (): Promise<string | null> => ipcRenderer.invoke('select-folder'),
  readDirectory: (path: string): Promise<FileNode[]> => ipcRenderer.invoke('read-directory', path),
  readFile: (path: string): Promise<string> => ipcRenderer.invoke('read-file', path),
  writeFile: (path: string, content: string): Promise<void> => ipcRenderer.invoke('write-file', path, content),
  
  // 配置管理
  loadConfig: (projectPath: string): Promise<ProjectConfig | null> => ipcRenderer.invoke('load-config', projectPath),
  saveConfig: (projectPath: string, config: ProjectConfig): Promise<void> => ipcRenderer.invoke('save-config', projectPath, config),
  
  // 数据库操作
  connectDatabase: (config: DatabaseConfig): Promise<boolean> => ipcRenderer.invoke('connect-database', config),
  disconnectDatabase: (): Promise<void> => ipcRenderer.invoke('disconnect-database'),
  getTables: (): Promise<TableInfo[]> => ipcRenderer.invoke('get-tables'),
  getTableStructure: (tableName: string): Promise<ColumnInfo[]> => ipcRenderer.invoke('get-table-structure', tableName),
  
  // 服务管理
  startService: (service: ServiceConfig): Promise<ServiceStatus> => ipcRenderer.invoke('start-service', service),
  stopService: (name: string): Promise<void> => ipcRenderer.invoke('stop-service', name),
  restartService: (service: ServiceConfig): Promise<ServiceStatus> => ipcRenderer.invoke('restart-service', service),
  getServiceStatus: (name: string): Promise<ServiceStatus> => ipcRenderer.invoke('get-service-status', name),
  getAllServiceStatus: (): Promise<ServiceStatus[]> => ipcRenderer.invoke('get-all-service-status'),
  onServiceOutput: (callback: (name: string, data: string) => void) => {
    ipcRenderer.on('service-output', (_, name, data) => callback(name, data))
  },
})
