    import { supabase } from './supabase'

const JSON_SERVER = 'http://localhost:3001'

async function isOnline(): Promise<boolean> {
  if (!navigator.onLine) return false

  try {
    const { error } = await supabase.from('motorcycles').select('count').limit(1)
    return !error
  } catch {
    return false
  }
}

// MOTORCYCLES
export async function fetchMotorcycles() {
  if (await isOnline()) {
    const { data } = await supabase.from('motorcycles').select('*')
    return data?.map((b) => ({
      id: b.id,
      modelId: b.model_id,
      currentKm: b.current_km,
      addedAt: b.added_at,
    })) ?? []
  } else {
    const res = await fetch(`${JSON_SERVER}/motorcycles`)
    return await res.json()
  }
}

export async function insertMotorcycle(bike: any) {
  if (await isOnline()) {
  const { error } = await supabase.from('motorcycles').insert([{
    id: bike.id,
    model_id: bike.modelId,
    current_km: bike.currentKm,
    added_at: bike.addedAt,
  }])
  if (error) console.error('Supabase insert failed:', error)
}else {
    await fetch(`${JSON_SERVER}/motorcycles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: bike.id,
        modelId: bike.modelId,
        currentKm: bike.currentKm,
        addedAt: bike.addedAt,
      })
    })
  }
}

export async function updateMotorcycleKm(id: string, km: number) {
  if (await isOnline()) {
    await supabase.from('motorcycles').update({ current_km: km }).eq('id', id)
  } else {
    const res = await fetch(`${JSON_SERVER}/motorcycles`)
    const all = await res.json()
    const bike = all.find((b: any) => b.id === id)
    if (bike) {
      await fetch(`${JSON_SERVER}/motorcycles/${bike.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentKm: km })
      })
    }
  }
}

export async function deleteMotorcycle(id: string) {
  if (await isOnline()) {
    await supabase.from('motorcycles').delete().eq('id', id)
  } else {
    const res = await fetch(`${JSON_SERVER}/motorcycles`)
    const all = await res.json()
    const bike = all.find((b: any) => b.id === id)
    if (bike) {
      await fetch(`${JSON_SERVER}/motorcycles/${bike.id}`, {
        method: 'DELETE'
      })
    }
  }
}

// MAINTENANCE RECORDS
export async function fetchRecords() {
  if (await isOnline()) {
    const { data } = await supabase.from('maintenance_records').select('*')
    return data?.map((r) => ({
      id: r.id,
      motorcycleId: r.motorcycle_id,
      maintenanceTypeId: r.maintenance_type_id,
      datePerformed: r.date_performed,
      kmAtService: r.km_at_service,
      cost: r.cost,
    })) ?? []
  } else {
    const res = await fetch(`${JSON_SERVER}/maintenance_records`)
    return await res.json()
  }
}

export async function insertRecord(record: any) {
  if (await isOnline()) {
    await supabase.from('maintenance_records').insert([{
      id: record.id,
      motorcycle_id: record.motorcycleId,
      maintenance_type_id: record.maintenanceTypeId,
      date_performed: record.datePerformed,
      km_at_service: record.kmAtService,
      cost: record.cost,
    }])
  } else {
    await fetch(`${JSON_SERVER}/maintenance_records`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: record.id,
        motorcycleId: record.motorcycleId,
        maintenanceTypeId: record.maintenanceTypeId,
        datePerformed: record.datePerformed,
        kmAtService: record.kmAtService,
        cost: record.cost,
      })
    })
  }
}

export async function deleteRecordsByBike(motorcycleId: string) {
  if (await isOnline()) {
    await supabase.from('maintenance_records').delete().eq('motorcycle_id', motorcycleId)
  } else {
    const res = await fetch(`${JSON_SERVER}/maintenance_records`)
    const all = await res.json()
    const toDelete = all.filter((r: any) => r.motorcycleId === motorcycleId)
    for (const r of toDelete) {
      await fetch(`${JSON_SERVER}/maintenance_records/${r.id}`, {
        method: 'DELETE'
      })
    }
  }
}