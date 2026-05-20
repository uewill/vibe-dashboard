import { create } from 'zustand';
import type { ProjectConfig, FileNode, ServiceStatus, TableInfo } from '../types/config';

interface ProjectState {
  // 项目路径
  projectPath: string | null;
  setProjectPath: (path: string | null) => void;
  
  // 配置
  config: ProjectConfig | null;
  setConfig: (config: ProjectConfig | null) => void;
  loadConfig: () => Promise<void>;
  
  // 文件树
  fileTree: FileNode[];
  setFileTree: (tree: FileNode[]) => void;
  refreshFileTree: () => Promise<void>;
  
  // 当前打开的文件
  openFiles: string[];
  activeFile: string | null;
  openFile: (path: string) => void;
  closeFile: (path: string) => void;
  setActiveFile: (path: string | null) => void;
  
  // 数据库
  tables: TableInfo[];
  setTables: (tables: TableInfo[]) => void;
  refreshTables: () => Promise<void>;
  selectedTable: string | null;
  setSelectedTable: (table: string | null) => void;
  
  // 服务状态
  serviceStatus: ServiceStatus[];
  setServiceStatus: (status: ServiceStatus[]) => void;
  refreshServiceStatus: () => Promise<void>;
  
  // 侧边栏折叠状态
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  
  // 底部面板折叠状态
  bottomPanelCollapsed: boolean;
  toggleBottomPanel: () => void;
  
  // 终端可见性
  terminalVisible: boolean;
  toggleTerminal: () => void;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projectPath: null,
  setProjectPath: (path) => {
    set({ projectPath: path });
    if (path) {
      get().loadConfig();
      get().refreshFileTree();
    }
  },
  
  config: null,
  setConfig: (config) => set({ config }),
  loadConfig: async () => {
    const { projectPath } = get();
    if (!projectPath) return;
    try {
      const config = await window.electronAPI.loadConfig(projectPath);
      set({ config });
      if (config?.database) {
        await window.electronAPI.connectDatabase(config.database);
        get().refreshTables();
      }
    } catch (error) {
      console.error('Failed to load config:', error);
    }
  },
  
  fileTree: [],
  setFileTree: (tree) => set({ fileTree: tree }),
  refreshFileTree: async () => {
    const { projectPath } = get();
    if (!projectPath) return;
    try {
      const tree = await window.electronAPI.readDirectory(projectPath);
      set({ fileTree: tree });
    } catch (error) {
      console.error('Failed to read directory:', error);
    }
  },
  
  openFiles: [],
  activeFile: null,
  openFile: (path) => {
    const { openFiles } = get();
    if (!openFiles.includes(path)) {
      set({ openFiles: [...openFiles, path] });
    }
    set({ activeFile: path });
  },
  closeFile: (path) => {
    const { openFiles, activeFile } = get();
    const newOpenFiles = openFiles.filter(f => f !== path);
    set({ 
      openFiles: newOpenFiles,
      activeFile: activeFile === path ? newOpenFiles[newOpenFiles.length - 1] || null : activeFile
    });
  },
  setActiveFile: (path) => set({ activeFile: path }),
  
  tables: [],
  setTables: (tables) => set({ tables }),
  refreshTables: async () => {
    try {
      const tables = await window.electronAPI.getTables();
      set({ tables });
    } catch (error) {
      console.error('Failed to get tables:', error);
    }
  },
  selectedTable: null,
  setSelectedTable: (table) => set({ selectedTable: table }),
  
  serviceStatus: [],
  setServiceStatus: (status) => set({ serviceStatus: status }),
  refreshServiceStatus: async () => {
    try {
      const status = await window.electronAPI.getAllServiceStatus();
      set({ serviceStatus: status });
    } catch (error) {
      console.error('Failed to get service status:', error);
    }
  },
  
  sidebarCollapsed: false,
  toggleSidebar: () => set(state => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  
  bottomPanelCollapsed: false,
  toggleBottomPanel: () => set(state => ({ bottomPanelCollapsed: !state.bottomPanelCollapsed })),
  
  terminalVisible: true,
  toggleTerminal: () => set(state => ({ terminalVisible: !state.terminalVisible })),
}));
