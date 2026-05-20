import { useState, useEffect } from 'react'
import { Tree, Table, Spin, Empty, Tag, message } from 'antd'
import { DatabaseOutlined, TableOutlined, BarsOutlined } from '@ant-design/icons'
import { useProjectStore } from '../store/projectStore'
import type { ColumnInfo } from '../types/config'
import './DatabasePanel.css'

interface TreeNode {
  title: string
  key: string
  icon?: React.ReactNode
  children?: TreeNode[]
}

export default function DatabasePanel() {
  const { config, tables, selectedTable, setSelectedTable, refreshTables } = useProjectStore()
  const [columns, setColumns] = useState<ColumnInfo[]>([])
  const [loading, setLoading] = useState(false)
  const [expandedKeys, setExpandedKeys] = useState<string[]>(['tables'])

  const dbConfig = config?.database

  useEffect(() => {
    if (dbConfig) {
      refreshTables()
    }
  }, [dbConfig])

  useEffect(() => {
    if (selectedTable) {
      loadTableStructure(selectedTable)
    }
  }, [selectedTable])

  const loadTableStructure = async (tableName: string) => {
    setLoading(true)
    try {
      const cols = await window.electronAPI.getTableStructure(tableName)
      setColumns(cols)
    } catch (error) {
      message.error('无法加载表结构')
    } finally {
      setLoading(false)
    }
  }

  const treeData: TreeNode[] = [
    {
      title: `数据库: ${dbConfig?.database || '未连接'}`,
      key: 'database',
      icon: <DatabaseOutlined />,
      children: [
        {
          title: '表',
          key: 'tables',
          icon: <TableOutlined />,
          children: tables.map(table => ({
            title: table.name,
            key: `table-${table.name}`,
            icon: <BarsOutlined />,
          })),
        },
      ],
    },
  ]

  const handleSelect = (selectedKeys: React.Key[]) => {
    const key = selectedKeys[0] as string
    if (key?.startsWith('table-')) {
      const tableName = key.replace('table-', '')
      setSelectedTable(tableName)
    }
  }

  const columnColumns = [
    {
      title: '字段名',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: ColumnInfo) => (
        <span>
          {text}
          {record.isPrimary && <Tag color="blue" style={{ marginLeft: 8 }}>PK</Tag>}
        </span>
      ),
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
    },
    {
      title: '可空',
      dataIndex: 'nullable',
      key: 'nullable',
      width: 60,
      render: (nullable: boolean) => nullable ? '是' : '否',
    },
  ]

  if (!dbConfig) {
    return (
      <div className="database-panel">
        <div className="database-panel-header">
          <span className="database-panel-title">数据库</span>
        </div>
        <div className="database-panel-empty">
          <Empty description="未配置数据库" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        </div>
      </div>
    )
  }

  return (
    <div className="database-panel">
      <div className="database-panel-header">
        <span className="database-panel-title">数据库</span>
      </div>
      <div className="database-panel-content">
        <Tree
          treeData={treeData}
          expandedKeys={expandedKeys}
          onExpand={(keys) => setExpandedKeys(keys as string[])}
          onSelect={handleSelect}
          showIcon
          defaultExpandAll
        />
        
        {selectedTable && (
          <div className="table-structure">
            <div className="table-structure-header">
              <span>表结构: {selectedTable}</span>
            </div>
            {loading ? (
              <div className="table-structure-loading">
                <Spin size="small" />
              </div>
            ) : (
              <Table
                dataSource={columns}
                columns={columnColumns}
                rowKey="name"
                size="small"
                pagination={false}
                scroll={{ y: 200 }}
              />
            )}
          </div>
        )}
      </div>
    </div>
  )
}
