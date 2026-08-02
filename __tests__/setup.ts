import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock Prisma
vi.mock('@/lib/prisma', () => {
  return {
    default: {
      form: {
        findUnique: vi.fn(),
      },
      submission: {
        create: vi.fn(),
      },
      tenant: {
        findUnique: vi.fn(),
      }
    }
  }
})
