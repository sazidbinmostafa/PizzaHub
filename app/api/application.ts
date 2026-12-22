import { authClientFetch, Session } from "@/lib/core/client";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export const getMenuItemsCount = async (session : Session, vendorId : string) : Promise<{count: number}> =>{
    const query = {vendorId}
    const url = `${BASE_URL}/menu-items/count?${query}`
    const res = await authClientFetch(session, url)
    return res.json()
}