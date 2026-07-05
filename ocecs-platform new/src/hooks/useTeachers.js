import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function useTeachers() {
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('teachers').select('*').order('created_at')
    if (error) setError(error.message)
    else setTeachers(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { fetch() }, [fetch])

  // Realtime
  useEffect(() => {
    const ch = supabase.channel('teachers')
      .on('postgres_changes',{ event:'*', schema:'public', table:'teachers' }, fetch)
      .subscribe()
    return () => supabase.removeChannel(ch)
  }, [fetch])

  async function addTeacher(payload) {
    const { error } = await supabase.from('teachers').insert(payload)
    if (error) return { error: error.message }
    await fetch()
    return {}
  }

  async function updateTeacher(id, payload) {
    const { error } = await supabase.from('teachers').update(payload).eq('id', id)
    if (error) return { error: error.message }
    await fetch()
    return {}
  }

  async function deleteTeacher(id) {
    const { error } = await supabase.from('teachers').delete().eq('id', id)
    if (error) return { error: error.message }
    await fetch()
    return {}
  }

  async function uploadPhoto(file, teacherId) {
    const ext = file.name.split('.').pop()
    const path = `teachers/${teacherId}.${ext}`
    const { error: upErr } = await supabase.storage
      .from('ocecs-photos').upload(path, file, { upsert: true })
    if (upErr) return { error: upErr.message }
    const { data } = supabase.storage.from('ocecs-photos').getPublicUrl(path)
    await updateTeacher(teacherId, { photo_url: data.publicUrl })
    return { url: data.publicUrl }
  }

  return { teachers, loading, error, addTeacher, updateTeacher, deleteTeacher, uploadPhoto, refetch: fetch }
}
