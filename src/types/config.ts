// 配置文件类型定义

export interface ProjectConfig {
  project: {
    name: string;
    description?: string;
  };
  database?: DatabaseConfig;
  documents?: DocumentsConfig;
  prototype?: PrototypeConfig;
  services?: ServiceConfig[];
  sync?: SyncConfig;
}

export interface DatabaseConfig {
  type: 'mysql' | 'h2' | 'postgresql';
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  showTables?: string[];
}

export interface DocumentsConfig {
  path: string;
  files?: string[];
}

export interface PrototypeConfig {
  path: string;
  entry?: string;
  port?: number;
}

export interface ServiceConfig {
  name: string;
  type: 'java' | 'web' | 'node';
  command: string;
  port?: number;
  cwd?: string;
  env?: Record<string, string>;
  healthCheck?: string;
}

export interface SyncConfig {
  autoRefresh: boolean;
  refreshInterval?: number;
}

// 数据库表结构类型
export interface TableInfo {
  name: string;
  columns: ColumnInfo[];
}

export interface ColumnInfo {
  name: string;
  type: string;
  nullable: boolean;
  defaultValue?: string;
  isPrimary: boolean;
}

// 文件树类型
export interface FileNode {
  name: string;
  path: string;
  isDirectory: boolean;
  children?: FileNode[];
}

// 服务状态
export interface ServiceStatus {
  name: string;
  pid?: number;
  status: 'stopped' | 'running' | 'error';
  port?: number;
  url?: string;
}
