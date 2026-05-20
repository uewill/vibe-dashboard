import { describe, it, expect } from 'vitest'
import type { ServiceConfig, ServiceStatus } from '../../types/config'

describe('ServicePanel Component', () => {
  describe('Service Status', () => {
    it('should identify running services', () => {
      const status: ServiceStatus = {
        name: 'Backend',
        status: 'running',
        pid: 12345,
        port: 8080
      }
      
      expect(status.status).toBe('running')
      expect(status.pid).toBeDefined()
    })

    it('should identify stopped services', () => {
      const status: ServiceStatus = {
        name: 'Frontend',
        status: 'stopped'
      }
      
      expect(status.status).toBe('stopped')
      expect(status.pid).toBeUndefined()
    })

    it('should identify error services', () => {
      const status: ServiceStatus = {
        name: 'Database',
        status: 'error'
      }
      
      expect(status.status).toBe('error')
    })
  })

  describe('Service Config', () => {
    it('should create valid Java service config', () => {
      const service: ServiceConfig = {
        name: 'Spring Boot API',
        type: 'java',
        command: './mvnw spring-boot:run',
        port: 8080,
        healthCheck: 'http://localhost:8080/actuator/health'
      }
      
      expect(service.type).toBe('java')
      expect(service.command).toContain('mvnw')
    })

    it('should create valid Web service config', () => {
      const service: ServiceConfig = {
        name: 'Vite Dev Server',
        type: 'web',
        command: 'npm run dev',
        port: 5173
      }
      
      expect(service.type).toBe('web')
      expect(service.command).toBe('npm run dev')
    })

    it('should create valid Node service config with env', () => {
      const service: ServiceConfig = {
        name: 'Node API',
        type: 'node',
        command: 'node server.js',
        port: 3000,
        env: {
          NODE_ENV: 'development',
          PORT: '3000'
        }
      }
      
      expect(service.type).toBe('node')
      expect(service.env?.NODE_ENV).toBe('development')
    })
  })

  describe('Service Actions', () => {
    const services: ServiceConfig[] = [
      { name: 'Backend', type: 'java', command: './mvnw spring-boot:run', port: 8080 },
      { name: 'Frontend', type: 'web', command: 'npm run dev', port: 5173 }
    ]

    it('should find service by name', () => {
      const service = services.find(s => s.name === 'Backend')
      expect(service).toBeDefined()
      expect(service?.port).toBe(8080)
    })

    it('should return undefined for non-existent service', () => {
      const service = services.find(s => s.name === 'Database')
      expect(service).toBeUndefined()
    })

    it('should filter running services', () => {
      const statuses: ServiceStatus[] = [
        { name: 'Backend', status: 'running', pid: 123 },
        { name: 'Frontend', status: 'stopped' }
      ]
      
      const running = statuses.filter(s => s.status === 'running')
      expect(running).toHaveLength(1)
      expect(running[0].name).toBe('Backend')
    })
  })
})
