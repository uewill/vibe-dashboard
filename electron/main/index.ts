import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
import { spawn, ChildProcess } from 'node:child_process'
import mysql from 'mysql2/promise'
import type { ProjectConfig, DatabaseConfig, ServiceConfig, ServiceStatus, FileNode, TableInfo, ColumnInfo } from '../../src/types/config'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// 数据库连接池
let dbConnection: mysql.Connection | null = null

// 运行的服务进程
const runningServices = new Map<string, ChildProcess>()

// 配置文件名
const CONFIG_FILE = '.vibe-dashboard.json'

process.env.APP_ROOT = path.join(__dirname, '..')

export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST

let win: BrowserWindow | null

function createWindow() {
  win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    icon: path.join(process.env.VITE_PUBLIC, 'favicon.ico'),
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.mjs'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    titleBarStyle: 'hiddenInset',
    show: false,
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
    win.webContents.openDevTools()
  } else {
    win.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }

  win.once('ready-to-show', () => {
    win?.show()
  })

  win.on('closed', () => {
    win = null
  })
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

app.whenReady().then(createWindow)

// IPC 处理程序

// 选择文件夹
ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog(win!, {
    properties: ['openDirectory'],
  })
  return result.canceled ? null : result.filePaths[0]
})

// 读取目录
ipcMain.handle('read-directory', async (_, dirPath: string): Promise<FileNode[]> => {
  const readDirRecursive = async (currentPath: string): Promise<FileNode[]> => {
    const entries = await fs.promises.readdir(currentPath, { withFileTypes: true })
    const nodes: FileNode[] = []
    
    for (const entry of entries) {
      const fullPath = path.join(currentPath, entry.name)
      const relativePath = path.relative(dirPath, fullPath)
      
      // 忽略 node_modules 和 .git
      if (entry.name === 'node_modules' || entry.name === '.git') {
        continue
      }
      
      const node: FileNode = {
        name: entry.name,
        path: relativePath,
        isDirectory: entry.isDirectory(),
      }
      
      if (entry.isDirectory()) {
        node.children = await readDirRecursive(fullPath)
      }
      
      nodes.push(node)
    }
    
    return nodes.sort((a, b) => {
      if (a.isDirectory && !b.isDirectory) return -1
      if (!a.isDirectory && b.isDirectory) return 1
      return a.name.localeCompare(b.name)
    })
  }
  
  return readDirRecursive(dirPath)
})

// 读取文件
ipcMain.handle('read-file', async (_, filePath: string): Promise<string> => {
  return fs.promises.readFile(filePath, 'utf-8')
})

// 写入文件
ipcMain.handle('write-file', async (_, filePath: string, content: string): Promise<void> => {
  await fs.promises.writeFile(filePath, content, 'utf-8')
})

// 加载配置
ipcMain.handle('load-config', async (_, projectPath: string): Promise<ProjectConfig | null> => {
  const configPath = path.join(projectPath, CONFIG_FILE)
  try {
    const content = await fs.promises.readFile(configPath, 'utf-8')
    return JSON.parse(content)
  } catch {
    return null
  }
})

// 保存配置
ipcMain.handle('save-config', async (_, projectPath: string, config: ProjectConfig): Promise<void> => {
  const configPath = path.join(projectPath, CONFIG_FILE)
  await fs.promises.writeFile(configPath, JSON.stringify(config, null, 2), 'utf-8')
})

// 连接数据库
ipcMain.handle('connect-database', async (_, config: DatabaseConfig): Promise<boolean> => {
  try {
    if (dbConnection) {
      await dbConnection.end()
    }
    
    dbConnection = await mysql.createConnection({
      host: config.host,
      port: config.port,
      user: config.username,
      password: config.password,
      database: config.database,
    })
    
    return true
  } catch (error) {
    console.error('Database connection failed:', error)
    return false
  }
})

// 断开数据库连接
ipcMain.handle('disconnect-database', async (): Promise<void> => {
  if (dbConnection) {
    await dbConnection.end()
    dbConnection = null
  }
})

// 获取表列表
ipcMain.handle('get-tables', async (): Promise<TableInfo[]> => {
  if (!dbConnection) return []
  
  try {
    const [rows] = await dbConnection.execute(
      'SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = DATABASE()'
    ) as [any[], any]
    
    return rows.map(row => ({
      name: row.TABLE_NAME,
      columns: [],
    }))
  } catch (error) {
    console.error('Failed to get tables:', error)
    return []
  }
})

// 获取表结构
ipcMain.handle('get-table-structure', async (_, tableName: string): Promise<ColumnInfo[]> => {
  if (!dbConnection) return []
  
  try {
    const [rows] = await dbConnection.execute(
      'SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT, COLUMN_KEY ' +
      'FROM INFORMATION_SCHEMA.COLUMNS ' +
      'WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?',
      [tableName]
    ) as [any[], any]
    
    return rows.map(row => ({
      name: row.COLUMN_NAME,
      type: row.DATA_TYPE,
      nullable: row.IS_NULLABLE === 'YES',
      defaultValue: row.COLUMN_DEFAULT,
      isPrimary: row.COLUMN_KEY === 'PRI',
    }))
  } catch (error) {
    console.error('Failed to get table structure:', error)
    return []
  }
})

// 启动服务
ipcMain.handle('start-service', async (_, service: ServiceConfig): Promise<ServiceStatus> => {
  const existingProcess = runningServices.get(service.name)
  if (existingProcess) {
    return {
      name: service.name,
      pid: existingProcess.pid,
      status: 'running',
      port: service.port,
    }
  }
  
  try {
    const childProcess = spawn(service.command, {
      shell: true,
      cwd: service.cwd,
      env: { ...process.env, ...service.env },
    })
    
    runningServices.set(service.name, childProcess)
    
    childProcess.stdout?.on('data', (data) => {
      win?.webContents.send('service-output', service.name, data.toString())
    })
    
    childProcess.stderr?.on('data', (data) => {
      win?.webContents.send('service-output', service.name, data.toString())
    })
    
    childProcess.on('exit', (code) => {
      runningServices.delete(service.name)
      win?.webContents.send('service-exit', service.name, code)
    })
    
    return {
      name: service.name,
      pid: childProcess.pid,
      status: 'running',
      port: service.port,
      url: service.port ? `http://localhost:${service.port}` : undefined,
    }
  } catch (error) {
    console.error('Failed to start service:', error)
    return {
      name: service.name,
      status: 'error',
    }
  }
})

// 停止服务
ipcMain.handle('stop-service', async (_, name: string): Promise<void> => {
  const childProcess = runningServices.get(name)
  if (childProcess) {
    childProcess.kill()
    runningServices.delete(name)
  }
})

// 重启服务
ipcMain.handle('restart-service', async (event, service: ServiceConfig): Promise<ServiceStatus> => {
  await ipcMain.emit('stop-service', event, service.name)
  // 等待进程结束
  await new Promise(resolve => setTimeout(resolve, 1000))
  return ipcMain.emit('start-service', event, service) as unknown as ServiceStatus
})

// 获取服务状态
ipcMain.handle('get-service-status', async (_, name: string): Promise<ServiceStatus> => {
  const childProcess = runningServices.get(name)
  if (childProcess) {
    return {
      name,
      pid: childProcess.pid,
      status: 'running',
    }
  }
  return {
    name,
    status: 'stopped',
  }
})

// 获取所有服务状态
ipcMain.handle('get-all-service-status', async (): Promise<ServiceStatus[]> => {
  const statuses: ServiceStatus[] = []
  for (const [name, childProcess] of runningServices) {
    statuses.push({
      name,
      pid: childProcess.pid,
      status: 'running',
    })
  }
  return statuses
})
