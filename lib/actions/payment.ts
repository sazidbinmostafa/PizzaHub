import { protectedMutation, Session } from "../core/client";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL

export const checkOutVerify = async (session: Session ,sessionId: string) =>{
    const response = await protectedMutation(session, `${BASE_URL}/payments/checkout-verify`, "POST", {sessionId})
    return response.json();
}

export const updateVendorMembership = async (session : Session, vendorId: string) =>{
    const response = await protectedMutation(session, `${BASE_URL}/vendor/premium`,  "PATCH", {vendorId})
    return response.json()
}