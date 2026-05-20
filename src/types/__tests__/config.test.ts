import { describe, it, expect } from 'vitest'
import type { ProjectConfig, DatabaseConfig, ServiceConfig } from '../config'

describe('Config Types', () => {
  describe('ProjectConfig', () => {
    it('should accept valid project config', () => {
      const config: ProjectConfig = {
        project: {
          name: 'Test Project',
          description: 'A test project'
        }
      }
      
      expect(config.project.name).toBe('Test Project')
      expect(config.project.description).toBe('A test project')
    })

    it('should accept config with database', () => {
      const config: ProjectConfig = {
        project: { name: 'Test' },
        database: {
          type: 'mysql',
          host: 'localhost',
          port: 3306,
          username: 'root',
          password: 'password',
          database: 'testdb'
        }
      }
      
      expect(config.database?.type).toBe('mysql')
      expect(config.database?.port).toBe(3306)
    })

    it('should accept config with services', () => {
      const config: ProjectConfig = {
        project: { name: 'Test' },
        services: [
          {
            name: 'Backend',
            type: 'java',
            command: './mvnw spring-boot:run',
            port: 8080
          }
        ]
      }
      
      expect(config.services).toHaveLength(1)
      expect(config.services?.[0].name).toBe('Backend')
    })
  })

  describe('DatabaseConfig', () => {
    it('should support mysql type', () => {
      const db: DatabaseConfig = {
        type: 'mysql',
        host: 'localhost',
        port: 3306,
        username: 'root',
        password: 'pass',
        database: 'db'
      }
      
      expect(['mysql', 'h2', 'postgresql']).toContain(db.type)
    })

    it('should support h2 type', () => {
      const db: DatabaseConfig = {
        type: 'h2',
        host: 'localhost',
        port: 8082,
        username: 'sa',
        password: '',
        database: 'testdb'
      }
      
      expect(db.type).toBe('h2')
    })
  })

  describe('ServiceConfig', () => {
    it('should accept java service', () => {
      const service: ServiceConfig = {
        name: 'Spring Boot',
        type: 'java',
        command: './mvnw spring-boot:run',
        port: 8080
      }
      
      expect(service.type).toBe('java')
      expect(service.port).toBe(8080)
    })

    it('should accept web service', () => {
      const service: ServiceConfig = {
        name: 'Frontend',
        type: 'web',
        command: 'npm run dev',
        port: 5173
      }
      
      expect(service.type).toBe('web')
    })

    it('should accept node service', () => {
      const service: ServiceConfig = {
        name: 'Node API',
        type: 'node',
        command: 'node server.js',
        port: 3000,
        env: { NODE_ENV: 'development' }
      }
      
      expect(service.type).toBe('node')
      expect(service.env?.NODE_ENV).toBe('development')
    })
  })
})
