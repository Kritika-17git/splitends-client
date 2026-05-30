import { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';

function initials(u) {
  return (u||'').split(/[\s_]/).map(w=>w[0]||'').join('').toUpperCase().slice(0,2);
}

export default function PeoplePage() {
  const { user } = useAuth();
  const cur = user?.currency || '₹';
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getPeople()
      .then(setPeople)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{color:'var(--muted)',padding:32}}>Loading…</div>;

  return (
    <>
      <div className="page-title">People</div>
      <div className="section-label">Ranked by activity</div>
      <div className="card" style={{padding:'14px 18px'}}>
        {people.length === 0
          ? <div style={{color:'var(--muted)',fontSize:13}}>No connections yet — create a split to get started.</div>
          : people.map((p, i) => (
            <div className="person-row" key={p.username}>
              <div style={{color:'var(--muted)',fontFamily:'Syne',fontWeight:800,fontSize:13,width:20}}>#{i+1}</div>
              <div className={`p-av av${i%4}`}>{initials(p.display_name)}</div>
              <div style={{flex:1}}>
                <div style={{fontWeight:600,fontSize:13}}>{p.display_name}</div>
                <div style={{fontSize:11,color:'var(--muted)'}}>@{p.username} · {p.transaction_count} transactions</div>
              </div>
              <div>
                {p.net > 0 && <div className="pos" style={{fontSize:12,fontWeight:600}}>they owe {cur}{p.net.toFixed(2)}</div>}
                {p.net < 0 && <div className="neg" style={{fontSize:12,fontWeight:600}}>you owe {cur}{Math.abs(p.net).toFixed(2)}</div>}
                {p.net === 0 && <div style={{fontSize:12,color:'var(--muted)'}}>settled ✓</div>}
              </div>
            </div>
          ))
        }
      </div>
    </>
  );
}
