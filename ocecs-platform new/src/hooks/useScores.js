import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { calcTotal, gradeInfo } from '../lib/supabase'

export function useScores(studentId) {
  const [scores, setScores]   = useState({})   // keyed by subject
  const [remarks, setRemarks] = useState({})   // { ht_comment, tracker_note }
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    if (!studentId) return
    setLoading(true)
    const [{ data: scData }, { data: rmData }] = await Promise.all([
      supabase.from('scores').select('*').eq('student_id', studentId),
      supabase.from('remarks').select('*').eq('student_id', studentId).single(),
    ])
    const map = {}
    ;(scData || []).forEach(r => { map[r.subject] = r })
    setScores(map)
    setRemarks(rmData || {})
    setLoading(false)
  }, [studentId])

  useEffect(() => { fetch() }, [fetch])

  async function saveScore(subject, values, teacherRemark) {
    const total = calcTotal(values)
    const gi    = gradeInfo(total)
    const payload = {
      student_id: studentId,
      subject,
      ...values,
      total,
      grade: gi?.label || null,
      teacher_remark: teacherRemark,
      updated_at: new Date().toISOString(),
    }
    const { error } = await supabase
      .from('scores')
      .upsert(payload, { onConflict: 'student_id,subject' })
    if (error) return { error: error.message }
    await fetch()
    return {}
  }

  async function saveRemarks(htComment, trackerNote) {
    const payload = {
      student_id: studentId,
      ht_comment: htComment,
      tracker_note: trackerNote,
      updated_at: new Date().toISOString(),
    }
    const { error } = await supabase
      .from('remarks')
      .upsert(payload, { onConflict: 'student_id' })
    if (error) return { error: error.message }
    await fetch()
    return {}
  }

  async function savePerfFlags(subject, flags) {
    const payload = {
      student_id: studentId,
      subject,
      flags,
      updated_at: new Date().toISOString(),
    }
    const { error } = await supabase
      .from('perf_flags')
      .upsert(payload, { onConflict: 'student_id,subject' })
    return error ? { error: error.message } : {}
  }

  async function getPerfFlags() {
    const { data } = await supabase
      .from('perf_flags')
      .select('*')
      .eq('student_id', studentId)
    const map = {}
    ;(data || []).forEach(r => { map[r.subject] = r.flags || {} })
    return map
  }

  return { scores, remarks, loading, saveScore, saveRemarks, savePerfFlags, getPerfFlags, refetch: fetch }
}
