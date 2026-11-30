import { User } from "../models/user.models.js";
import { ApiError } from "../utils/apiError.js"
import jwt from "jsonwebtoken"

export const verifyJWT = async(req,res,next)=>{
    try {
        const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer " , "")?.trim();

        if(!token){
            return next(new ApiError("Please Login to Access" ,401))
        }

        const decodedToken = jwt.verify(token , process.env.ACCESS_TOKEN_SECRET )
        const user = await User.findById(decodedToken?._id).select('-password -refreshToken')

        if(!user){
            return next(new ApiError("Access Token is Invalid or Expired", 401))
        }

        req.user = user;
        next()

    } catch (error) {
        // An expired or tampered token must answer 401 so the client can refresh it.
        return next(new ApiError(error?.message || "Invalid Access Token", 401))
    }
}

export const authorizeRoles = (...roles)=>{
    return (req,res,next)=>{
        if(!roles.includes(req.user.role)){
            return next(new ApiError(`Role ${req.user.role} is not allowed to access this resource` , 403))
        }
        next();
    }
}
