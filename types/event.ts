import { ApiResponse } from "./api"

export type EventResponse = ApiResponse<Event>
export type EventListResponse = ApiResponse<Event[]>

export type Event = {
    id: string
    name: string
    location: string
    total_tickets_purchased: number
    total_tickets_entered: number
    date: string
    created_at: string
    updated_at: string
}