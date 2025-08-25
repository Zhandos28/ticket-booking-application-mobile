import { ApiResponse } from "@/types/api";
import { Ticket, TicketListResponse, TicketResponse } from "@/types/ticket";
import { Api } from "./api";

async function createOne(eventID: number): Promise<TicketResponse> {
    return Api.post("/tickets", { eventID });
}

async function getOne(id: number): Promise<ApiResponse<{ticket: Ticket, qrcode: string}>> {
    return Api.get(`/tickets/${id}`);
}

async function getAll(): Promise<TicketListResponse> {
    return Api.get("/tickets");
}

async function validateOne(ticketID: number, ownerID: number): Promise<TicketResponse> {
    return Api.post("tickets/validate", { ticketID, ownerID })
}

const ticketService = {
    createOne,
    getOne,
    getAll,
    validateOne,
}

export { ticketService };

