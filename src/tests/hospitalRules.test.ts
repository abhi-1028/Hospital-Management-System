import { describe, expect, it } from 'vitest'
import { createInitialDemoDb } from '../data/demoStore'
import { DEFAULT_ROLE_PERMISSIONS, ROLES } from '../constants/roles'

describe('AJ Multispeciality Hospital Cloud - Core Domain Rules', () => {
  it('defines all 10 expected hospital roles with permissions', () => {
    expect(ROLES).toHaveLength(10)
    expect(DEFAULT_ROLE_PERMISSIONS.super_admin.length).toBeGreaterThan(30)
    expect(DEFAULT_ROLE_PERMISSIONS.pharmacist).toContain('pharmacy.dispense')
    expect(DEFAULT_ROLE_PERMISSIONS.patient).toEqual([])
  })

  it('seeds departments, doctors, wards, beds, medicines, and extra modules', () => {
    const db = createInitialDemoDb()
    expect(db.departments.length).toBeGreaterThanOrEqual(6)
    expect(db.doctors.length).toBeGreaterThanOrEqual(7)
    expect(db.beds.length).toBe(14)
    expect(db.ambulances.length).toBe(4)
    expect(db.bloodUnits.length).toBe(6)
    expect(db.equipment.length).toBe(4)
  })

  it('enforces one active admission per bed in initial seed state', () => {
    const db = createInitialDemoDb()
    const activeBedIds = db.admissions.filter((a) => a.status === 'Admitted').map((a) => a.bed_id)
    expect(new Set(activeBedIds).size).toBe(activeBedIds.length)
  })

  it('identifies expired pharmacy batches separately from active stock', () => {
    const db = createInitialDemoDb()
    const todayStr = new Date().toISOString().slice(0, 10)
    const expired = db.batches.filter((b) => b.expiry_date < todayStr && b.quantity > 0)
    expect(expired.length).toBeGreaterThanOrEqual(1)
  })
})
