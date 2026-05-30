import { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';

export default function HistoryPage() {
  const { user } = useAuth();
  const cur = user?.currency || '₹';
  const [log, setLog] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAllowance()
      .then(data => setLog(data.log))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const typeLabel = { manual:'Manual update', split_paid:'Split returned', owe_paid:'Owe paid' };

  if (loading) return <div style={{color:'var(--muted)',padding:32}}>Loading…</div>;

  return (
    <>
      <div className="page-title">History</div>
      <div className="section-label">All allowance changes</div>
      <div className="card" style={{padding:'14px 18px'}}>
        {log.length === 0
          ? <div style={{color:'var(--muted)',fontSize:13}}>No history yet.</div>
          : log.map((l, i) => (
            <div key={i} style={{display:'flex',alignItems:'center',gap:10,padding:'9px 0',borderBottom:'1px solid var(--border)'}}>
              <div className={`update-icon ${l.amount>=0?'icon-up':'icon-down'}`}>{l.amount>=0?'↑':'↓'}</div>
              <div style={{flex:1}}>
                <div style={{fontSize:13,fontWeight:500}}>{typeLabel[l.change_type] || l.change_type}</div>
                <div style={{fontSize:11,color:'var(--muted)'}}>{l.note}</div>
              </div>
              <div style={{textAlign:'right'}}>
                <div className={l.amount>=0?'pos':'neg'} style={{fontWeight:600}}>
                  {l.amount>=0?'+':''}{cur}{Math.abs(l.amount).toLocaleString('en-IN',{minimumFractionDigits:2})}
                </div>
                <div style={{fontSize:11,color:'var(--muted)'}}>{new Date(l.created_at).toLocaleDateString()}</div>
              </div>
            </div>
          ))
        }
      </div>
    </>
  );
}
