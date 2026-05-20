import { useEffect, useRef, useState } from 'react'
import { Terminal as XTerm } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import { useProjectStore } from '../store/projectStore'
import '@xterm/xterm/css/xterm.css'
import './Terminal.css'

export default function Terminal() {
  const terminalRef = useRef<HTMLDivElement>(null)
  const xtermRef = useRef<XTerm | null>(null)
  const fitAddonRef = useRef<FitAddon | null>(null)
  const { projectPath } = useProjectStore()
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    if (!terminalRef.current || !projectPath) return

    // 创建终端实例
    const term = new XTerm({
      cursorBlink: true,
      fontSize: 14,
      fontFamily: 'Menlo, Monaco, "Courier New", monospace',
      theme: {
        background: '#1e1e1e',
        foreground: '#d4d4d4',
        cursor: '#d4d4d4',
        selectionBackground: '#264f78',
        black: '#000000',
        red: '#cd3131',
        green: '#0dbc79',
        yellow: '#e5e510',
        blue: '#2472c8',
        magenta: '#bc3fbc',
        cyan: '#11a8cd',
        white: '#e5e5e5',
        brightBlack: '#666666',
        brightRed: '#f14c4c',
        brightGreen: '#23d18b',
        brightYellow: '#f5f543',
        brightBlue: '#3b8eea',
        brightMagenta: '#d670d6',
        brightCyan: '#29b8db',
        brightWhite: '#e5e5e5',
      },
    })

    const fitAddon = new FitAddon()
    term.loadAddon(fitAddon)

    term.open(terminalRef.current)
    fitAddon.fit()

    xtermRef.current = term
    fitAddonRef.current = fitAddon

    // 写入欢迎信息
    term.writeln('\x1b[1;32mWelcome to Vibe Dashboard Terminal\x1b[0m')
    term.writeln(`\x1b[1;34mProject: ${projectPath}\x1b[0m`)
    term.writeln('')
    term.write('$ ')

    // 处理输入
    let currentLine = ''
    term.onData((data) => {
      const code = data.charCodeAt(0)
      
      // 处理回车
      if (code === 13) {
        term.writeln('')
        handleCommand(currentLine)
        currentLine = ''
        term.write('$ ')
      }
      // 处理退格
      else if (code === 127) {
        if (currentLine.length > 0) {
          currentLine = currentLine.slice(0, -1)
          term.write('\b \b')
        }
      }
      // 处理普通字符
      else if (code >= 32 && code <= 126) {
        currentLine += data
        term.write(data)
      }
    })

    setIsReady(true)

    return () => {
      term.dispose()
    }
  }, [projectPath])

  // 处理窗口大小变化
  useEffect(() => {
    const handleResize = () => {
      fitAddonRef.current?.fit()
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const handleCommand = (command: string) => {
    const term = xtermRef.current
    if (!term) return

    const trimmedCommand = command.trim()
    if (!trimmedCommand) return

    // 简单命令处理
    if (trimmedCommand === 'clear') {
      term.clear()
    } else if (trimmedCommand === 'help') {
      term.writeln('Available commands:')
      term.writeln('  clear - Clear terminal')
      term.writeln('  help  - Show this help')
      term.writeln('  pwd   - Show current directory')
    } else if (trimmedCommand === 'pwd') {
      term.writeln(projectPath || 'No project opened')
    } else {
      term.writeln(`Command not implemented: ${trimmedCommand}`)
      term.writeln('Note: Full shell integration requires node-pty (optional)')
    }
  }

  if (!projectPath) {
    return (
      <div className="terminal-container">
        <div className="terminal-placeholder">
          打开项目后使用终端
        </div>
      </div>
    )
  }

  return (
    <div className="terminal-container">
      <div className="terminal-header">
        <span className="terminal-title">终端</span>
        <span className="terminal-path">{projectPath}</span>
      </div>
      <div ref={terminalRef} className="terminal" />
    </div>
  )
}
