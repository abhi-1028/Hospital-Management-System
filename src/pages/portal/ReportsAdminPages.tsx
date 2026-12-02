import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Check, Cloud, Lock, Mail, Settings, Shield, TrendingUp } from 'lucide-react'
import { ALL_PERMISSIONS, ROLES } from '../../constants/roles'
import { useHospital } from '../../context/HospitalContext'
import type { RoleSlug } from '../../types/hospital'

const PIE_COLORS = ['#14b8a6', '#8b5cf6', '#f43f5e', '#f59e0b', '#06b6d4', '#10b981']

export function ReportsPage() {
  const { db } = useHospital()

  const medByCategory = Object.entries(
    db.medicines.reduce<Record<string, number>>((acc, m) => {
      acc[m.category] = (acc[m.category] || 0) + m.stock
      return acc
    }, {})
  ).map(([name, value]) => ({ name, value }))

  const revenueByStatus = Object.entries(
    db.invoices.reduce<Record<string, number>>((acc, i) => {
      acc[i.status] = (acc[i.status] || 0) + i.total
      return acc
    }, {})
  ).map(([name, total]) => ({ name, total }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-teal-500" /> Hospital Analytics & Reports
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">Live operational breakdown across Pharmacy, Billing, Lab, and Wards.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl glass-panel p-5">
          <h3 className="font-bold text-sm mb-4">Pharmacy Unexpired Stock by Category</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={medByCategory} dataKey="value" nameKey="name" outerRadius={90} label>
                  {medByCategory.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl glass-panel p-5">
          <h3 className="font-bold text-sm mb-4">Billing Volume by Invoice Status (₹)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueByStatus}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="total" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}

export function AdminPage() {
  const { db, toggleRolePermission, updateHospitalInfo, supabaseLive } = useHospital()
  const [selectedRole, setSelectedRole] = useState<RoleSlug>('doctor')
  const [tab, setTab] = useState<'rbac' | 'settings' | 'audit' | 'messages' | 'deploy'>('rbac')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <Shield className="w-6 h-6 text-violet-500" /> System Administration & Cloud Setup
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Manage Role-Based Access Control (RBAC), hospital public content, audit logs, and Supabase/Netlify/Vercel deployment.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'rbac', label: 'Roles & Permissions', icon: Lock },
          { id: 'settings', label: 'Hospital Content', icon: Settings },
          { id: 'audit', label: 'Audit Trail', icon: Shield },
          { id: 'messages', label: `Contact Inbox (${db.messages.length})`, icon: Mail },
          { id: 'deploy', label: 'Cloud Deployment Guide', icon: Cloud },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border transition ${
              tab === t.id ? 'bg-violet-500 text-white border-violet-500' : 'border-slate-300 dark:border-slate-700'
            }`}
          >
            <t.icon className="w-3.5 h-3.5" /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'rbac' && (
        <div className="rounded-2xl glass-panel p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {ROLES.map((r) => (
              <button
                key={r.slug}
                type="button"
                onClick={() => setSelectedRole(r.slug)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                  selectedRole === r.slug ? 'bg-teal-500 text-white border-teal-500' : 'border-slate-300 dark:border-slate-700'
                }`}
              >
                {r.emoji} {r.name}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {ALL_PERMISSIONS.map((perm) => {
              const active = (db.rolePermissions[selectedRole] || []).includes(perm)
              return (
                <button
                  key={perm}
                  type="button"
                  disabled={selectedRole === 'super_admin'}
                  onClick={() => toggleRolePermission(selectedRole, perm)}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-mono border transition ${
                    active ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-500' : 'border-slate-300 dark:border-slate-700 opacity-60'
                  }`}
                >
                  <span>{perm}</span>
                  {active && <Check className="w-3.5 h-3.5" />}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <div className="rounded-2xl glass-panel p-5 space-y-4">
          {['hospital_name', 'tagline', 'welcome_message', 'emergency_phone', 'address'].map((key) => (
            <div key={key}>
              <label className="text-xs font-mono uppercase text-slate-400">{key}</label>
              <input
                value={db.hospitalInfo[key] || ''}
                onChange={(e) => updateHospitalInfo(key, e.target.value)}
                className="mt-1 w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          ))}
        </div>
      )}

      {tab === 'audit' && (
        <div className="rounded-2xl glass-panel p-4 space-y-2 max-h-96 overflow-y-auto">
          {db.auditLog.map((a) => (
            <div key={a.id} className="text-xs flex flex-wrap justify-between gap-2 p-2.5 rounded-xl bg-slate-100/70 dark:bg-slate-900/60">
              <span>
                <strong className="font-mono text-teal-500">{a.action}</strong> · {a.user_name} ({a.entity} #{a.entity_id})
              </span>
              <span className="text-slate-400">{a.detail}</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'messages' && (
        <div className="space-y-3">
          {db.messages.map((m) => (
            <div key={m.id} className="rounded-2xl glass-panel p-4 text-sm space-y-1">
              <div className="font-bold">{m.subject} <span className="text-xs font-normal text-slate-400">from {m.name} ({m.email})</span></div>
              <p className="text-xs text-slate-500">{m.message}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'deploy' && (
        <div className="rounded-2xl glass-panel p-6 space-y-3 text-sm">
          <div className="font-bold text-base">
            Status: {supabaseLive ? '✅ Supabase Connected' : '⚡ Interactive Local Sandbox (Ready to connect Supabase)'}
          </div>
          <ol className="list-decimal list-inside space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <li>Create a Supabase project and run <code className="font-mono">supabase/migrations/001_schema.sql</code>, <code className="font-mono">002_rls_and_rpcs.sql</code>, and <code className="font-mono">supabase/seed.sql</code> in the SQL Editor.</li>
            <li>Deploy <code className="font-mono">supabase/functions/setup-demo-users</code> and invoke it once to create all 10+ Supabase Auth accounts.</li>
            <li>Deploy this frontend folder to <strong>Netlify</strong> (<code className="font-mono">netlify.toml</code> included) or <strong>Vercel</strong> (<code className="font-mono">vercel.json</code> included) with <code className="font-mono">VITE_SUPABASE_URL</code> and <code className="font-mono">VITE_SUPABASE_ANON_KEY</code>.</li>
          </ol>
        </div>
      )}
    </div>
  )
}
