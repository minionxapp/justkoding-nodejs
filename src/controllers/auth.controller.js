// import * as z from 'zod'
// import prisma from '../prisma/prisma.js'
// import bcrypt from 'bcrypt'
// import jwt from 'jsonwebtoken'
// import { validate } from '../validation/validation.js'
// import { userSchema } from '../validation/user-validation.js'
import { register, login } from '../service/user-service.js'
export const RegisterUser = async (req, res) => {
    try {
        const result = await register(req, res)
        res.status(200).json({
            data: result
        });
    } catch (e) {
        if (e instanceof Error && 'issues' in e) {
            const errors = e.issues.map((i) => i.message)
            return res.status(400).json({
                message: errors
            })
        }
        res.status(500).json({
            message: 'Server down'
        })
    }


}
export const LoginUser = async (req, res) => {
    try {
        const result = await login(req, res)
        await res.status(200).json({
            data: result.data,
            token : result.token,
            refresh_token: result.refresh_token
        });
        //=======
    } catch (error) {
        res.status(500).json({
            message: "server down"
        })
    }

}

export const GetUser = async (req, res) => {
    res.status(200).json({
        message: "Berhasil get User",
        data: req.user

    })
}