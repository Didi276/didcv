import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Search, Zap, ExternalLink, Building2, Bookmark, SearchX } from 'lucide-react'
import Navbar from './Navbar'
import SEO from './SEO'
import { supabase } from './supabase'
import { CARNET_ENTREPRISES } from './carnetEntreprises'

function useWidth() {
  const [w, setW] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200)
  useEffect(() => {
    const fn = () => setW(window.innerWidth)
    window.addEventListener('resize', fn)
    return () => window.removeEventListener('resize', fn)
  }, [])
  return w
}

const PAR_PAGE = 60

// URL de candidature : la page carrière si on l'a, sinon une recherche web
// honnête vers la page de candidature spontanée de l'entreprise.
function lienPostuler(e) {
  if (e.url) return e.url
  return `https://www.google.com/search?q=${encodeURIComponent(e.nom + ' candidature spontanée carrières')}`
}

export default function CandidaturesSpontanees() {
  const w = useWidth()
  const isMobile = w < 900
  const [query, setQuery] = useState('')
  const [secteur, setSecteur] = useState('')
  const [limite, setLimite] = useState(PAR_PAGE)
  const [user, setUser] = useState(null)
  const [ajoutees, setAjoutees] = useState(new Set())

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data?.user || null)).catch(() => {})
  }, [])

  // Secteurs distincts pour le filtre
  const secteurs = useMemo(() => {
    const s = new Set()
    CARNET_ENTREPRISES.forEach(e => { if (e.secteur) s.add(e.secteur) })
    return [...s].sort((a, b) => a.localeCompare(b, 'fr'))
  }, [])

  const resultats = useMemo(() => {
    const q = query.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    return CARNET_ENTREPRISES.filter(e => {
      if (secteur && e.secteur !== secteur) return false
      if (!q) return true
      const nom = e.nom.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      return nom.includes(q) || (e.secteur || '').toLowerCase().includes(q)
    })
  }, [query, secteur])

  useEffect(() => { setLimite(PAR_PAGE) }, [query, secteur])

  const affichees = resultats.slice(0, limite)

  const genererCV = (e) => {
    const texte = [
      `Candidature spontanée — ${e.nom}`,
      e.secteur && `Secteur : ${e.secteur}`,
      '',
      `Candidature spontanée auprès de ${e.nom}. Mets en avant les compétences et expériences les plus pertinentes pour cette entreprise et son secteur.`,
    ].filter(Boolean).join('\n')
    sessionStorage.setItem('offre_prefill', JSON.stringify({
      titre: `Candidature spontanée`,
      entreprise: e.nom,
      url: e.url || '',
      texte,
    }))
    sessionStorage.setItem('offre_active', JSON.stringify({
      titre: 'Candidature spontanée',
      entreprise: e.nom,
      lieu: '',
      description: texte,
      url: e.url || '',
    }))
    window.location.href = '/generate?template=auto'
  }

  const postuler = async (e) => {
    if (user && !ajoutees.has(e.nom)) {
      setAjoutees(prev => new Set(prev).add(e.nom))
      supabase.from('candidatures').insert({
        user_id: user.id,
        titre: 'Candidature spontanée',
        entreprise: e.nom,
        lieu: '',
        url_offre: e.url || '',
        salaire: '',
        statut: 'a_postuler',
      }).then(() => {}, () => {})
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#fff', fontFamily: '"Satoshi","Inter",system-ui,sans-serif' }}>
      <SEO
        titre="Candidature spontanée — postule directement aux entreprises"
        description="Choisis une entreprise, génère un CV et une lettre adaptés, et postule spontanément directement sur sa page carrière. Des centaines d'entreprises dans ton carnet."
        url="https://did-job.com/candidatures-spontanees"
      />
      <Navbar currentPage="spontanees" />

      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: isMobile ? '84px 16px 40px' : '96px 40px 56px' }}>
        <div style={{ marginBottom: '8px', display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '12px', fontWeight: 700, letterSpacing: '0.4px', textTransform: 'uppercase', color: '#4338ca', background: '#eef2ff', border: '1px solid #c7d2fe', borderRadius: '999px', padding: '5px 12px' }}>
          <Zap size={13} /> Marché caché
        </div>
        <h1 style={{ fontSize: isMobile ? '30px' : '42px', fontWeight: 700, color: '#0a0a0f', letterSpacing: '-1px', margin: '12px 0 10px' }}>
          Candidatures spontanées
        </h1>
        <p style={{ fontSize: '16px', color: '#6b7280', lineHeight: '1.7', margin: '0 0 28px', maxWidth: '640px' }}>
          La plupart des postes ne sont jamais publiés. Choisis une entreprise, génère un CV adapté à elle, et postule spontanément directement sur sa page carrière. {CARNET_ENTREPRISES.length} entreprises dans ton carnet.
        </p>

        {/* Recherche + filtre secteur */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
          <div style={{ position: 'relative', flex: isMobile ? '1 1 100%' : '1 1 320px' }}>
            <Search size={16} color="#9ca3af" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
            <input value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Rechercher une entreprise..."
              style={{ width: '100%', boxSizing: 'border-box', padding: '12px 14px 12px 40px', borderRadius: '10px', border: '1px solid #e5e7eb', fontSize: '14px', fontFamily: 'inherit', outline: 'none' }} />
          </div>
          <select value={secteur} onChange={e => setSecteur(e.target.value)}
            style={{ padding: '12px 14px', borderRadius: '10px', border: '1px solid #e5e7eb', fontSize: '14px', fontFamily: 'inherit', background: '#fff', color: secteur ? '#111' : '#6b7280', cursor: 'pointer', maxWidth: '240px' }}>
            <option value="">Tous les secteurs</option>
            {secteurs.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          {(query || secteur) && (
            <button onClick={() => { setQuery(''); setSecteur('') }}
              style={{ padding: '12px 14px', borderRadius: '10px', border: 'none', background: 'none', color: '#9ca3af', fontSize: '13px', fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'underline' }}>
              Effacer
            </button>
          )}
        </div>

        <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '16px' }}>
          <strong style={{ color: '#111' }}>{resultats.length}</strong> entreprise{resultats.length > 1 ? 's' : ''}
        </div>

        {resultats.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 24px' }}>
            <SearchX size={32} color="#d1d5db" strokeWidth={1.5} style={{ marginBottom: '12px' }} />
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#111', margin: '0 0 6px' }}>Aucune entreprise trouvée</h3>
            <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>Essaie un autre nom ou un autre secteur</p>
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(300px, 1fr))', gap: '14px' }}>
              {affichees.map(e => {
                const ajoutee = ajoutees.has(e.nom)
                return (
                  <div key={e.nom} style={{ border: '1px solid #ececf0', borderRadius: '14px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                        <div style={{ width: '34px', height: '34px', borderRadius: '9px', background: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Building2 size={17} color="#4338ca" />
                        </div>
                        <div style={{ fontSize: '15px', fontWeight: 700, color: '#111', lineHeight: '1.25', wordBreak: 'break-word' }}>{e.nom}</div>
                      </div>
                      {e.secteur && <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '8px' }}>{e.secteur}</div>}
                    </div>
                    <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                      <button onClick={() => genererCV(e)}
                        style={{ flex: '1 1 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '9px 12px', background: '#0f0f1a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                        <Zap size={13} /> Générer mon CV
                      </button>
                      <a href={lienPostuler(e)} target="_blank" rel="noopener noreferrer" onClick={() => postuler(e)}
                        title={e.url ? 'Page carrière de l\'entreprise' : 'Rechercher la page de candidature'}
                        style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '9px 12px', background: ajoutee ? '#eef2ff' : '#4f46e5', color: ajoutee ? '#4338ca' : '#fff', border: '1px solid #4f46e5', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'none' }}>
                        {ajoutee ? <Bookmark size={13} /> : <ExternalLink size={13} />} {ajoutee ? 'Suivie' : 'Postuler'}
                      </a>
                    </div>
                  </div>
                )
              })}
            </div>

            {limite < resultats.length && (
              <div style={{ textAlign: 'center', marginTop: '28px' }}>
                <button onClick={() => setLimite(l => l + PAR_PAGE)}
                  style={{ padding: '12px 28px', borderRadius: '10px', border: '1px solid #e5e7eb', background: '#fff', color: '#374151', fontSize: '14px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                  Voir plus ({resultats.length - limite} restantes)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
