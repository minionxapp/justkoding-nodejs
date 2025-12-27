import jwt from 'jsonwebtoken';
import prisma from '../prisma/prisma.js'

export const AuthMiddleware = async(req,res,next) =>{
    const JWTSECRET = process.env.JWTSECRET
    try {
        const headers = req.headers.authorization

        if(!headers){
            return res.status(400).json({
                message :" Autorization Error, token belum diinput"
            })
        }
        //index 0 Bearer   //index 1 
        const token = headers.split("Bearer ")[1]
        const decode = jwt.verify(token,JWTSECRET)
        // ganti
        // res.status(200).json({
        //     message: decode.id         // })

        const currentUser = await prisma.user.findUnique({
            where : {
                id : decode.id
            }
        })
            req.user = {
                 id: currentUser.id,
                fullname: currentUser.fullname,
                username: currentUser.username,
                email: currentUser.email,
                image: currentUser.image,
                bio: currentUser.bio
            }
            next()
    } catch (error) {
        console.log(error)
        res.status(500).json({
            message : "Server Down"
        })
    }
}