"use client"

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, CheckCircle2, DoorOpen, Hotel, Loader2, Lock, PlusCircle, RefreshCw, XCircle } from 'lucide-react'

type RoomStatus = 'available' | 'reserved' | 'occupied'

type Room = {
  id: number
  corridor: 1 | 2 | 3
  number: number
  status: RoomStatus
  guestName?: string
  note?: string
}

const initialRooms: Room[] = Array.from({ length: 18 }).map((_, i) => {
  const number = i + 1
  const corridor = (Math.floor(i / 6) + 1) as 1 | 2 | 3
  return { id: number, corridor, number, status: 'available' }
})

function loadRooms(): Room[] {
  if (typeof window === 'undefined') return initialRooms
  try {
    const raw = localStorage.getItem('hotel:rooms')
    if (!raw) return initialRooms
    const parsed = JSON.parse(raw) as Room[]
    // guard: ensure all 18 rooms present
    const byNum = new Map(parsed.map(r => [r.number, r]))
    return initialRooms.map(r => byNum.get(r.number) ?? r)
  } catch {
    return initialRooms
  }
}

function saveRooms(rooms: Room[]) {
  if (typeof window === 'undefined') return
  localStorage.setItem('hotel:rooms', JSON.stringify(rooms))
}

export default function HotelPage() {
  const router = useRouter()
  const [rooms, setRooms] = useState<Room[]>(initialRooms)
  const [isReady, setIsReady] = useState(false)
  const [filter, setFilter] = useState<'all' | RoomStatus>('all')
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)

  useEffect(() => {
    setRooms(loadRooms())
    setIsReady(true)
  }, [])

  useEffect(() => {
    if (isReady) saveRooms(rooms)
  }, [rooms, isReady])

  const filteredRooms = useMemo(() => {
    if (filter === 'all') return rooms
    return rooms.filter(r => r.status === filter)
  }, [rooms, filter])

  const counts = useMemo(() => ({
    total: rooms.length,
    available: rooms.filter(r => r.status === 'available').length,
    reserved: rooms.filter(r => r.status === 'reserved').length,
    occupied: rooms.filter(r => r.status === 'occupied').length,
  }), [rooms])

  const updateRoom = (roomNumber: number, data: Partial<Room>) => {
    setRooms(prev => prev.map(r => r.number === roomNumber ? { ...r, ...data } : r))
  }

  const handleReserve = (room: Room, guestName: string, note?: string) => {
    updateRoom(room.number, { status: 'reserved', guestName, note })
    setSelectedRoom(null)
  }

  const handleCheckIn = (room: Room, guestName?: string) => {
    updateRoom(room.number, { status: 'occupied', guestName })
    setSelectedRoom(null)
  }

  const handleRelease = (room: Room) => {
    updateRoom(room.number, { status: 'available', guestName: undefined, note: undefined })
    setSelectedRoom(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-restaurant-50 via-white to-business-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-6">
        <header className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/')}
              className="inline-flex items-center gap-2 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 px-3 py-1.5 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-restaurant-500"
              title="Retour à l'accueil"
            >
              <ArrowLeft className="h-4 w-4" /> Accueil
            </button>
            <Hotel className="h-7 w-7 text-restaurant-500" />
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Gestion de l'hôtel</h1>
              <p className="text-sm text-gray-600 dark:text-gray-300">18 chambres • 3 couloirs (6 par couloir)</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusPill color="green" icon={<CheckCircle2 className="h-3.5 w-3.5" />} label="Libre" value={counts.available} onClick={() => setFilter('available')} active={filter==='available'} />
            <StatusPill color="amber" icon={<Lock className="h-3.5 w-3.5" />} label="Réservée" value={counts.reserved} onClick={() => setFilter('reserved')} active={filter==='reserved'} />
            <StatusPill color="red" icon={<DoorOpen className="h-3.5 w-3.5" />} label="Occupée" value={counts.occupied} onClick={() => setFilter('occupied')} active={filter==='occupied'} />
            <button onClick={() => setFilter('all')} className={`px-3 py-1.5 rounded-md text-sm border transition ${filter==='all' ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700'}`}>Tout</button>
          </div>
        </header>

        {!isReady ? (
          <div className="flex items-center justify-center py-20 text-gray-600 dark:text-gray-300">
            <Loader2 className="h-5 w-5 mr-2 animate-spin" /> Chargement des chambres...
          </div>
        ) : (
          <div className="space-y-8">
            {[1,2,3].map(corridor => (
              <section key={corridor}>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-lg font-medium text-gray-900 dark:text-white">Couloir {corridor}</h2>
                  <span className="text-xs text-gray-500">Chambres {(corridor-1)*6+1}–{corridor*6}</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {filteredRooms
                    .filter(r => r.corridor === corridor)
                    .map(room => (
                      <RoomCard key={room.number} room={room} onClick={() => setSelectedRoom(room)} />
                    ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {selectedRoom && (
        <ReservationModal
          room={selectedRoom}
          onClose={() => setSelectedRoom(null)}
          onReserve={handleReserve}
          onCheckIn={handleCheckIn}
          onRelease={handleRelease}
        />
      )}
    </div>
  )
}

function StatusPill({ color, icon, label, value, onClick, active }:{ color:'green'|'amber'|'red', icon:React.ReactNode, label:string, value:number, onClick:()=>void, active:boolean }) {
  const colorMap = {
    green: active ? 'bg-green-600 text-white' : 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-300',
    amber: active ? 'bg-amber-600 text-white' : 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300',
    red: active ? 'bg-red-600 text-white' : 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300'
  } as const
  return (
    <button onClick={onClick} className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm ${colorMap[color]} transition`}>
      {icon}
      <span>{label}</span>
      <span className="opacity-80">({value})</span>
    </button>
  )
}

function RoomCard({ room, onClick }:{ room: Room, onClick:()=>void }) {
  const color = room.status === 'available' ? 'border-green-300 bg-white dark:bg-gray-800' : room.status === 'reserved' ? 'border-amber-300 bg-amber-50 dark:bg-amber-900/20' : 'border-red-300 bg-red-50 dark:bg-red-900/20'
  const badge = room.status === 'available' ? { text: 'Libre', cls: 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-300' } : room.status === 'reserved' ? { text: 'Réservée', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300' } : { text: 'Occupée', cls: 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-300' }
  return (
    <button onClick={onClick} className={`rounded-lg border ${color} p-3 text-left hover:shadow-sm transition focus:outline-none focus:ring-2 focus:ring-restaurant-500`}>
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm font-medium text-gray-900 dark:text-white">Chambre {room.number}</div>
        <span className={`text-[11px] px-2 py-0.5 rounded ${badge.cls}`}>{badge.text}</span>
      </div>
      {room.guestName ? (
        <div className="text-xs text-gray-600 dark:text-gray-300 truncate">{room.guestName}</div>
      ) : (
        <div className="text-xs text-gray-400">Aucun client</div>
      )}
    </button>
  )
}

function ReservationModal({ room, onClose, onReserve, onCheckIn, onRelease }:{ room:Room, onClose:()=>void, onReserve:(room:Room, guestName:string, note?:string)=>void, onCheckIn:(room:Room, guestName?:string)=>void, onRelease:(room:Room)=>void }) {
  const [guestName, setGuestName] = useState(room.guestName ?? '')
  const [note, setNote] = useState('')

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-2 sm:p-4">
      <div className="w-full sm:max-w-md rounded-lg bg-white dark:bg-gray-800 shadow-lg">
        <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 p-4">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">Chambre {room.number}</h3>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
            <XCircle className="h-5 w-5 text-gray-500" />
          </button>
        </div>
        <div className="p-4 space-y-3">
          <div>
            <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">Nom du client</label>
            <input value={guestName} onChange={e=>setGuestName(e.target.value)} placeholder="Nom et prénom" className="w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-restaurant-500" />
          </div>
          <div>
            <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">Note (optionnel)</label>
            <textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Informations complémentaires" className="w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-restaurant-500" />
          </div>
        </div>
        <div className="p-4 pt-0 flex flex-col sm:flex-row gap-2 sm:gap-3 sm:justify-end">
          {room.status !== 'available' && (
            <button onClick={()=>onRelease(room)} className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 dark:border-gray-700 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700">
              <RefreshCw className="h-4 w-4" /> Libérer
            </button>
          )}
          {room.status === 'available' && (
            <button onClick={()=>onReserve(room, guestName.trim() || 'Client', note.trim() || undefined)} className="inline-flex items-center justify-center gap-2 rounded-md bg-amber-600 hover:bg-amber-700 text-white px-3 py-2 text-sm">
              <Lock className="h-4 w-4" /> Réserver
            </button>
          )}
          {room.status !== 'occupied' && (
            <button onClick={()=>onCheckIn(room, guestName.trim() || room.guestName || 'Client')} className="inline-flex items-center justify-center gap-2 rounded-md bg-restaurant-600 hover:bg-restaurant-700 text-white px-3 py-2 text-sm">
              <DoorOpen className="h-4 w-4" /> Check-in
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
