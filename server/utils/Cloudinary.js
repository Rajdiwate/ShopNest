import { v2 as cloudinary } from 'cloudinary'
import fs from 'fs'
import path from 'path'
import { mediaDir } from '../middleware/multer.middleware.js'

const LOCAL_PREFIX = 'local:'

// Without Cloudinary credentials (local development), uploads stay in server/media and are
// served from /media by app.js.
const isConfigured = () => Boolean(process.env.CLOUDINARY_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_SECRET)

const makeConfigurations = ()=>{
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_SECRET
    });
}

export const uploadToCloudinary = async (localPath) => {
    if(!localPath) return null
    if(!isConfigured()){
        const filename = path.basename(localPath)
        return { public_id: `${LOCAL_PREFIX}${filename}`, url: `/media/${filename}` }
    }
    try {
       makeConfigurations();
        const response = await cloudinary.uploader.upload(localPath , {resource_type : 'auto'})
        fs.unlinkSync(localPath)
        return response
    } catch (error) {
        fs.unlinkSync(localPath) //remove the locally saved temporary file
        return null
    }
}

export const deleteCloudinary = async(public_id)=>{
    try {
        if(!public_id) return false;
        if(public_id.startsWith(LOCAL_PREFIX)){
            fs.rmSync(path.join(mediaDir, path.basename(public_id.slice(LOCAL_PREFIX.length))), { force: true })
            return true
        }
        makeConfigurations();
        await cloudinary.uploader.destroy(public_id , {resource_type : "image"})
        return true

    } catch (error) {
        return false;
    }
}
