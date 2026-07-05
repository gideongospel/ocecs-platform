import { useState, useEffect } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useScores } from '../../hooks/useScores'
import { supabase, CLASS_SUBJECTS, PERF_AREAS, gradeInfo } from '../../lib/supabase'
import { LOGO_B64 } from '../../lib/logo'
import { GradeTag } from '../../components/shared/UI'
import { ArrowLeft, Printer } from 'lucide-react'

export default function PrintReportPage() {
  const { studentId } = useParams()
  const [params]      = useSearchParams()
  const cls           = params.get('cls') || ''
  const navigate      = useNavigate()
  const { session }   = useAuth()

  const [student, setStudent] = useState(null)
  const [flags, setFlags]     = useState({})
  const { scores, remarks, getPerfFlags } = useScores(studentId)

  const subjs = CLASS_SUBJECTS[cls] || []
  const teacher = session?.teacher

  useEffect(() => {
    supabase.from('students').select('*').eq('id', studentId).single()
      .then(({ data }) => setStudent(data))
    getPerfFlags().then(setFlags)
  }, [studentId])

  const rows = subjs.map(sub => {
    const sc = scores[sub]
    return {
      sub,
      total:  sc?.total   ?? null,
      gi:     gradeInfo(sc?.total ?? null),
      remark: sc?.teacher_remark || '',
    }
  })
  const filled = rows.filter(r => r.total !== null)
  const avg    = filled.length === subjs.length
    ? Math.round(filled.reduce((a,r) => a + r.total, 0) / filled.length)
    : null
  const agi = gradeInfo(avg)

  // Improvement areas
  const improvements = []
  subjs.forEach(sub => {
    ;(PERF_AREAS[sub] || []).forEach(a => {
      if ((flags[sub] || {})[a.key]) improvements.push({ sub, area: a.label, tip: a.tip })
    })
  })

  const date = new Date().toLocaleDateString('en-GB', { day:'numeric', month:'long', year:'numeric' })

  return (
    <div>
      {/* Controls — hidden when printing */}
      <div className="no-print flex items-center gap-3 p-4 bg-white border-b border-gray-200 sticky top-0 z-10">
        <button className="btn btn-sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={14}/>Back
        </button>
        <button className="btn btn-primary btn-sm" onClick={() => window.print()}>
          <Printer size={14}/>Print / Save PDF
        </button>
        <span className="text-xs text-gray-400 ml-auto">Use browser Print → Save as PDF for best results</span>
      </div>

      {/* Report */}
      <div className="p-6 max-w-2xl mx-auto" id="print-area">

        {/* Letterhead */}
        <div className="flex items-start justify-between border-b-4 pb-4 mb-5" style={{borderColor:'#007B83'}}>
          <div className="flex items-center gap-4">
            <img src={LOGO_B64} alt="OCECS" className="w-16 h-16 object-contain"/>
            <div>
              <div className="text-xl font-bold font-display" style={{color:'#007B83'}}>
                Okesanjo Continuing Education
              </div>
              <div className="text-sm text-gray-600">&amp; Community Support (OCECS)</div>
              <div className="text-xs text-gray-400">Itoko, Abeokuta, Ogun State · Digital Learning Centre</div>
            </div>
          </div>
          <div className="text-right">
            <div className="font-bold font-display text-base" style={{color:'#007B83'}}>Academic Report</div>
            <div className="text-xs text-gray-400">{date}</div>
          </div>
        </div>

        {/* Student + Teacher identity */}
        <div className="flex items-start gap-5 mb-5 p-4 rounded-xl border" style={{background:'#f8fdfd',borderColor:'#B2E0E3'}}>
          {/* Student portrait */}
          <div className="flex flex-col items-center gap-1 flex-shrink-0">
            <div style={{width:110,height:135,borderRadius:12,overflow:'hidden',border:'2.5px solid #007B83',background:'#E8F7F8',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
              {student?.photo_url
                ? <img src={student.photo_url} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
                : <div style={{textAlign:'center',color:'#B2E0E3',fontSize:11,padding:'0 8px'}}>
                    <div style={{fontSize:32}}>👤</div>No photo
                  </div>}
            </div>
            <div style={{fontSize:10,fontWeight:700,color:'#007B83',textTransform:'uppercase',letterSpacing:.5}}>Student</div>
          </div>

          {/* Student details */}
          <div className="flex-1 min-w-0">
            <div className="font-bold font-display text-xl mb-2" style={{color:'#007B83'}}>{student?.name}</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
              {[
                ['Admission No.',student?.adm_no],
                ['Class', cls],
                ['Term', student?.term],
                ['Session', student?.session],
                student?.gender ? ['Gender', student?.gender] : null,
                student?.dob    ? ['Date of birth', student?.dob] : null,
                student?.parent ? ['Parent/Guardian', student?.parent] : null,
                student?.phone  ? ['Phone', student?.phone] : null,
              ].filter(Boolean).map(([k,v]) => (
                <div key={k}><span className="font-bold text-gray-500">{k}: </span>{v||'—'}</div>
              ))}
            </div>
            {avg !== null && (
              <div className="mt-3">
                <span className={`tag tag-${agi.label.toLowerCase()} text-sm px-3 py-1`}>
                  {avg}% Overall Average · {agi.label}
                </span>
              </div>
            )}
          </div>

          {/* Teacher portrait */}
          {teacher && (
            <div className="flex flex-col items-center gap-1 flex-shrink-0">
              <div style={{width:80,height:98,borderRadius:10,overflow:'hidden',border:'2px solid #B2E0E3',background:'#E8F7F8',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
                {teacher?.photo_url
                  ? <img src={teacher.photo_url} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
                  : <div style={{textAlign:'center',color:'#B2E0E3',fontSize:10}}>
                      <div style={{fontSize:24}}>👤</div>No photo
                    </div>}
              </div>
              <div style={{fontSize:10,fontWeight:700,color:'#4A6669',textAlign:'center',maxWidth:82,lineHeight:1.3}}>
                {(teacher?.name||'').split(' ').slice(0,2).join(' ')}
              </div>
              <div style={{fontSize:9,color:'#9CA3AF',textAlign:'center'}}>{teacher?.role}</div>
              <div style={{fontSize:9,fontWeight:700,color:'#007B83',textTransform:'uppercase',letterSpacing:.4}}>Class Teacher</div>
            </div>
          )}
        </div>

        {/* Results table */}
        <div className="card overflow-hidden mb-4">
          <table className="w-full text-sm">
            <thead><tr>
              {['Subject','Score / 100','Grade',"Teacher's remark"].map(h=>(
                <th key={h} className="text-left p-3 text-xs font-bold text-white bg-teal uppercase tracking-wide">{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {rows.map(({sub,total,gi,remark}) => (
                <tr key={sub} className="border-t border-gray-100">
                  <td className="p-3 font-semibold">{sub}</td>
                  <td className="p-3 font-bold">{total ?? '—'}</td>
                  <td className="p-3">
                    {gi ? <strong style={{color:gi.color}}>{gi.label}</strong> : '—'}
                  </td>
                  <td className="p-3 text-xs text-gray-500">{remark||'—'}</td>
                </tr>
              ))}
              {avg !== null && (
                <tr style={{background:'#FBF3DC'}}>
                  <td className="p-3 font-bold">Overall average</td>
                  <td className="p-3 font-bold">{avg}%</td>
                  <td className="p-3"><strong style={{color:agi.color}}>{agi.label}</strong></td>
                  <td/>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Grading key */}
        <div className="flex flex-wrap gap-3 text-xs mb-4 p-3 rounded-lg" style={{background:'#E8F7F8'}}>
          <strong className="text-gray-500">Grading scale:</strong>
          {[['Distinction','75–100','#1A7A4A'],['Merit','60–74','#1A6FA8'],['Pass','45–59','#A85000'],['Developing','0–44','#B52B1E']].map(([g,r,c])=>(
            <span key={g}><strong style={{color:c}}>{g}</strong> <span className="text-gray-400">{r}</span></span>
          ))}
        </div>

        {/* Improvement plan */}
        {improvements.length > 0 && (
          <div className="mb-4 p-4 rounded-xl border-l-4" style={{borderColor:'#B52B1E',background:'#FAD9D6'}}>
            <div className="font-bold text-sm mb-3" style={{color:'#B52B1E'}}>💡 Areas for improvement</div>
            {improvements.map((imp,i) => (
              <div key={i} className="mb-2 text-xs">
                <strong>{i+1}. {imp.area}</strong>
                <span className="text-gray-500"> · {imp.sub.split(' ')[0]}</span>
                <span className="text-gray-700"> — {imp.tip}</span>
              </div>
            ))}
          </div>
        )}

        {/* HT comment */}
        <div className="mb-2 p-3 rounded-lg border border-gray-200 text-sm">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Head teacher's comment</div>
          <div>{remarks?.ht_comment || <span className="text-gray-300">No comment recorded.</span>}</div>
        </div>

        {/* Tracker note */}
        {remarks?.tracker_note && (
          <div className="mb-5 p-3 rounded-lg border border-gray-200 text-sm">
            <div className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Teacher's note</div>
            <div>{remarks.tracker_note}</div>
          </div>
        )}

        {/* Signatures */}
        <div className="grid grid-cols-3 gap-8 mt-10 pt-4 border-t border-gray-200">
          {['Class teacher','Head teacher','Parent / guardian'].map(l => (
            <div key={l}>
              <div className="border-t-2 border-gray-800 pt-2 text-xs text-gray-500">{l}</div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-center gap-2 mt-6 pt-4 border-t border-gray-100">
          <img src={LOGO_B64} alt="OCECS" className="w-5 h-5 object-contain opacity-50"/>
          <span className="text-xs text-gray-300">
            OCECS Itoko Digital Learning Centre · Abeokuta, Ogun State · All rights reserved {new Date().getFullYear()}
          </span>
        </div>
        <div style={{textAlign:'center', marginTop:6}}>
          <span style={{fontSize:'7px', color:'#dde6e7', letterSpacing:'0.3px'}}>Developer: Scholars Academy</span>
        </div>
      </div>
    </div>
  )
}
