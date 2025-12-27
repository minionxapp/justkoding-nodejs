import { registerUserValidation, loginUserValidation } from '../validation/user-validation.js'
import prisma from '../prisma/prisma.js'

import { validate } from '../validation/validation.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'


export const register = async (req, res) => {
    const validated = await validate(registerUserValidation, req.body)
    const emailExisting = await prisma.user.findUnique({
        where: {
            email: validated.email
        }
    })
    if (emailExisting) {
        return res.status(400).json({
            message: "Email sudah terdaftar silahakn gunakan email lain"
        })
    }

    //cek username
    const usernameExisting = await prisma.user.findUnique({
        where: {
            username: validated.username
        }
    })
    if (usernameExisting) {
        return res.status(400).json({
            message: "Username sudah terdaftar silahakn gunakan username lain"
        })
    }
    //enkripsi password //dibuatkan tersendiri aja
    const salt = bcrypt.genSaltSync(10)
    const hashedPassword = bcrypt.hashSync(validated.password, salt)
    // const jwtSecret = process.env.JWTSECRET
    const newUser = await prisma.user.create({
        data: {
            fullname: validated.fullname,
            username: validated.username,
            password: hashedPassword,
            email: validated.email
        },

    })
    return newUser

}

export const login = async (req, res) => {
    const validated = await validate(loginUserValidation, req.body)
    // console.log(validated)
    if (!validated.email || !validated.password) {
        return res.status(400).json({
            message: "Email dan Password wajib diisi"
        })
    }
    const existingEmail = await prisma.user.findUnique({
        where: {
            email: validated.email
        }
    })
    if (!existingEmail) {
        return res.status(400).json({
            message: "Email belum terdaftar silahkan register"
        })
    }

    //compare/bandingkan password req body dengan password di DB dengan bcrypt
    const comparePassword = bcrypt.compareSync(validated.password, existingEmail.password)
    if (!comparePassword) {
        return res.status(400).json({
            message: "Invalid User"
        })
    }
    //buat JWT dan simpan id user ke jwt 
    const jwtSecret = process.env.JWTSECRET
    const token = jwt.sign({ id: existingEmail.id }, jwtSecret, { expiresIn: '30m' })
    const refreshToken = jwt.sign({ id: existingEmail.id }, jwtSecret, { expiresIn: '6d' })
    var obj = { data: existingEmail, 'token': token, 'refresh_token': refreshToken };
    return obj
}

export const getUsername = async (req, res) => {
    const { username } = req.params
    
    try {
        const user = await prisma.user.findUnique({
            where: {
                username
            },
            omit: {
                password: true,
                imageId: true
            }
        })
        if (!user) {
            return res.status(404).json({
                message: "Username tidak ditemukan"
            })
        }
        return user
    } catch (error) {
        return res.status(500).json({
            message: "Server down"
        })
    }
}