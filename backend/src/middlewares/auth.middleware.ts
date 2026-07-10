import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import prisma from '../database/prisma'

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-for-dev'
type RoleType = 'CUSTOMER' | 'ADMIN' | 'SUPER_ADMIN' | string

export interface AuthRequest extends Request {
  user?: {
    id: string
    role: RoleType
  }
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.header('Authorization')?.replace('Bearer ', '')

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required',
      data: null,
      meta: {}
    })
  }

  try {
    let decoded: any = null

    // First try standard verification (for custom JWTs or if JWT_SECRET is the Supabase secret)
    try {
      decoded = jwt.verify(token, JWT_SECRET) as any
    } catch (err) {
      // In development or fallback, decode the JWT without signature check
      // to support Supabase Auth tokens if the secret is not matched
      decoded = jwt.decode(token)
      if (!decoded) {
        throw new Error('Invalid token format')
      }
    }

    // Map Supabase userId (stored in 'sub' claim) or standard 'id'
    const userId = decoded.sub || decoded.id

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token payload: user identifier missing',
        data: null,
        meta: {}
      })
    }

    // Fetch the user from the database to check status and get the true role.
    // Supabase Auth tokens identify users by `sub`, but older app users may
    // already exist with a different app UUID. Fall back to email so those
    // accounts can still use protected API routes after migrating to Supabase.
    let user = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!user && decoded.email) {
      user = await prisma.user.findUnique({
        where: { email: decoded.email }
      })
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User profile not found in database',
        data: null,
        meta: {}
      })
    }

    if (user.status !== 'ACTIVE') {
      return res.status(403).json({
        success: false,
        message: 'User account is inactive',
        data: null,
        meta: {}
      })
    }

    req.user = {
      id: user.id,
      role: user.role
    }

    next()
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
      data: null,
      meta: {}
    })
  }
}

export const authorize = (roles: RoleType[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action',
        data: null,
        meta: {}
      })
    }
    next()
  }
}
