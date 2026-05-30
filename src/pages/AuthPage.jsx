import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';

export default function AuthPage() {
  const [tab, setTab]   = useState('login');
  const [form, setForm] = useState({ username:'', display_name:'', password:'', currency:'₹' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); setError(''); }

  async function submit() {
    setError(''); setLoading(true);
    try {
      const data = tab === 'login'
        ? await api.login({ username: form.username, password: form.password })
        : await api.signup(form);
      login({ username: data.username, display_name: data.display_name, currency: data.currency }, data.token);
      navigate('/');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-box">
        <div className="auth-logo">SplitEnds</div>
        <div className="auth-sub">Track allowances & splits with friends</div>
        <div className="tab-row">
          <button className={`tab${tab==='login'?' active':''}`}   onClick={() => setTab('login')}>Log in</button>
          <button className={`tab${tab==='signup'?' active':''}`}  onClick={() => setTab('signup')}>Sign up</button>
        </div>

        <div className="field-group">
          <div>
            <div className="field-label">USERNAME</div>
            <input className="field" placeholder="@your_username" value={form.username}
              onChange={e => set('username', e.target.value)}
              onKeyDown={e => e.key==='Enter' && submit()} />
          </div>
          {tab === 'signup' && <>
            <div>
              <div className="field-label">DISPLAY NAME</div>
              <input className="field" placeholder="How others see you" value={form.display_name}
                onChange={e => set('display_name', e.target.value)} />
            </div>
            <div>
              <div className="field-label">CURRENCY SYMBOL</div>
              <input className="field" placeholder="₹ / $ / £ / €" value={form.currency}
                onChange={e => set('currency', e.target.value)} style={{width:120}} />
            </div>
          </>}
          <div>
            <div className="field-label">PASSWORD</div>
            <input className="field" type="password" placeholder="••••••••" value={form.password}
              onChange={e => set('password', e.target.value)}
              onKeyDown={e => e.key==='Enter' && submit()} />
          </div>
        </div>

        {error && <div className="error-msg">{error}</div>}
        <button className="btn-primary" style={{width:'100%',marginTop:12}} onClick={submit} disabled={loading}>
          {loading ? 'Please wait…' : tab === 'login' ? 'Continue →' : 'Create Account →'}
        </button>
        <div style={{textAlign:'center',marginTop:12,fontSize:12,color:'var(--muted)'}}>
          {tab==='login'
            ? <span>No account? <a style={{color:'var(--accent)',cursor:'pointer'}} onClick={() => setTab('signup')}>Sign up free</a></span>
            : <span>Have an account? <a style={{color:'var(--accent)',cursor:'pointer'}} onClick={() => setTab('login')}>Log in</a></span>}
        </div>
      </div>
    </div>
  );
}
