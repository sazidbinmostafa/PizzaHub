const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export const getMenuItemsCount = async (query = "") : Promise<{count: number}> =>{
    const res = await fetch(`${BASE_URL}/menu-items/count?${query}`)
    return res.json()
}