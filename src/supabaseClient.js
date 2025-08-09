import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://nzjnrlipgvxephqpdigt.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im56am5ybGlwZ3Z4ZXBocXBkaWd0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ1Mzc2OTAsImV4cCI6MjA3MDExMzY5MH0.ibDFGT6K_6UWx5WLQsfTSRvCN0LQDu209FbX_O4EfPo'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
