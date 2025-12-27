import prisma from '../src/prisma/prisma.js'// "../prisma/prisma.js"
import { validate } from '../src/validation/validation.js'  //'../validation/validation.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

export class UtilTest {

    //unutk menambah user user
    static async createUser() {
        const salt = bcrypt.genSaltSync(10)
        const hashedPassword = bcrypt.hashSync('rahasia123', salt)
        const jwtSecret = process.env.JWTSECRET

        await prisma.user.create({
            data: {
                username: "test",
                fullname: "Test aja",
                email: "test@mail.com",
                password: hashedPassword
            }
        })
    }

    //unutk menambah user user
    static async deleteUser() {
        await prisma.user.delete({
            where: {
                username: "test",
            }
        })
    }
}