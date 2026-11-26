import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AppLayout from './layouts/AppLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import PermitList from './pages/PermitList';
import CreatePermit from './pages/CreatePermit';

function Guard({children}:{children:React.ReactNode}){const {user,loading}=useAuth();if(loading)return <div className="grid min-h-screen place-items-center bg-slate-100">Loading OPMAINT…</div>;return user?<>{children}</>:<Navigate to="/login"/>}

export default function App(){return <AuthProvider><BrowserRouter><Routes><Route path="/login" element={<Login/>}/><Route element={<Guard><AppLayout/></Guard>}><Route path="/dashboard" element={<Dashboard/>}/><Route path="/permits" element={<PermitList/>}/><Route path="/permits/create" element={<CreatePermit/>}/><Route path="/approvals" element={<PermitList/>}/><Route path="/audit" element={<div className="rounded-xl bg-white p-6">Audit timeline is available from permit details and API.</div>}/><Route path="/admin/users" element={<div className="rounded-xl bg-white p-6">Admin user management</div>}/><Route path="/admin/assets" element={<div className="rounded-xl bg-white p-6">Plant, area and equipment management</div>}/></Route><Route path="*" element={<Navigate to="/dashboard"/>}/></Routes></BrowserRouter></AuthProvider>}
