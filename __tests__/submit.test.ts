import { describe, it, expect, vi } from 'vitest'
import { POST } from '@/app/api/submit/route'
import prisma from '@/lib/prisma'

describe('POST /api/submit', () => {
  it('should return 400 for invalid payload', async () => {
    const req = new Request('http://localhost:3000/api/submit', {
      method: 'POST',
      body: JSON.stringify({}), // Missing formId and data
    })
    
    // Use any as NextRequest workaround for simple tests
    const res = await POST(req as any)
    expect(res.status).toBe(400)
    
    const json = await res.json()
    expect(json.error).toBeDefined()
  })

  it('should return 201 for valid honeypot submission without saving', async () => {
    const req = new Request('http://localhost:3000/api/submit', {
      method: 'POST',
      body: JSON.stringify({
        formId: 'form_123',
        data: { _hp: 'bot_filled_value', email: 'test@example.com' }
      }),
    })
    
    const res = await POST(req as any)
    expect(res.status).toBe(201)
    
    // Ensure prisma was not called for honeypot
    expect(prisma.submission.create).not.toHaveBeenCalled()
  })
})
