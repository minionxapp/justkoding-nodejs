import prisma from "../prisma/prisma.js"
import * as z from 'zod'
import cloudinary from "../utils/cloudinary.js"
import { getUsername} from '../service/user-service.js'

export const getUserByUsername = async (req, res) => {
    try {
        const result = await getUsername(req, res)
        res.status(200).json({
            data: result
        });
        
    } catch (error) {
        res.status(500).json({
            message: 'Server down'
        })
    }
}
// export const getUserByUsername = async (req, res) => {
//     //ambil parameter dari request
//     const { username } = req.params
//     try {
//         const user = await prisma.user.findUnique({
//             where: {
//                 username
//             },
//             omit: {
//                 password: true,
//                 imageId: true
//             }
//         })
//         if (!user) {
//             return res.status(404).json({
//                 message: "Username tidak ditemukan"
//             })
//         }
//         res.status(200).json({
//             message: "Username  ditemukan",
//             data: user
//         })

//     } catch (error) {
//         return res.status(500).json({
//             message: "Server down"
//         })
//     }
// }

export const getSearchUser = async (req, res) => {
    const { username } = req.query
    if (!username) {
        return res.status(400).json({
            message: "Parameter Query user belum diisi"
        })
    }
    const users = await prisma.user.findMany({
        where: {
            username: {
                contains: username,
                mode: 'insensitive' //tidak case sensitif
            },
        },
        select: {
            id: true,
            username: true,
            fullname: true,
            image: true
        }
    })
    if (users.length === 0) {//data tidak ada
        return res.status(404).json({
            message: "Username idak ditemukan"
        })
    }

    return res.status(200).json({
        message: "Searching Users",
        data: users
    })
}

export const updateUser = async (req, res) => {
    try {
        //validasi dengan zod
        const userSchema = z.object({
            fullname: z.string().min(6, "Fullname minimal 6 karakter"),
            username: z.string().min(6, "Username minimal 6 karakter"),
            bio: z.string().min(10, "Bio Minimal 10 char"),
        })
        const validated = userSchema.parse(req.body)
        //validasi untuk username
        const currentUser = await prisma.user.findUnique({
            where: { username: validated.username }
        })
        if (currentUser) { //cek usernam sudah ada
            return res.status(400).json({
                message: "Username sudah digunakan, silahkan gunakan username lain"
            })
        }
        // update user berdasarkan req user id
        const updateUser = await prisma.user.update({
            where :{ id : req.user.id},
            data :{
                bio : validated.bio,
                username : validated.username,
                fullname: validated.fullname
            },
            omit : {password :true} //response password tidak ditampilkan 
        })
        //response success
        return res.status(201).json({
                message: "Update user berhasil",
                data : updateUser
            })
    } catch (err) {
        if (err instanceof Error && 'issues' in err) {
            const errors = err.issues.map((i) => i.message)
            return res.status(400).json({ message: errors })
        }
        console.log(err)
        res.status(500).json({ message: 'Server down' })
    }
}

export const updateAvatar = async(req,res)=>{
    try {
    
    //validasi file
    if(!req.file){
        return res.status(400).json({
            message :" Belum ada gambar yang di"
        })
    }

    //get current user dari req user id
    const currentUser = await prisma.user.findUnique({
        where :{
            id : req.user.id
        }
    })

    //kondisi fungsi untuk hapus gambar lama ke gambar baru
    if(currentUser.imageId){
        await cloudinary.uploader.destroy(currentUser.imageId)
    }

    //upload gambar dengan buffer multer
    const fileStr = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`
    const result = await cloudinary.uploader.upload(fileStr,{
        folder:'avatar',
        transformation :[{
            width :300,
            height :300
        }]
    })
    // update user image dan image id di database user
    const updateUser = await prisma.user.update({
        where : {
            id : req.user.id

        },
        data :{
            image : result.secure_url,
            imageId : result.public_id
        },
        omit :{
            password : true
        }

    })

    // response sukses
    res.status(201).json({
        message : "update foto profie berhasil",
        data : updateUser
    })
    } catch (error) {
        console.log(error)
        res.status(500).json({
            message:"Server Down",
            error
        })
    }
}