import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import prisma from '../database/prisma'

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-for-dev'

export class AuthService {
  static async registerUser(data: any) {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email }
    })
    
    if (existingUser) {
      throw new Error('Email is already registered')
    }

    const saltRounds = 10
    const passwordHash = await bcrypt.hash(data.password, saltRounds)

    const user = await prisma.user.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        passwordHash,
        role: 'CUSTOMER'
      }
    })

    const token = jwt.sign(
      { id: user.id, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    // Remove passwordHash from response
    const { passwordHash: _, ...userWithoutPassword } = user

    return { user: userWithoutPassword, token }
  }

  static async loginUser(data: any) {
    const user = await prisma.user.findUnique({
      where: { email: data.email }
    })
    
    if (!user) {
      throw new Error('Invalid email or password')
    }

    const isMatch = await bcrypt.compare(data.password, user.passwordHash)
    
    if (!isMatch) {
      throw new Error('Invalid email or password')
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() }
    })

    const token = jwt.sign(
      { id: user.id, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    const { passwordHash: _, ...userWithoutPassword } = user

    return { user: userWithoutPassword, token }
  }
}
