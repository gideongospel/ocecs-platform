import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// ── CONSTANTS ─────────────────────────────────────────────────
export const CLASS_SUBJECTS = {
  'Year 1':       ['English Language & Communication','Mathematics','Basic Science','ICT'],
  'Year 2':       ['English Language & Communication','Mathematics','Basic Science','ICT'],
  'Pod 5':        ['English Language & Communication','Mathematics','ICT'],
  'Pod 6':        ['English Language & Communication','Mathematics','ICT'],
  'Secondary Pod':['English Language & Communication','ICT'],
}
export const CLASSES = Object.keys(CLASS_SUBJECTS)

export const ROLES = ['Class Teacher','Lead Educator','Subject Teacher','Assistant Teacher']

export const SUB_PRACTICAL = {
  'ICT': 'Practical / Project',
  'English Language & Communication': 'Oral / Presentation',
  'Mathematics': 'Problem-Solving Task',
  'Basic Science': 'Science Investigation',
}

export const PERF_AREAS = {
  'English Language & Communication': [
    { key:'grammar',  label:'Grammar & Punctuation',   tip:'Focus on sentence structure, commas, and tense.' },
    { key:'writing',  label:'Writing & Composition',   tip:'Practise paragraph planning and essay structure.' },
    { key:'reading',  label:'Reading Comprehension',   tip:'Work on inference and summarising passages.' },
    { key:'vocab',    label:'Vocabulary Development',  tip:'Build word banks; use new words in daily writing.' },
    { key:'oral',     label:'Oral Communication',      tip:'Practise speaking exercises and presentations.' },
  ],
  'Mathematics': [
    { key:'numops',   label:'Number Operations',       tip:'Revise multiplication tables and long division daily.' },
    { key:'fractions',label:'Fractions & Decimals',    tip:'Use visual fraction models and real-life tasks.' },
    { key:'algebra',  label:'Algebra & Patterns',      tip:'Practise solving one- and two-step equations.' },
    { key:'geometry', label:'Geometry & Shapes',       tip:'Explore properties of 2D and 3D shapes.' },
    { key:'data',     label:'Data & Problem Solving',  tip:'Work through word problems step-by-step.' },
  ],
  'Basic Science': [
    { key:'living',   label:'Living Things & Biology', tip:'Review cell structure and life processes.' },
    { key:'matter',   label:'Matter & Materials',      tip:'Conduct simple experiments on states of matter.' },
    { key:'energy',   label:'Energy & Forces',         tip:'Relate energy types to everyday examples.' },
    { key:'environ',  label:'Environment & Ecology',   tip:'Study the local Itoko ecosystem.' },
    { key:'method',   label:'Scientific Method',       tip:'Practise hypothesis writing and recording results.' },
  ],
  'ICT': [
    { key:'digital',  label:'Digital Literacy',        tip:'Increase time on typing and file management.' },
    { key:'internet', label:'Internet & Safety',       tip:'Review responsible online behaviour.' },
    { key:'office',   label:'MS Office / Documents',   tip:'Practise Word documents and spreadsheets.' },
    { key:'coding',   label:'Coding & Algorithms',     tip:'Work through Scratch or Code.org exercises.' },
    { key:'present',  label:'Presentation Skills',     tip:'Create a simple PowerPoint on a topic of interest.' },
  ],
}

// ── GRADE ─────────────────────────────────────────────────────
export function gradeInfo(score) {
  if (score === null || score === undefined) return null
  if (score >= 75) return { label:'Distinction', tag:'tag-distinction', color:'#1A7A4A', bar:'#1A7A4A' }
  if (score >= 60) return { label:'Merit',       tag:'tag-merit',       color:'#1A6FA8', bar:'#1A6FA8' }
  if (score >= 45) return { label:'Pass',        tag:'tag-pass',        color:'#A85000', bar:'#A85000' }
  return              { label:'Developing',      tag:'tag-developing',  color:'#B52B1E', bar:'#B52B1E' }
}

export function calcTotal(sc) {
  if (!sc) return null
  const tests = [sc.t1, sc.t2, sc.t3]
    .filter(v => v !== null && v !== undefined && v !== '')
    .map(Number).sort((a,b) => b-a).slice(0,2)
  const testSum = tests.length === 2 ? tests[0]+tests[1] : tests.length === 1 ? tests[0] : null
  const vals = [testSum, sc.mid_term, sc.end_term, sc.practical, sc.participation, sc.punctuality]
  if (vals.some(v => v === null || v === undefined || v === '')) return null
  return Math.min(100, vals.reduce((a,b) => a + Number(b), 0))
}

export function genPIN() {
  return String(Math.floor(1000 + Math.random() * 9000))
}

export function esc(s) {
  return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
}

export function teacherCanAccessSubject(teacher, cls, subject) {
  if (!teacher) return true
  if (teacher.role === 'Lead Educator') return true
  const subs = teacher.subjects || {}
  if (subs[cls] && subs[cls].length > 0) return subs[cls].includes(subject)
  return (teacher.classes || []).includes(cls)
}
