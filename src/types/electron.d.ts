// Electron IPC 类型定义

export interface IElectronAPI {
  // 文件操作
  selectFolder: () => Promise<string | null>;
  readDirectory: (path: string) => Promise<FileNode[]>;
  readFile: (path: string) => Promise<string>;
  writeFile: (path: string, content: string) => Promise<void>;
  watchFile: (path: string) => Promise<void>;
  unwatchFile: (path: string) => Promise<void>;
  onFileChange: (callback: (path: string) => void) => void;
  
  // 配置管理
  loadConfig: (projectPath: string) => Promise<ProjectConfig | null>;
  saveConfig: (projectPath: string, config: ProjectConfig) => Promise<void>;
  
  // 数据库操作
  connectDatabase: (config: DatabaseConfig) => Promise<boolean>;
  disconnectDatabase: () => Promise<void>;
  getTables: () => Promise<TableInfo[]>;
  getTableStructure: (tableName: string) => Promise<ColumnInfo[]>;
  
  // 服务管理
  startService: (service: ServiceConfig) => Promise<ServiceStatus>;
  stopService: (name: string) => Promise<void>;
  restartService: (service: ServiceConfig) => Promise<ServiceStatus>;
  getServiceStatus: (name: string) => Promise<ServiceStatus>;
  getAllServiceStatus: () => Promise<ServiceStatus[]>;
  onServiceOutput: (callback: (name: string, data: string) => void) => void;
  
  // 终端
  createTerminal: (id: string, cwd: string) => Promise<void>;
  writeTerminal: (id: string, data: string) => Promise<void>;
  resizeTerminal: (id: string, cols: number, rows: number) => Promise<void>;
  onTerminalData: (id: string, callback: (data: string) => void) => void;
  killTerminal: (id: string) => Promise<void>;
}

declare global {
  interface Window {
    electronAPI: IElectronAPI;
  }
  
  interface FileNode {
    name: string;
    path: string;
    isDirectory: boolean;
    children?: FileNode[];
  }
  
  interface ProjectConfig {
    project: {
      name: string;
      description?: string;
    };
    database?: import('./config').DatabaseConfig;
    documents?: import('./config').DocumentsConfig;
    prototype?: import('./config').PrototypeConfig;
    services?: import('./config').ServiceConfig[];
    sync?: import('./config').SyncConfig;
  }
  
  interface DatabaseConfig {
    type: 'mysql' | 'h2' | 'postgresql';
    host: string;
    port: number;
    username: string;
    password: string;
    database: string;
    showTables?: string[];
  }
  
  interface TableInfo {
    name: string;
    columns: import('./config').ColumnInfo[];
  }
  
  interface ColumnInfo {
    name: string;
    type: string;
    nullable: boolean;
    defaultValue?: string;
    isPrimary: boolean;
  }
  
  interface ServiceConfig {
    name: string;
    type: 'java' | 'web' | 'node';
    command: string;
    port?: number;
    cwd?: string;
    env?: Record<string, string>;
    healthCheck?: string;
  }
  
  interface ServiceStatus {
    name: string;
    pid?: number;
    status: 'stopped' | 'running' | 'error';
    port?: number;
    url?: string;
  }
}

export {};
