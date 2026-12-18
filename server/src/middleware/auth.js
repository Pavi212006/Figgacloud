import jwt from "jsonwebtoken";
import User from "../models/User.js";
export async function requireAuth(req,res,next){try{const token=req.headers.authorization?.startsWith("Bearer ")?req.headers.authorization.slice(7):null;if(!token)return res.status(401).json({message:"Authentication required."});const payload=jwt.verify(token,process.env.JWT_SECRET);const user=await User.findById(payload.sub).select("_id name email role");if(!user)return res.status(401).json({message:"Account no longer exists."});req.user=user;next();}catch{return res.status(401).json({message:"Invalid or expired token."});}}
export const allowRoles=(...roles)=>(req,res,next)=>roles.includes(req.user.role)?next():res.status(403).json({message:"Insufficient permissions."});
