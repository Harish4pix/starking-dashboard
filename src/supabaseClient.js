// src/supabaseClient.js
import { createClient } from '@supabase/supabase-js'

// ✅ Replace with your own Project URL and Anon Key
const supabaseUrl = "https://wfpdnosnfqnpcctjwfkm.supabase.co"
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndmcGRub3NuZnFucGNjdGp3ZmttIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU5MzAxNzEsImV4cCI6MjA3MTUwNjE3MX0.pGZbBhpjUTrFTobwjvtrbz_QsJXsNZX8EicSxd8oNQE"

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
