import { useEffect, useMemo, useState } from 'react';
import { api } from './api';
import { Users, LayoutDashboard, Search, Plus, LogOut, Pencil, Trash2, X, Building2, UserCheck, BriefcaseBusiness } from 'lucide-react';

const blank = { first_name:'', last_name:'', email:'', phone:'', department:'Engineering', job_title:'', status:'Active', date_joined:'' };
const initials = (e) => `${e.first_name?.[0] || ''}${e.last_name?.[0] || ''}`.toUpperCase();

function Auth({ onAuth }) {
  const [mode,setMode] = useState('login');
  const [form,setForm] = useState({name:'',email:'',password:''});
  const [error,setError] = useState('');
  const submit = async (ev) => {
    ev.preventDefault(); setError('');
    try {
      const data = await api(`/auth/${mode}`, {method:'POST',body:JSON.stringify(form)});
      localStorage.setItem('ems_token',data.token); onAuth(data.user);
    } catch(e) { setError(e.message); }
  };
  return <main className="auth-wrap"><section className="auth-card">
    <div className="brand-mark">P</div><p className="eyebrow">PEOPLEDESK</p><h1>{mode==='login'?'Welcome back':'Create your account'}</h1>
    <p className="muted">Manage your people, all in one place.</p>
    <form onSubmit={submit} className="form-stack">
      {mode==='register' && <label>Full name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your name"/></label>}
      <label>Email address<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@company.com"/></label>
      <label>Password<input required minLength="8" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="At least 8 characters"/></label>
      {error && <p className="error">{error}</p>}
      <button className="primary full">{mode==='login'?'Sign in':'Create account'}</button>
    </form>
    <p className="switch">{mode==='login'?"Don't have an account?":"Already registered?"} <button className="link" onClick={()=>{setMode(mode==='login'?'register':'login');setError('')}}>{mode==='login'?'Create account':'Sign in'}</button></p>
  </section></main>;
}

function EmployeeModal({ employee, onClose, onSave }) {
  const [form,setForm] = useState(employee || blank);
  const [error,setError] = useState('');
  const change = e => setForm({...form,[e.target.name]:e.target.value});
  const submit = async e => { e.preventDefault(); setError(''); try { await onSave(form); onClose(); } catch(err) { setError(err.message); } };
  return <div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><section className="modal">
    <div className="modal-head"><div><p className="eyebrow">EMPLOYEE RECORD</p><h2>{employee?'Edit employee':'Add employee'}</h2></div><button className="icon-btn" onClick={onClose}><X size={19}/></button></div>
    <form onSubmit={submit} className="employee-form">
      <label>First name<input name="first_name" required value={form.first_name} onChange={change}/></label>
      <label>Last name<input name="last_name" required value={form.last_name} onChange={change}/></label>
      <label>Email<input name="email" type="email" required value={form.email} onChange={change}/></label>
      <label>Phone<input name="phone" value={form.phone||''} onChange={change}/></label>
      <label>Department<select name="department" value={form.department} onChange={change}>{['Engineering','Product','Design','Human Resources','Finance','Marketing','Sales','Operations'].map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Job title<input name="job_title" required value={form.job_title} onChange={change}/></label>
      <label>Status<select name="status" value={form.status} onChange={change}>{['Active','On Leave','Inactive'].map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Date joined<input name="date_joined" type="date" value={form.date_joined?.slice(0,10)||''} onChange={change}/></label>
      {error&&<p className="error span-two">{error}</p>}
      <div className="modal-actions"><button type="button" className="secondary" onClick={onClose}>Cancel</button><button className="primary">{employee?'Save changes':'Add employee'}</button></div>
    </form>
  </section></div>;
}

export default function App() {
  const [user,setUser] = useState(null);
  const [page,setPage] = useState('dashboard');
  const [employees,setEmployees] = useState([]);
  const [stats,setStats] = useState(null);
  const [search,setSearch] = useState('');
  const [modal,setModal] = useState(null);
  const [error,setError] = useState('');
  const [loading,setLoading] = useState(false);
  useEffect(()=>{ if(localStorage.getItem('ems_token')) api('/dashboard/stats').then(()=>setUser({name:'Team Admin'})).catch(()=>localStorage.removeItem('ems_token')); },[]);
  const load = async () => {
    setLoading(true); setError('');
    try {
      const [list,summary] = await Promise.all([api('/employees'),api('/dashboard/stats')]);
      setEmployees(list); setStats(summary);
    } catch(e) { setError(e.message); }
    finally { setLoading(false); }
  };
  useEffect(()=>{ if(user) load(); },[user]);
  const filtered = useMemo(()=>employees.filter(e=>`${e.first_name} ${e.last_name} ${e.email} ${e.department}`.toLowerCase().includes(search.toLowerCase())),[employees,search]);
  const save = async form => {
    await api(modal?.id?`/employees/${modal.id}`:'/employees',{method:modal?.id?'PUT':'POST',body:JSON.stringify(form)});
    await load();
  };
  const remove = async id => {
    if(!window.confirm('Delete this employee record? This cannot be undone.')) return;
    try { await api(`/employees/${id}`,{method:'DELETE'}); await load(); } catch(e) { setError(e.message); }
  };
  if(!user) return <Auth onAuth={setUser}/>;
  return <div className="app-shell">
    <aside className="sidebar"><div className="brand"><div className="brand-mark small">P</div><span>PeopleDesk</span></div>
      <p className="nav-label">WORKSPACE</p>
      <button className={`nav-item ${page==='dashboard'?'selected':''}`} onClick={()=>setPage('dashboard')}><LayoutDashboard size={18}/> Dashboard</button>
      <button className={`nav-item ${page==='employees'?'selected':''}`} onClick={()=>setPage('employees')}><Users size={18}/> Employees</button>
      <div className="sidebar-bottom"><div className="avatar">{user.name?.[0]||'A'}</div><div className="user-info"><strong>{user.name||'Admin'}</strong><span>Administrator</span></div><button className="icon-btn" title="Sign out" onClick={()=>{localStorage.removeItem('ems_token');setUser(null)}}><LogOut size={17}/></button></div>
    </aside>
    <main className="main-area"><header className="topbar"><div><span className="muted small-text">Workspace /</span> <strong>{page==='dashboard'?'Dashboard':'Employees'}</strong></div><div className="top-user"><span className="status-dot"></span> System operational</div></header>
      <div className="content">
        <div className="page-heading"><div><p className="eyebrow">OVERVIEW</p><h1>{page==='dashboard'?'Dashboard':'Employee directory'}</h1><p className="muted">{page==='dashboard'?'Here is what is happening with your team today.':'Manage your team members and employee records.'}</p></div>{page==='employees'&&<button className="primary" onClick={()=>setModal({})}><Plus size={17}/> Add employee</button>}</div>
        {error&&<div className="alert">{error}<button onClick={()=>setError('')}><X size={15}/></button></div>}
        {page==='dashboard'? <><div className="stats-grid">
          <Stat icon={<Users/>} label="Total employees" value={stats?.totalEmployees??'—'} tone="purple"/>
          <Stat icon={<UserCheck/>} label="Active employees" value={stats?.activeEmployees??'—'} tone="green"/>
          <Stat icon={<Building2/>} label="Departments" value={stats?.departmentCount??'—'} tone="orange"/>
        </div><div className="dashboard-grid"><section className="panel"><div className="panel-heading"><div><h3>Department overview</h3><p className="muted">Employees by department</p></div><BriefcaseBusiness size={19}/></div>
          {stats?.departments?.length?stats.departments.map(d=><div className="department-row" key={d.department}><div><strong>{d.department}</strong><span>{d.count} employees</span></div><div className="bar"><i style={{width:`${Math.max(8,d.count/Math.max(1,stats.totalEmployees)*100)}%`}}/></div></div>):<Empty text="No department data yet. Add your first employee."/ >}
        </section><section className="panel"><div className="panel-heading"><div><h3>Recently added</h3><p className="muted">Latest team members</p></div><button className="link" onClick={()=>setPage('employees')}>View all</button></div>
          {stats?.recentEmployees?.length?stats.recentEmployees.map(e=><div className="recent-row" key={e.id}><div className="avatar pale">{initials(e)}</div><div className="recent-info"><strong>{e.first_name} {e.last_name}</strong><span>{e.job_title}</span></div><Status value={e.status}/></div>):<Empty text="Your recent employees will appear here."/>}
        </section></div></>:<section className="panel directory"><div className="directory-toolbar"><div><h3>All employees</h3><p className="muted">{filtered.length} records found</p></div><div className="search-box"><Search size={17}/><input placeholder="Search name, email, department..." value={search} onChange={e=>setSearch(e.target.value)}/></div></div>
          {loading?<p className="muted">Loading employees…</p>:<div className="table-wrap"><table><thead><tr><th>EMPLOYEE</th><th>DEPARTMENT</th><th>JOB TITLE</th><th>STATUS</th><th>JOINED</th><th></th></tr></thead><tbody>
            {filtered.map(e=><tr key={e.id}><td><div className="person-cell"><div className="avatar pale">{initials(e)}</div><div><strong>{e.first_name} {e.last_name}</strong><span>{e.email}</span></div></div></td><td>{e.department}</td><td>{e.job_title}</td><td><Status value={e.status}/></td><td>{e.date_joined?new Date(e.date_joined).toLocaleDateString():'—'}</td><td><div className="actions"><button className="icon-btn" title="Edit" onClick={()=>setModal(e)}><Pencil size={16}/></button><button className="icon-btn danger" title="Delete" onClick={()=>remove(e.id)}><Trash2 size={16}/></button></div></td></tr>)}
          </tbody></table>{!filtered.length&&<Empty text={search?'No matching employees.':'No employees added yet. Use “Add employee” to get started.'}/>}</div>}
        </section>}
      </div>
    </main>
    {modal&&<EmployeeModal employee={modal.id?modal:null} onClose={()=>setModal(null)} onSave={save}/>}
  </div>;
}
function Stat({icon,label,value,tone}) { return <section className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><p>{label}</p><strong>{value}</strong></section>; }
function Status({value}) { return <span className={`pill ${value?.toLowerCase().replace(' ','-')}`}>{value}</span>; }
function Empty({text}) { return <div className="empty">{text}</div>; }
