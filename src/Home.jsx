import { useEffect, useState, useRef } from 'react'
import { supabase } from './supabase'
import SEO from './SEO'
import { CVTemplatePro, TEMPLATES_PRO_META } from './CVTemplatesPro'

function useWidth() {
  const [w, setW] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200)
  useEffect(() => {
    const fn = () => setW(window.innerWidth)
    window.addEventListener('resize', fn)
    return () => window.removeEventListener('resize', fn)
  }, [])
  return w
}

// Hook pour détecter quand un élément entre dans le viewport
function useInView(threshold = 0.15) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setInView(true); obs.disconnect() }
    }, { threshold })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  return [ref, inView]
}

const PAGE_CSS = `
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(28px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .step-row { border-top: 1px solid #ececf0; }
  .step-row:last-child { border-bottom: 1px solid #ececf0; }
  .step-num { transition: color 0.25s ease; }
  .step-title { transition: color 0.25s ease; }
  .step-row:hover .step-num { color: #4f46e5; }
  .step-row:hover .step-title { color: #000; }
  @keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
  .marquee-track { display: flex; gap: 14px; width: max-content; animation: marquee 48s linear infinite; }
  .marquee-wrap:hover .marquee-track { animation-play-state: paused; }
`

// Vraies entreprises suivies dans la base d'offres directes (extrait de entreprisesData)
const ENTREPRISES_VITRINE = [
  'Decathlon', 'Doctolib', 'Qonto', 'Alan', 'BlaBlaCar', 'Back Market', 'Deezer',
  'Ledger', 'Dataiku', 'Contentsquare', 'ManoMano', 'Spendesk', 'Ankorstore',
  'Accor', 'Thales', 'LVMH', 'Sanofi', 'AXA', 'Danone', 'Schneider Electric',
  'Michelin', 'Hermès', 'Veolia', 'Publicis Groupe',
]

// ── DOULEUR : les trois murs du candidat ──────────────────────
const DOULEURS = [
  { titre: 'Le filtre invisible', desc: "Avant même un recruteur, ta candidature passe souvent par un logiciel (ATS) qui écarte les CV mal structurés ou sans les bons mots-clés." },
  { titre: 'La boîte noire', desc: "Envoyée sur un jobboard, ta candidature se noie dans une pile et n'atteint presque jamais la personne qui décide vraiment." },
  { titre: "L'entretien à froid", desc: "Tu décroches enfin un rendez-vous, mais sans t'être entraîné une seule fois pour ce poste précis." },
]

// ── SOLUTION : ce que DidJob fait, mur par mur ────────────────
// (le 2e élément reçoit le compteur réel d'entreprises à l'affichage)
const SOLUTIONS = [
  { titre: "Un CV taillé pour l'offre", desc: "L'IA lit l'offre que tu vises et génère un CV calé sur ses mots-clés exacts, avec un score ATS mesuré en temps réel." },
  { titre: 'Les entreprises en direct', desc: "Des centaines d'entreprises qui recrutent en direct dans ta base. Tu postules sans passer par les jobboards." },
  { titre: "L'entretien, préparé", desc: "Un recruteur IA qui connaît le contexte exact de ton offre, disponible 24h/24, avec un retour question par question." },
  { titre: 'Tout au même endroit', desc: "Offres, CV, lettre de motivation, suivi des candidatures et formations réunis dans un seul outil." },
]

const ETAPES = [
  { n: '01', titre: "Tu colles l'offre d'emploi", desc: "Le texte complet, copié depuis n'importe quel site d'emploi." },
  { n: '02', titre: "L'IA génère ton CV et ta lettre", desc: "Adaptés aux mots-clés de l'offre, prêts en 30 secondes." },
  { n: '03', titre: 'Tu télécharges et tu postules', desc: 'Un PDF propre, optimisé pour passer les filtres ATS.' },
]

// 8 templates Pro variés (recommandés en priorité, styles bien différents)
// pour la vitrine de la home — la galerie complète (77 modèles) est sur /templates
const TEMPLATES_CAROUSEL = ['meridien', 'sobre', 'impulsion', 'colonne', 'archive', 'chiffre', 'essentiel', 'clarte']

const CAROUSEL_DEMO_CV = {
  prenom: 'Camille', nom: 'Moreau', titre: 'Responsable Marketing Digital',
  email: 'camille.moreau@email.com', telephone: '06 12 34 56 78', ville: 'Lyon',
  linkedin: 'linkedin.com/in/camillemoreau', photo: null,
  accroche: "Responsable marketing digital avec 8 ans d'expérience dans la croissance de marques B2C. Spécialisée en acquisition payante et stratégie de contenu.",
  experiences: [
    { poste: 'Responsable Marketing Digital', entreprise: 'Groupe Altitude', lieu: 'Lyon', periode: '2021 - Présent',
      missions: ['Pilotage du budget acquisition de 500K€ avec un ROAS de 4,2', 'Croissance du trafic organique de 180% en 18 mois', 'Management d\'une équipe de 5 personnes'] },
    { poste: 'Chargée de Marketing', entreprise: 'Novaris', lieu: 'Paris', periode: '2018 - 2021',
      missions: ['Lancement de 3 campagnes nationales multi-canal', 'Refonte complète de la stratégie éditoriale'] },
  ],
  formations: [
    { diplome: 'Master Marketing Digital', etablissement: 'EM Lyon', periode: '2016 - 2018', mention: 'Mention Bien' },
    { diplome: 'Licence Économie-Gestion', etablissement: 'Université Lyon 2', periode: '2013 - 2016' },
  ],
  competences: ['Google Ads', 'SEO/SEA', 'Analytics', 'HubSpot', 'Content Strategy', 'A/B Testing'],
  langues: [{ langue: 'Français', niveau: 'Langue maternelle' }, { langue: 'Anglais', niveau: 'Courant (C1)' }],
  certifications: [{ titre: 'Google Analytics 4', organisme: 'Google', annee: '2024' }],
  centres_interet: ['Course à pied', 'Photographie', 'Cuisine'],
}

// ── PREUVE SOCIALE ────────────────────────────────────────────
// Témoignages RÉELS uniquement. Laisse ce tableau vide tant que tu n'as
// pas de vrais avis : la section ne s'affiche pas. Dès que tu ajoutes un
// objet { texte, prenom, ville, poste }, le bloc témoignages apparaît
// automatiquement sur la page. N'invente jamais d'avis ici.
const TEMOIGNAGES = [
  // { texte: "En deux jours j'avais trois réponses.", prenom: 'Julie', ville: 'Nantes', poste: 'Assistante RH' },
]

const FOOTER_LINKS = [
  ['Templates', '#templates'],
  ['Formations', '/formations'],
  ['Entretien', '/entretien'],
  ['Blog', '/blog'],
  ['Guides métier', '/guides'],
  ['Espace Recruteurs', '/recruteurs/inscription'],
  ['À propos', '/about'],
  ['Contact', '/contact'],
  ['Confidentialité', '/privacy'],
  ['CGU', '/cgu'],
  ['Mentions légales', '/mentions-legales'],
]

export default function Home() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const w = useWidth()
  const isMobile = w < 768
  const [painRef, painInView] = useInView()
  const [solRef, solInView] = useInView()
  const [howRef, howInView] = useInView()
  const [templatesRef, templatesInView] = useInView()
  const [proofRef, proofInView] = useInView()
  const [offerRef, offerInView] = useInView()
  const [formationsRef, formationsInView] = useInView()
  const [stats, setStats] = useState({})

  useEffect(() => {
    fetch('/api/stats')
      .then(r => r.json())
      .then(setStats)
      .catch(() => {})
  }, [])

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) window.location.href = '/dashboard'
    }
    checkUser()

    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const sectionPad = isMobile ? '64px 20px' : '96px 48px'
  const diffPad = isMobile ? '64px 20px' : '120px 48px'
  const navLinks = [['#how', 'Comment ça marche'], ['#templates', 'Templates'], ['#offre', 'Offre'], ['/formations', 'Formations']]

  const nbEntreprises = stats.entreprises ? stats.entreprises.toLocaleString('fr-FR') : null
  const nbDirectes = stats.directes ? stats.directes.toLocaleString('fr-FR') : null

  const reveal = (inView) => ({
    opacity: inView ? 1 : 0,
    transform: inView ? 'translateY(0)' : 'translateY(24px)',
    transition: 'opacity 0.7s ease, transform 0.7s ease',
  })

  return (
    <div style={{ fontFamily: '"Satoshi","Inter",system-ui,sans-serif', color: '#111', background: '#fff', minHeight: '100vh' }}>
      <SEO
        titre="Le CV qui passe les filtres ATS, en 30 secondes"
        description="DidJob génère un CV optimisé pour les filtres ATS à partir de l'offre que tu vises, te connecte aux entreprises qui recrutent en direct et t'entraîne aux entretiens. Tout au même endroit. Gratuit pour commencer."
        url="https://did-job.com"
      />
      <style>{PAGE_CSS}</style>

      {/* ─── NAVIGATION ─────────────────────────────────────── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: scrolled ? 'rgba(255,255,255,0.95)' : 'transparent',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        borderBottom: scrolled ? '1px solid #f0f0f0' : '1px solid transparent',
        transition: 'background 0.2s, border-color 0.2s',
        padding: isMobile ? '0 20px' : '0 48px', height: '64px',
        display: 'flex', alignItems: 'center', gap: '32px'
      }}>
        <a href="/" style={{ fontWeight: '700', fontSize: '18px', textDecoration: 'none', color: scrolled ? '#111' : '#fff', letterSpacing: '-0.3px', marginRight: isMobile ? 'auto' : '16px', transition: 'color 0.2s' }}>
          DidJob
        </a>
        {!isMobile && (
          <div style={{ display: 'flex', gap: '28px', flex: 1 }}>
            {navLinks.map(([href, label]) => (
              <a key={href} href={href} style={{ fontSize: '14px', color: scrolled ? '#555' : 'rgba(255,255,255,0.75)', textDecoration: 'none', fontWeight: '500', transition: 'color 0.2s' }}
                onMouseEnter={e => e.target.style.color = scrolled ? '#111' : '#fff'}
                onMouseLeave={e => e.target.style.color = scrolled ? '#555' : 'rgba(255,255,255,0.75)'}>
                {label}
              </a>
            ))}
          </div>
        )}
        {!isMobile && (
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <a href="/auth" style={{ fontSize: '14px', color: scrolled ? '#555' : 'rgba(255,255,255,0.75)', textDecoration: 'none', fontWeight: '500', padding: '8px 16px', transition: 'color 0.2s' }}>
              Se connecter
            </a>
            <a href="/auth" style={{
              fontSize: '14px', fontWeight: '600', textDecoration: 'none',
              background: '#4f46e5', color: '#fff', padding: '9px 20px',
              borderRadius: '10px', letterSpacing: '-0.2px'
            }}>
              Créer mon CV gratuitement
            </a>
          </div>
        )}
        {isMobile && (
          <button onClick={() => setMenuOpen(!menuOpen)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <div style={{ width: '22px', height: '2px', background: scrolled ? '#111' : '#fff', borderRadius: '2px', transition: 'transform 0.2s, background 0.2s', transform: menuOpen ? 'rotate(45deg) translate(5px, 5px)' : 'none' }} />
            <div style={{ width: '22px', height: '2px', background: scrolled ? '#111' : '#fff', borderRadius: '2px', opacity: menuOpen ? 0 : 1, transition: 'opacity 0.2s, background 0.2s' }} />
            <div style={{ width: '22px', height: '2px', background: scrolled ? '#111' : '#fff', borderRadius: '2px', transition: 'transform 0.2s, background 0.2s', transform: menuOpen ? 'rotate(-45deg) translate(5px, -5px)' : 'none' }} />
          </button>
        )}
      </nav>

      {/* Menu mobile */}
      {isMobile && menuOpen && (
        <div style={{ position: 'fixed', top: '64px', left: 0, right: 0, zIndex: 99, background: '#fff', borderBottom: '1px solid #f0f0f0', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', padding: '8px 0' }}>
          {navLinks.map(([href, label]) => (
            <a key={href} href={href} onClick={() => setMenuOpen(false)}
              style={{ display: 'block', padding: '14px 20px', fontSize: '15px', fontWeight: '500', color: '#374151', textDecoration: 'none' }}>
              {label}
            </a>
          ))}
          <div style={{ padding: '12px 20px', display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid #f0f0f0', marginTop: '4px', paddingTop: '16px' }}>
            <a href="/auth" style={{ fontSize: '14px', color: '#555', textDecoration: 'none', fontWeight: '500', textAlign: 'center', padding: '10px' }}>
              Se connecter
            </a>
            <a href="/auth" style={{
              fontSize: '14px', fontWeight: '600', textDecoration: 'none', textAlign: 'center',
              background: '#4f46e5', color: '#fff', padding: '12px',
              borderRadius: '10px', letterSpacing: '-0.2px'
            }}>
              Créer mon CV gratuitement
            </a>
          </div>
        </div>
      )}

      {/* ─── HERO ───────────────────────────────────────────── */}
      <div style={{ position: 'relative', background: '#0a0a0f', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          width: '600px', height: '300px', maxWidth: '100vw',
          background: 'radial-gradient(circle, #4f46e520 0%, transparent 70%)',
          pointerEvents: 'none', zIndex: 0,
        }} />
        <div style={{
          position: 'relative', zIndex: 1, maxWidth: '820px', margin: '0 auto', textAlign: 'center',
          padding: isMobile ? '96px 20px 72px' : '160px 48px 120px',
          animation: 'fadeUp 0.7s ease both',
        }}>
          <h1 style={{ fontSize: isMobile ? '40px' : '76px', fontWeight: '700', color: '#fff', lineHeight: '1.05', letterSpacing: isMobile ? '-1px' : '-2.5px', margin: '0 0 24px' }}>
            Décroche l'entretien.<br />On s'occupe du CV.
          </h1>
          <p style={{ fontSize: '20px', color: '#a1a1aa', margin: '0 0 40px', lineHeight: '1.6', maxWidth: '560px', marginLeft: 'auto', marginRight: 'auto' }}>
            Colle l'offre qui t'intéresse. L'IA génère un CV optimisé pour franchir les filtres ATS en 30 secondes. Gratuit, sans carte.
          </p>
          <a href="/auth" style={{
            display: 'inline-block', fontWeight: '700', textDecoration: 'none', fontSize: '16px',
            background: '#4f46e5', color: '#fff', padding: '18px 40px', borderRadius: '14px',
            letterSpacing: '-0.2px',
          }}>
            Créer mon CV gratuitement
          </a>
          <div style={{ display: 'flex', gap: '32px', justifyContent: 'center', marginTop: '40px', flexWrap: 'wrap' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 700, color: '#ffffff' }}>
                {nbDirectes ? `${nbDirectes}+` : '—'}
              </div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>
                offres directes
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 700, color: '#ffffff' }}>
                {nbEntreprises ? `${nbEntreprises}+` : '—'}
              </div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>
                entreprises qui recrutent
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 700, color: '#ffffff' }}>Chaque jour</div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>
                nouvelles offres
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 700, color: '#ffffff' }}>77</div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>
                modèles de CV
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Transition hero -> section suivante */}
      <div style={{ height: '160px', background: 'linear-gradient(to bottom, #0a0a0f, #ffffff)' }} />

      {/* ─── BANDE ENTREPRISES RÉELLES ───────────────────────── */}
      <section style={{ padding: isMobile ? '8px 0 40px' : '8px 0 56px', overflow: 'hidden' }}>
        <p style={{ textAlign: 'center', fontSize: '13px', fontWeight: 600, letterSpacing: '0.4px', textTransform: 'uppercase', color: '#9ca3af', margin: '0 0 24px', padding: '0 20px' }}>
          On suit en direct les recrutements de centaines d'entreprises
        </p>
        <div className="marquee-wrap" style={{ position: 'relative', WebkitMaskImage: 'linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)', maskImage: 'linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)' }}>
          <div className="marquee-track">
            {[...ENTREPRISES_VITRINE, ...ENTREPRISES_VITRINE].map((nom, i) => (
              <span key={i} style={{
                flexShrink: 0, fontSize: '15px', fontWeight: 700, color: '#52525b',
                background: '#f4f4f7', border: '1px solid #ececf0', borderRadius: '10px',
                padding: '10px 18px', whiteSpace: 'nowrap',
              }}>
                {nom}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ─── DOULEUR : les trois murs ────────────────────────── */}
      <section ref={painRef} style={{ padding: diffPad, ...reveal(painInView) }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <p style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase', color: '#4f46e5', margin: '0 0 16px' }}>
            Le vrai problème
          </p>
          <h2 style={{ fontSize: isMobile ? '32px' : '52px', fontWeight: '700', letterSpacing: '-1.5px', margin: '0 0 24px', color: '#0a0a0f', textAlign: 'left' }}>
            Chercher un emploi, c'est se heurter à trois murs.
          </h2>
          <p style={{ fontSize: '17px', color: '#6b7280', margin: '0 0 48px', lineHeight: '1.7', maxWidth: '560px' }}>
            Le talent ne suffit pas. Entre toi et le poste, il y a trois obstacles invisibles qui éliminent la plupart des candidatures.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: isMobile ? '28px' : '32px' }}>
            {DOULEURS.map((d, i) => (
              <div key={d.titre} style={{
                background: '#faf7f7', border: '1px solid #f0eaea', borderRadius: '16px',
                padding: '28px 24px',
              }}>
                <div style={{ fontSize: '28px', marginBottom: '12px' }} aria-hidden>
                  {['🚫', '📭', '😰'][i]}
                </div>
                <h3 style={{ fontSize: '19px', fontWeight: '700', color: '#18181b', margin: '0 0 8px' }}>
                  {d.titre}
                </h3>
                <p style={{ fontSize: '15px', color: '#6b7280', margin: 0, lineHeight: '1.65' }}>
                  {d.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SOLUTION : DidJob abat les trois murs ───────────── */}
      <section ref={solRef} style={{ padding: diffPad, paddingTop: 0, ...reveal(solInView) }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <p style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase', color: '#4f46e5', margin: '0 0 16px' }}>
            La solution
          </p>
          <h2 style={{ fontSize: isMobile ? '32px' : '52px', fontWeight: '700', letterSpacing: '-1.5px', margin: '0 0 56px', color: '#0a0a0f', textAlign: 'left' }}>
            DidJob abat les trois murs.
          </h2>
          <div>
            {SOLUTIONS.map((d, i) => {
              const desc = (i === 1 && nbEntreprises)
                ? `${nbEntreprises} entreprises qui recrutent en direct dans ta base. Tu postules sans passer par les jobboards.`
                : d.desc
              return (
                <div key={d.titre} className="step-row" style={{
                  display: 'flex', flexDirection: isMobile ? 'column' : 'row',
                  alignItems: isMobile ? 'flex-start' : 'baseline', gap: isMobile ? '10px' : '40px',
                  padding: isMobile ? '28px 0' : '36px 0',
                }}>
                  <div className="step-num" style={{ fontSize: isMobile ? '40px' : '64px', fontWeight: '700', color: '#eceaff', width: isMobile ? 'auto' : '100px', flexShrink: 0, lineHeight: 1 }}>
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  <h3 className="step-title" style={{ fontSize: '23px', fontWeight: '700', color: '#18181b', margin: 0, minWidth: isMobile ? 'auto' : '300px', flexShrink: 0 }}>
                    {d.titre}
                  </h3>
                  <p style={{ fontSize: '16px', color: '#6b7280', margin: 0, lineHeight: '1.7', maxWidth: '440px' }}>
                    {desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ─── COMMENT ÇA MARCHE ───────────────────────────────── */}
      <section id="how" ref={howRef} style={{ background: '#0a0a0f', padding: sectionPad, ...reveal(howInView) }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: isMobile ? '32px' : '52px', fontWeight: '700', letterSpacing: '-1.5px', margin: '0 0 64px', color: '#fff' }}>
            Trois étapes, trente secondes.
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: '48px' }}>
            {ETAPES.map(s => (
              <div key={s.n} style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', top: '-36px', left: '50%', transform: 'translateX(-50%)', fontSize: '140px', fontWeight: '700', color: 'rgba(255,255,255,0.05)', lineHeight: 1, zIndex: 0, userSelect: 'none' }}>
                  {s.n}
                </div>
                <div style={{ position: 'relative', zIndex: 1, paddingTop: '56px' }}>
                  <h3 style={{ fontSize: '20px', fontWeight: '700', margin: '0 0 10px', color: '#fff' }}>{s.titre}</h3>
                  <p style={{ fontSize: '15px', color: '#a1a1aa', margin: 0, lineHeight: '1.6' }}>{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── TEMPLATES ───────────────────────────────────────── */}
      <section id="templates" ref={templatesRef} style={{ padding: `${sectionPad.split(' ')[0]} 0`, ...reveal(templatesInView) }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: isMobile ? '0 20px' : '0 48px' }}>
          <h2 style={{ fontSize: isMobile ? '32px' : '52px', fontWeight: '700', letterSpacing: '-1.5px', margin: '0 0 12px', color: '#0a0a0f', textAlign: 'left' }}>
            77 modèles, tous optimisés ATS.
          </h2>
          <p style={{ fontSize: '17px', color: '#6b7280', margin: '0 0 40px', lineHeight: '1.7', maxWidth: '560px' }}>
            Du plus sobre au plus graphique. Chaque modèle reste lisible par les logiciels de recrutement.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '16px', overflowX: 'auto', padding: isMobile ? '0 20px 12px' : '0 48px 12px' }}>
          {TEMPLATES_CAROUSEL.map(id => {
            const meta = TEMPLATES_PRO_META[id]
            return (
              <a key={id} href="/auth" style={{ textDecoration: 'none', flexShrink: 0 }}>
                <div style={{ width: '180px', borderRadius: '12px', overflow: 'hidden', background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', transition: 'box-shadow 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'}
                  onMouseLeave={e => e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)'}>
                  <div style={{ width: '180px', height: '230px', overflow: 'hidden', position: 'relative', background: '#fafafa' }}>
                    <div style={{
                      position: 'absolute', top: 0, left: 0, width: '794px', height: '1123px',
                      transform: 'scale(0.2267)', transformOrigin: 'top left',
                      pointerEvents: 'none', userSelect: 'none',
                    }}>
                      <CVTemplatePro cvData={CAROUSEL_DEMO_CV} template={id} color={meta.couleurDefaut} />
                    </div>
                  </div>
                  <div style={{ padding: '10px 14px', fontSize: '12px', fontWeight: '600', color: '#374151' }}>{meta.nom}</div>
                </div>
              </a>
            )
          })}
          <a href="/templates" style={{ textDecoration: 'none', flexShrink: 0 }}>
            <div style={{ width: '180px', height: '270px', borderRadius: '12px', background: '#f8f9ff', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 16px', transition: 'box-shadow 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)'}>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#4f46e5' }}>+69</div>
              <div style={{ fontSize: '13px', fontWeight: '700', color: '#4338ca', marginTop: '6px' }}>Voir tous les modèles</div>
            </div>
          </a>
        </div>
      </section>

      {/* ─── PREUVE ──────────────────────────────────────────── */}
      <section ref={proofRef} style={{ background: '#f7f7fb', padding: sectionPad, ...reveal(proofInView) }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h2 style={{ fontSize: isMobile ? '30px' : '46px', fontWeight: '700', letterSpacing: '-1.3px', margin: '0 0 48px', color: '#0a0a0f', textAlign: isMobile ? 'left' : 'center' }}>
            Une vraie base, mise à jour chaque jour.
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(4, 1fr)', gap: isMobile ? '20px' : '24px' }}>
            {[
              [nbEntreprises ? `${nbEntreprises}+` : '—', 'entreprises qui recrutent en direct'],
              [nbDirectes ? `${nbDirectes}+` : '—', 'offres accessibles sans jobboard'],
              ['77', 'modèles de CV optimisés ATS'],
              ['24h/24', 'entraînement aux entretiens'],
            ].map(([chiffre, label], i) => (
              <div key={i} style={{ background: '#fff', border: '1px solid #ececf3', borderRadius: '16px', padding: '28px 20px', textAlign: 'center' }}>
                <div style={{ fontSize: isMobile ? '30px' : '40px', fontWeight: 700, color: '#4f46e5', letterSpacing: '-1px', lineHeight: 1 }}>{chiffre}</div>
                <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '10px', lineHeight: '1.5' }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Avant / Après score ATS — exemple de ce que fait l'optimisation */}
          <div style={{
            marginTop: '40px', background: '#fff', border: '1px solid #ececf3', borderRadius: '20px',
            padding: isMobile ? '28px 22px' : '40px', display: 'flex', flexDirection: isMobile ? 'column' : 'row',
            alignItems: 'center', gap: isMobile ? '28px' : '48px',
          }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '0.4px', textTransform: 'uppercase', color: '#9ca3af', marginBottom: '10px' }}>
                Exemple
              </div>
              <h3 style={{ fontSize: isMobile ? '22px' : '26px', fontWeight: 700, color: '#18181b', margin: '0 0 10px', letterSpacing: '-0.5px' }}>
                Le même CV, optimisé pour l'offre.
              </h3>
              <p style={{ fontSize: '15px', color: '#6b7280', margin: 0, lineHeight: '1.65' }}>
                DidJob mesure ton score ATS et réécrit ton CV sur les mots-clés de l'offre que tu vises. Voici l'effet de l'optimisation sur un CV type.
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '14px' : '20px', flexShrink: 0 }}>
              {(() => {
                const gauge = (label, val, col, bg) => (
                  <div style={{ textAlign: 'center' }}>
                    <div style={{
                      width: isMobile ? '90px' : '108px', height: isMobile ? '90px' : '108px', borderRadius: '50%',
                      background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      border: `3px solid ${col}`,
                    }}>
                      <span style={{ fontSize: isMobile ? '30px' : '36px', fontWeight: 700, color: col, letterSpacing: '-1px' }}>{val}</span>
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#71717a', marginTop: '10px' }}>{label}</div>
                  </div>
                )
                return (
                  <>
                    {gauge('Avant', 54, '#9ca3af', '#f4f4f7')}
                    <div style={{ fontSize: '26px', color: '#d4d4d8', fontWeight: 700, paddingBottom: '22px' }} aria-hidden>→</div>
                    {gauge('Après', 92, '#4f46e5', '#eef2ff')}
                  </>
                )
              })()}
            </div>
          </div>

          {TEMOIGNAGES.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: '20px', marginTop: '40px' }}>
              {TEMOIGNAGES.map((t, i) => (
                <div key={i} style={{ background: '#fff', border: '1px solid #ececf3', borderRadius: '16px', padding: '24px' }}>
                  <p style={{ fontSize: '15px', color: '#27272a', margin: '0 0 16px', lineHeight: '1.65' }}>« {t.texte} »</p>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#18181b' }}>{t.prenom}{t.ville ? `, ${t.ville}` : ''}</div>
                  {t.poste && <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '2px' }}>{t.poste}</div>}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ─── OFFRE / PRIX ────────────────────────────────────── */}
      <section id="offre" ref={offerRef} style={{ background: '#0a0a0f', padding: sectionPad, ...reveal(offerInView) }}>
        <div style={{ maxWidth: '720px', margin: '0 auto', textAlign: 'center' }}>
          <p style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase', color: '#818cf8', margin: '0 0 16px' }}>
            L'offre
          </p>
          <h2 style={{ fontSize: isMobile ? '32px' : '50px', fontWeight: '700', letterSpacing: '-1.5px', margin: '0 0 20px', color: '#fff' }}>
            Tout compris. 100% gratuit.
          </h2>
          <p style={{ fontSize: '18px', color: '#a1a1aa', margin: '0 0 40px', lineHeight: '1.7' }}>
            Là où ces outils sont souvent vendus séparément et par abonnement, DidJob réunit la génération de CV, les lettres, les offres, l'entraînement aux entretiens et les formations au même endroit. Sans abonnement, sans carte bancaire.
          </p>
          <div style={{ background: '#111119', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: isMobile ? '28px 22px' : '40px', textAlign: 'left', maxWidth: '460px', margin: '0 auto' }}>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#818cf8', letterSpacing: '0.3px', textTransform: 'uppercase', marginBottom: '8px' }}>Accès complet</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '24px' }}>
              <span style={{ fontSize: '48px', fontWeight: 700, color: '#fff', letterSpacing: '-1.5px' }}>Gratuit</span>
              <span style={{ fontSize: '15px', color: '#71717a' }}>tout, sans carte</span>
            </div>
            {[
              'Génération de CV optimisé ATS',
              'Lettre de motivation adaptée à l\'offre',
              'Score ATS mesuré en temps réel',
              'Accès aux offres et aux entreprises qui recrutent',
              'Entraînement aux entretiens avec un recruteur IA',
              'Formations choisies selon ton métier',
            ].map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '7px 0' }}>
                <span style={{ color: '#4f46e5', fontWeight: 700, flexShrink: 0 }}>✓</span>
                <span style={{ fontSize: '15px', color: '#d4d4d8', lineHeight: '1.5' }}>{f}</span>
              </div>
            ))}
            <a href="/auth" style={{
              display: 'block', textAlign: 'center', marginTop: '28px',
              fontWeight: '700', textDecoration: 'none', fontSize: '16px',
              background: '#4f46e5', color: '#fff', padding: '16px', borderRadius: '14px',
            }}>
              Créer mon CV gratuitement
            </a>
          </div>
        </div>
      </section>

      {/* ─── FORMATIONS ET ENTRETIEN ─────────────────────────── */}
      <section ref={formationsRef} style={{ ...reveal(formationsInView) }}>
        <div style={{ background: '#4f46e5', padding: sectionPad }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <h2 style={{ fontSize: isMobile ? '30px' : '40px', fontWeight: '700', letterSpacing: '-1px', color: '#fff', margin: '0 0 16px' }}>
              Formations.
            </h2>
            <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.8)', margin: '0 0 28px', lineHeight: '1.7', maxWidth: '520px' }}>
              Excel, IA, communication, data... Des formations gratuites choisies selon ton métier, directement depuis ton profil.
            </p>
            <a href="/formations" style={{ display: 'inline-block', fontSize: '15px', fontWeight: '700', color: '#4f46e5', background: '#fff', padding: '14px 28px', borderRadius: '14px', textDecoration: 'none' }}>
              Explorer les formations
            </a>
          </div>
        </div>
        <div style={{ background: '#0f0f1a', padding: sectionPad }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <h2 style={{ fontSize: isMobile ? '30px' : '40px', fontWeight: '700', letterSpacing: '-1px', color: '#fff', margin: '0 0 16px' }}>
              Entretien IA.
            </h2>
            <p style={{ fontSize: '16px', color: '#a1a1aa', margin: '0 0 28px', lineHeight: '1.7', maxWidth: '520px' }}>
              Un recruteur IA qui connaît le contexte exact de ton offre. Feedback question par question, sans jugement.
            </p>
            <a href="/entretien" style={{ display: 'inline-block', fontSize: '15px', fontWeight: '700', color: '#0f0f1a', background: '#fff', padding: '14px 28px', borderRadius: '14px', textDecoration: 'none' }}>
              S'entraîner maintenant
            </a>
          </div>
        </div>
      </section>

      {/* ─── CTA RECRUTEURS ─────────────────────────────────── */}
      <section style={{ background: '#0a0a0f', padding: '80px 24px' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{
            color: '#ffffff',
            fontSize: '36px',
            fontFamily: '"Clash Display","Satoshi","Inter",system-ui,sans-serif',
            fontWeight: '700',
            marginBottom: '16px',
          }}>
            Vous recrutez ?
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '18px', marginBottom: '32px', lineHeight: '1.7' }}>
            Accédez à notre base de candidats qualifiés et publiez vos offres
            directement sur DidJob. Gratuit pendant la phase de lancement.
          </p>
          <a href="/recruteur/inscription" style={{
            display: 'inline-block',
            background: '#6366f1',
            color: '#ffffff',
            padding: '16px 32px',
            borderRadius: '10px',
            textDecoration: 'none',
            fontWeight: '600',
            fontSize: '16px',
          }}>
            Demander l'accès recruteur →
          </a>
        </div>
      </section>

      {/* ─── FOOTER ──────────────────────────────────────────── */}
      <footer style={{ background: '#0a0a0f', padding: isMobile ? '56px 20px 28px' : '80px 48px 32px' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{ fontWeight: '700', fontSize: '20px', color: '#fff', letterSpacing: '-0.3px', marginBottom: '10px' }}>
            DidJob
          </div>
          <p style={{ fontSize: '13px', color: '#71717a', margin: '0 0 32px' }}>
            Le compagnon de ta recherche d'emploi.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: isMobile ? '12px 20px' : '28px', marginBottom: '32px' }}>
            {FOOTER_LINKS.map(([label, href]) => (
              <a key={label} href={href} style={{ fontSize: '13px', color: '#a1a1aa', textDecoration: 'none' }}>{label}</a>
            ))}
          </div>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '20px', fontSize: '11px', color: '#52525b' }}>
            © 2026 DidJob. Tous droits réservés.
          </div>
        </div>
      </footer>
    </div>
  )
}
