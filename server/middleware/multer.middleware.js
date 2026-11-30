import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'

// Resolve the folder from this file, so uploads work whichever directory the server starts in.
export const mediaDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'media')

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, mediaDir)
    },
    filename: function (req, file, cb) {
      const ext = path.extname(file.originalname).toLowerCase()
      cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`)
    }
})

export const upload = multer({
    storage: storage,
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith('image/')),
})
