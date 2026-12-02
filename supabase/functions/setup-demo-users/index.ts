// Supabase Edge Function: setup-demo-users
// Creates/links Supabase Auth accounts for all fictional demo roles so tap-to-fill login works immediately.
// Deploy with: supabase functions deploy setup-demo-users
// Invoke once (POST) with Authorization: Bearer <ANON_OR_SERVICE_KEY>

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const DEMO_USERS = [
  { username: 'superadmin', email: 'superadmin@aj-hospital.example', password: 'Admin@123' },
  { username: 'wardmanager', email: 'wardmanager@aj-hospital.example', password: 'Ward@123' },
  { username: 'depthead', email: 'depthead@aj-hospital.example', password: 'Head@123' },
  { username: 'doctor', email: 'doctor@aj-hospital.example', password: 'Doctor@123' },
  { username: 'nurse', email: 'nurse@aj-hospital.example', password: 'Nurse@123' },
  { username: 'reception', email: 'reception@aj-hospital.example', password: 'Reception@123' },
  { username: 'labtech', email: 'labtech@aj-hospital.example', password: 'Lab@123' },
  { username: 'pharmacist', email: 'pharmacist@aj-hospital.example', password: 'Pharma@123' },
  { username: 'billing', email: 'billing@aj-hospital.example', password: 'Billing@123' },
  { username: 'patient', email: 'patient@aj-hospital.example', password: 'Patient@123' },
  { username: 'dr.mehta', email: 'dr.mehta@aj-hospital.example', password: 'Staff@12345' },
  { username: 'dr.iyer', email: 'dr.iyer@aj-hospital.example', password: 'Staff@12345' },
  { username: 'dr.gupta', email: 'dr.gupta@aj-hospital.example', password: 'Staff@12345' },
  { username: 'dr.desai', email: 'dr.desai@aj-hospital.example', password: 'Staff@12345' },
  { username: 'dr.reddy', email: 'dr.reddy@aj-hospital.example', password: 'Staff@12345' },
  { username: 'dr.nair', email: 'dr.nair@aj-hospital.example', password: 'Staff@12345' },
  { username: 'dr.menon', email: 'dr.menon@aj-hospital.example', password: 'Staff@12345' },
]

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, serviceRoleKey)

    const results: Array<{ username: string; status: string; auth_id?: string }> = []
    const { data: existingList } = await supabase.auth.admin.listUsers({ perPage: 100 })

    for (const demo of DEMO_USERS) {
      let authUser = existingList?.users?.find((u) => u.email?.toLowerCase() === demo.email.toLowerCase())

      if (!authUser) {
        const { data: created, error } = await supabase.auth.admin.createUser({
          email: demo.email,
          password: demo.password,
          email_confirm: true,
          user_metadata: { username: demo.username },
        })
        if (error) {
          results.push({ username: demo.username, status: `error: ${error.message}` })
          continue
        }
        authUser = created.user
      }

      if (authUser) {
        await supabase
          .from('users')
          .update({ auth_user_id: authUser.id })
          .eq('username', demo.username)
        results.push({ username: demo.username, status: 'linked', auth_id: authUser.id })
      }
    }

    return new Response(JSON.stringify({ ok: true, results }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
