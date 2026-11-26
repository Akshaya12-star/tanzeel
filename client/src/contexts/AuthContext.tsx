import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../services/api';

type User={id:string;name:string;email:string;role:string};
const AuthContext=createContext<{user:User|null;loading:boolean;login:(email:string,password:string)=>Promise<void>;logout:()=>void}|null>(null);
export function AuthProvider({children}:{children:ReactNode}){const [user,setUser]=useState<User|null>(null);const [loading,setLoading]=useState(true);useEffect(()=>{const token=localStorage.getItem('opmaint_token');if(!token){setLoading(false);return;}api.get('/auth/me').then(r=>setUser(r.data.data)).finally(()=>setLoading(false));},[]);const login=async(email:string,password:string)=>{const r=await api.post('/auth/login',{email,password});localStorage.setItem('opmaint_token',r.data.data.token);setUser(r.data.data.user)};const logout=()=>{localStorage.removeItem('opmaint_token');setUser(null)};return <AuthContext.Provider value={{user,loading,login,logout}}>{children}</AuthContext.Provider>}
export function useAuth(){const v=useContext(AuthContext);if(!v)throw new Error('useAuth outside provider');return v}
