import React from 'react';
import {useNavigate,useLocation,Link} from 'react-router-dom';
import {useStore} from '../context/StoreContext';
import {api} from '../services/api';

export default function Auth(){
 const {login}=useStore(); const nav=useNavigate(); const loc=useLocation();
 const isAdmin=loc.pathname==='/admin/login';
 const [mode,setMode]=React.useState(isAdmin?'login':loc.pathname==='/signup'?'signup':'login');
 const [error,setError]=React.useState(''); const [busy,setBusy]=React.useState(false);
 const submit=async e=>{e.preventDefault();setError('');setBusy(true);const f=new FormData(e.currentTarget);
   try {
     const data=await api(mode==='login'?'/api/auth/login':'/api/auth/register',{method:'POST',body:JSON.stringify({name:f.get('name'),email:f.get('email'),password:f.get('password')})});
     if(isAdmin&&data.user.role!=='ADMIN') throw new Error('This account does not have admin access.');
     login(data);
     nav(isAdmin?'/admin':(loc.state?.from||'/account'),{replace:true});
   } catch(err){setError(err.message)} finally{setBusy(false)}
 };
 return <main className="auth container"><div className="auth-card"><span className="eyebrow">SR ATELIERS</span><h1>{isAdmin?'Admin login':mode==='login'?'Welcome back':'Create your account'}</h1><p>{isAdmin?'Authorized store administrators only.':mode==='login'?'Sign in to manage orders and saved styles.':'Join for faster checkout and wishlist access.'}</p>
 {error&&<div className="form-error">{error}</div>}
 <form onSubmit={submit}>{!isAdmin&&mode==='signup'&&<input name="name" placeholder="Full name" autoComplete="name" required/>}<input name="email" type="email" placeholder={isAdmin?'Admin email':'Email address'} autoComplete="email" required/><input name="password" type="password" placeholder="Password" minLength="8" autoComplete={mode==='login'?'current-password':'new-password'} required/><button className="btn primary full" disabled={busy}>{busy?(isAdmin?'Signing in…':mode==='login'?'Signing in…':'Creating account…'):(isAdmin?'Sign in as admin':mode==='login'?'Sign in':'Create account')}</button></form>
 {!isAdmin&&mode==='login'&&<Link className="admin-login-link" to="/admin/login">Admin login</Link>}
 {!isAdmin&&<button className="switch" onClick={()=>{setError('');setMode(mode==='login'?'signup':'login')}}>{mode==='login'?"Don't have an account? Sign up":"Already have an account? Sign in"}</button>}
 {isAdmin&&<Link className="switch" to="/login">Customer login</Link>}
 </div></main>
}
