import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function useStudents(filterClass = null) {
  const [students, setStudents] = useState([])
  const [loading, setLoading]   = useState(true)

  const fetch = useCallback(async () => {
    setLoading(true)
    let q = supabase.from('students').select('*').order('name')
    if (filterClass) q = q.eq('class', filterClass)
    const { data } = await q
    setStudents(data || [])
    setLoading(false)
  }, [filterClass])

  useEffect(() => { fetch() }, [fetch])

  useEffect(() => {
    const ch = supabase.channel('students_'+filterClass)
      .on('postgres_changes',{ event:'*', schema:'public', table:'students' }, fetch)
      .subscribe()
    return () => supabase.removeChannel(ch)
  }, [fetch, filterClass])

  async function addStudent(payload) {
    const { data, error } = await supabase.from('students').insert(payload).select().single()
    if (error) return { error: error.message }
    await fetch()
    return { student: data }
  }

  async function updateStudent(id, payload) {
    const { error } = await supabase.from('students').update(payload).eq('id', id)
    if (error) return { error: error.message }
    await fetch()
    return {}
  }

  async function deleteStudent(id) {
    const { error } = await supabase.from('students').delete().eq('id', id)
    if (error) return { error: error.message }
    await fetch()
    return {}
  }

  async function uploadPhoto(file, studentId) {
    const ext = file.name.split('.').pop()
    const path = `students/${studentId}.${ext}`
    const { error: upErr } = await supabase.storage
      .from('ocecs-photos').upload(path, file, { upsert: true })
    if (upErr) return { error: upErr.message }
    const { data } = supabase.storage.from('ocecs-photos').getPublicUrl(path)
    await updateStudent(studentId, { photo_url: data.publicUrl })
    return { url: data.publicUrl }
  }

  return { students, loading, addStudent, updateStudent, deleteStudent, uploadPhoto, refetch: fetch }
}
