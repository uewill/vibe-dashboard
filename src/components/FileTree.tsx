import { useState, useEffect } from 'react'
import { Tree, Spin, Empty } from 'antd'
import { 
  FolderOutlined, 
  FolderOpenOutlined, 
  FileOutlined,
  FileTextOutlined,
  FileImageOutlined,
  CodeOutlined
} from '@ant-design/icons'
import { useProjectStore } from '../store/projectStore'
import type { FileNode } from '../types/config'
import './FileTree.css'

interface TreeNode {
  title: string
  key: string
  icon?: React.ReactNode
  children?: TreeNode[]
  isLeaf?: boolean
}

function getFileIcon(fileName: string): React.ReactNode {
  const ext = fileName.split('.').pop()?.toLowerCase()
  
  if (['md', 'markdown'].includes(ext || '')) {
    return <FileTextOutlined />
  }
  if (['html', 'htm'].includes(ext || '')) {
    return <CodeOutlined style={{ color: '#e44d26' }} />
  }
  if (['css', 'scss', 'less'].includes(ext || '')) {
    return <CodeOutlined style={{ color: '#264de4' }} />
  }
  if (['js', 'ts', 'jsx', 'tsx'].includes(ext || '')) {
    return <CodeOutlined style={{ color: '#f7df1e' }} />
  }
  if (['json'].includes(ext || '')) {
    return <CodeOutlined style={{ color: '#888' }} />
  }
  if (['png', 'jpg', 'jpeg', 'gif', 'svg'].includes(ext || '')) {
    return <FileImageOutlined />
  }
  if (['txt'].includes(ext || '')) {
    return <FileTextOutlined />
  }
  
  return <FileOutlined />
}

function convertToTreeData(nodes: FileNode[]): TreeNode[] {
  return nodes.map(node => ({
    title: node.name,
    key: node.path,
    icon: node.isDirectory 
      ? <FolderOutlined />
      : getFileIcon(node.name),
    children: node.children ? convertToTreeData(node.children) : undefined,
    isLeaf: !node.isDirectory,
  }))
}

export default function FileTree() {
  const { projectPath, fileTree, openFile, refreshFileTree } = useProjectStore()
  const [loading, setLoading] = useState(false)
  const [expandedKeys, setExpandedKeys] = useState<string[]>([])

  useEffect(() => {
    if (projectPath) {
      setLoading(true)
      refreshFileTree().finally(() => setLoading(false))
    }
  }, [projectPath])

  const handleSelect = (selectedKeys: React.Key[]) => {
    if (selectedKeys.length > 0) {
      const key = selectedKeys[0] as string
      const isFile = !fileTree.some(node => 
        findNode(node, key)?.isDirectory
      )
      if (isFile && projectPath) {
        openFile(`${projectPath}/${key}`)
      }
    }
  }

  const findNode = (node: FileNode, path: string): FileNode | null => {
    if (node.path === path) return node
    if (node.children) {
      for (const child of node.children) {
        const found = findNode(child, path)
        if (found) return found
      }
    }
    return null
  }

  const treeData = convertToTreeData(fileTree)

  return (
    <div className="file-tree">
      <div className="file-tree-header">
        <span className="file-tree-title">文件</span>
      </div>
      <div className="file-tree-content">
        {loading ? (
          <div className="file-tree-loading">
            <Spin size="small" />
          </div>
        ) : treeData.length === 0 ? (
          <Empty description="暂无文件" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ) : (
          <Tree
            treeData={treeData}
            expandedKeys={expandedKeys}
            onExpand={(keys) => setExpandedKeys(keys as string[])}
            onSelect={handleSelect}
            showIcon
            defaultExpandAll
          />
        )}
      </div>
    </div>
  )
}
