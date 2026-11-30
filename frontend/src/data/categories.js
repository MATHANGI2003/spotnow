import { Building2, CarFront, Coffee, Hotel } from 'lucide-react'

export const categories = [
  {
    title: 'Cafes',
    description: 'A welcoming table for a focused hour, a casual meeting, or a change of scene.',
    image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=85',
    icon: Coffee,
    eyebrow: 'Work & meet',
    accent: '#F29A54',
  },
  {
    title: 'Hotel rooms',
    description: 'Comfortable private rooms when you need to rest, reset, or stay a little longer.',
    image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85',
    icon: Hotel,
    eyebrow: 'Rest & recharge',
    accent: '#E8D9C5',
  },
  {
    title: 'Business spaces',
    description: 'Purposeful meeting rooms and workspaces for teams, calls, and deep focus.',
    image: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=85',
    icon: Building2,
    eyebrow: 'Meet & create',
    accent: '#8CB29C',
  },
  {
    title: 'Parking spaces',
    description: 'Convenient, dependable parking close to where your day is already taking you.',
    image: 'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1200&q=85',
    icon: CarFront,
    eyebrow: 'Park with ease',
    accent: '#EAB47F',
  },
]
